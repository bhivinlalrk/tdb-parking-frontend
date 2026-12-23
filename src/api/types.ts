import type { VEHICLE_TYPES } from '@/api/constants';

export interface Ground {
  id: string;
  name: string;
}

export interface ParkingWindow {
  id: string;
  groundId: string;
  /** ISO timestamp with the IST offset. */
  startsAt: string;
  capacity: number;
  remaining: number;
}

export type VehicleType = (typeof VEHICLE_TYPES)[number];

export interface Vehicle {
  /** The registration number. */
  number: string;
  /** For information. Every type takes one space. */
  type: VehicleType;
}

export interface BookingRequest {
  windowId: string;
  name: string;
  phone: string;
  /** One per space, so the length is also the number of spaces booked. */
  vehicles: Vehicle[];
  /**
   * Identifies one attempt to book. Sending it again returns the booking already made,
   * so a retry is safe even when the first response was lost.
   */
  idempotencyKey: string;
  /** From verifyOtp, for the same phone number. */
  otpToken: string;
}

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Booking {
  id: string;
  windowId: string;
  groundId: string;
  startsAt: string;
  name: string;
  phone: string;
  vehicles: Vehicle[];
  status: BookingStatus;
}

export interface ParkingApi {
  getGrounds: () => Promise<Ground[]>;
  /** `date` is a YYYY-MM-DD date in India. */
  getWindows: (groundId: string, date: string) => Promise<ParkingWindow[]>;
  /**
   * Returns a token that lets this phone number book. A sample only: no SMS is sent, and any
   * 6 digits are accepted. A real server would check the code that it sent.
   */
  verifyOtp: (phone: string, code: string) => Promise<string>;
  createBooking: (request: BookingRequest) => Promise<Booking>;
  getBookings: (phone: string) => Promise<Booking[]>;
  cancelBooking: (bookingId: string) => Promise<Booking>;
}
