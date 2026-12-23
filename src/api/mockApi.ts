import { MAX_NAME_LENGTH, MAX_SPACES_PER_BOOKING, VEHICLE_TYPES } from '@/api/constants';
import { ApiError } from '@/api/errors';
import { seedGrounds, seedWindows } from '@/api/seed';
import type { Booking, BookingRequest, ParkingApi, ParkingWindow, Vehicle } from '@/api/types';
import { createId } from '@/lib/createId';
import { hasStarted, istTimestamp } from '@/lib/ist';
import { isOtp } from '@/lib/otp';
import { normalisePhone } from '@/lib/phone';
import { normaliseVehicleNumber } from '@/lib/vehicle';

export interface MockApiConfig {
  /** Milliseconds to wait before the server handles a call. */
  delayMs: () => number;
  /** Share of calls that fail with NETWORK, from 0 to 1. */
  failureRate: () => number;
  /**
   * Of the failed writes, the share that reach the server and lose only the response.
   * The rest fail before anything is saved.
   */
  lostResponseShare: () => number;
  now: () => number;
  random: () => number;
  /** Tests about other things turn this off, to book without a code. */
  isOtpRequired: () => boolean;
}

const MIN_DELAY_MS = 200;
const MAX_DELAY_MS = 1500;

const defaultConfig: MockApiConfig = {
  delayMs: () => MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS),
  failureRate: () => 0.2,
  lostResponseShare: () => 0.5,
  // Looked up on each call, so that a test's fake clock also applies to the server.
  now: () => Date.now(),
  random: Math.random,
  isOtpRequired: () => true
};

const wait = (ms: number) => new Promise<void>((resolve) => { setTimeout(resolve, ms); });

/** Validates a request and returns it in the form it is stored in. */
const parseRequest = (request: BookingRequest) => {
  const name = request.name.trim();
  const phone = normalisePhone(request.phone);
  const vehicles = request.vehicles.flatMap(({ number: input, type }): Vehicle[] => {
    const number = normaliseVehicleNumber(input);
    return number !== null && VEHICLE_TYPES.includes(type) ? [{ number, type }] : [];
  });

  const isValid = name !== ''
    && name.length <= MAX_NAME_LENGTH
    && vehicles.length === request.vehicles.length
    && vehicles.length >= 1
    && vehicles.length <= MAX_SPACES_PER_BOOKING
    && new Set(vehicles.map(({ number }) => number)).size === vehicles.length;

  if (!isValid || phone === null) throw new ApiError('INVALID_INPUT');
  return { name, phone, vehicles };
};

const isSameBooking = (
  booking: Booking, windowId: string, details: ReturnType<typeof parseRequest>
): boolean =>
  booking.windowId === windowId
  && booking.name === details.name
  && booking.phone === details.phone
  && JSON.stringify(booking.vehicles) === JSON.stringify(details.vehicles);

/** An in-memory server. Its data lasts until the page is refreshed. */
export const createMockApi = (overrides: Partial<MockApiConfig> = {}): ParkingApi => {
  const config = { ...defaultConfig, ...overrides };
  const grounds = seedGrounds();
  const windows = seedWindows(grounds, config.now());
  const bookings: Booking[] = [];
  /** The booking made with each idempotency key. */
  const bookingsByKey = new Map<string, Booking>();
  /** The phone number that each token was given for. */
  const verifiedPhones = new Map<string, string>();

  const findWindow = (id: string): ParkingWindow => {
    const found = windows.find((window) => window.id === id);
    if (!found) throw new ApiError('NOT_FOUND');
    return found;
  };

  /**
   * Runs an operation the way a slow, unreliable network would. The operation is
   * synchronous and starts after the delay, so nothing can change between its checks
   * and its writes, and two requests can't both take the last space.
   */
  const respond = async <T>(operation: () => T, isWrite = false): Promise<T> => {
    await wait(config.delayMs());
    if (config.random() < config.failureRate()) {
      if (isWrite && config.random() < config.lostResponseShare()) {
        try {
          operation();
        } catch {
          // The server's refusal is lost along with the response.
        }
      }
      throw new ApiError('NETWORK');
    }
    // A copy, as from a real network, so that callers can't change the server's data.
    return structuredClone(operation());
  };

  return {
    getGrounds: () => respond(() => grounds),

    getWindows: (groundId, date) => respond(() => {
      if (!grounds.some((ground) => ground.id === groundId)) throw new ApiError('NOT_FOUND');
      const dayStart = Date.parse(istTimestamp(date, '00:00'));
      const dayEnd = Date.parse(istTimestamp(date, '23:59'));
      return windows.filter((window) => {
        const start = Date.parse(window.startsAt);
        return window.groundId === groundId && start >= dayStart && start <= dayEnd;
      });
    }),

    // Never fails like the other calls, so that the demo step doesn't get in the way.
    verifyOtp: async (phoneInput, code) => {
      await wait(config.delayMs());
      const phone = normalisePhone(phoneInput);
      if (phone === null || !isOtp(code)) throw new ApiError('INVALID_INPUT');
      const token = createId();
      verifiedPhones.set(token, phone);
      return token;
    },

    createBooking: (request) => respond(() => {
      const details = parseRequest(request);
      if (config.isOtpRequired() && verifiedPhones.get(request.otpToken) !== details.phone) {
        throw new ApiError('PHONE_NOT_VERIFIED');
      }
      const window = findWindow(request.windowId);

      // Before the other checks: a booking that was made stays made, even if its window has
      // since filled up or started.
      const earlier = bookingsByKey.get(request.idempotencyKey);
      if (earlier) {
        if (isSameBooking(earlier, window.id, details)) return earlier;
        throw new ApiError('IDEMPOTENCY_CONFLICT', structuredClone(earlier));
      }

      if (hasStarted(window.startsAt, config.now())) throw new ApiError('WINDOW_STARTED');

      const alreadyBooked = bookings
        .filter((booking) => booking.windowId === window.id && booking.status === 'confirmed')
        .flatMap((booking) => booking.vehicles.map(({ number }) => number));
      if (details.vehicles.some(({ number }) => alreadyBooked.includes(number))) {
        throw new ApiError('VEHICLE_ALREADY_BOOKED');
      }
      if (details.vehicles.length > window.remaining) throw new ApiError('WINDOW_FULL');

      const booking: Booking = {
        id: `TDB-${String(bookings.length + 1).padStart(4, '0')}`,
        windowId: window.id,
        groundId: window.groundId,
        startsAt: window.startsAt,
        ...details,
        status: 'confirmed'
      };
      window.remaining -= details.vehicles.length;
      bookings.push(booking);
      bookingsByKey.set(request.idempotencyKey, booking);
      return booking;
    }, true),

    getBookings: (phoneInput) => respond(() => {
      const phone = normalisePhone(phoneInput);
      if (phone === null) throw new ApiError('INVALID_INPUT');
      return bookings.filter((booking) => booking.phone === phone).reverse();
    }),

    cancelBooking: (bookingId) => respond(() => {
      const booking = bookings.find(({ id }) => id === bookingId);
      if (!booking) throw new ApiError('NOT_FOUND');
      // Cancelling again changes nothing, so the spaces are released only once.
      if (booking.status === 'cancelled') return booking;
      if (hasStarted(booking.startsAt, config.now())) throw new ApiError('WINDOW_STARTED');

      booking.status = 'cancelled';
      // A late retry must not be told that this booking is still confirmed.
      bookingsByKey.forEach((made, key) => { if (made === booking) bookingsByKey.delete(key); });
      findWindow(booking.windowId).remaining += booking.vehicles.length;
      return booking;
    }, true)
  };
};
