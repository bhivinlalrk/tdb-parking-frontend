import { createMockApi, type MockApiConfig } from '@/api/mockApi';
import type { BookingRequest, VehicleType } from '@/api/types';
import { addDays, hasStarted } from '@/lib/ist';
import { cars } from '@/test/cars';

const TODAY = '2026-12-23';
const NOW = Date.parse(`${TODAY}T10:00:00+05:30`);

// From the seed data for Nilakkal today: 12:00 has 25 spaces left, 16:00 has 3, with 04:00 already started.
const OPEN_WINDOW = `nilakkal_${TODAY}_12:00`;
const NEARLY_FULL_WINDOW = `nilakkal_${TODAY}_16:00`;
const STARTED_WINDOW = `nilakkal_${TODAY}_04:00`;
// Tomorrow the pattern shifts by one: 00:00 has 10 left and 04:00 has none.
const TOMORROW = addDays(TODAY, 1);
const TEN_LEFT_WINDOW = `nilakkal_${TOMORROW}_00:00`;
const FULL_WINDOW = `nilakkal_${TOMORROW}_04:00`;

const setup = (overrides: Partial<MockApiConfig> = {}) =>
  createMockApi({
    delayMs: () => 0,
    failureRate: () => 0,
    now: () => NOW,
    isOtpRequired: () => false,
    ...overrides
  });

let keyCount = 0;
const newKey = () => `key-${++keyCount}`;

const request = (overrides: Partial<BookingRequest> = {}): BookingRequest => ({
  windowId: OPEN_WINDOW,
  name: 'Anu',
  phone: '9876543210',
  vehicles: cars('KL01AB1234'),
  idempotencyKey: newKey(),
  otpToken: '',
  ...overrides
});

const THREE_VEHICLES = cars('KL01AB0001', 'KL01AB0002', 'KL01AB0003');

const remainingIn = async (api: ReturnType<typeof setup>, windowId: string) => {
  const [groundId = '', date = ''] = windowId.split('_');
  const windows = await api.getWindows(groundId, date);
  return windows.find(({ id }) => id === windowId)?.remaining;
};

describe('seed data', () => {
  it('has windows at 3 grounds for 7 days, with some full and some started', async () => {
    const api = setup();
    const grounds = await api.getGrounds();
    expect(grounds).toHaveLength(3);

    const days = Array.from({ length: 7 }, (_, index) => addDays(TODAY, index));
    const perDay = await Promise.all(
      grounds.flatMap(({ id }) => days.map((date) => api.getWindows(id, date)))
    );
    expect(perDay.every((windows) => windows.length > 0)).toBe(true);
    expect(perDay.flat().some(({ remaining }) => remaining === 0)).toBe(true);
    expect(perDay.flat().some(({ startsAt }) => hasStarted(startsAt, NOW))).toBe(true);
  });

  it('returns no windows for a date outside the 7 days', async () => {
    await expect(setup().getWindows('nilakkal', addDays(TODAY, 7))).resolves.toEqual([]);
  });
});

describe('createBooking', () => {
  it('leaves 7 spaces after booking 3 of 10', async () => {
    const api = setup();
    expect(await remainingIn(api, TEN_LEFT_WINDOW)).toBe(10);
    await api.createBooking(request({ windowId: TEN_LEFT_WINDOW, vehicles: THREE_VEHICLES }));
    expect(await remainingIn(api, TEN_LEFT_WINDOW)).toBe(7);
  });

  it('does not oversell when two requests compete for the last spaces', async () => {
    const api = setup();
    const results = await Promise.allSettled([
      api.createBooking(request({
        windowId: NEARLY_FULL_WINDOW, vehicles: cars('KL01AB0001', 'KL01AB0002')
      })),
      api.createBooking(request({
        windowId: NEARLY_FULL_WINDOW, vehicles: cars('KL01AB0003', 'KL01AB0004')
      }))
    ]);
    expect(results.map(({ status }) => status)).toEqual(['fulfilled', 'rejected']);
    expect(await remainingIn(api, NEARLY_FULL_WINDOW)).toBe(1);
  });

  it.each([
    ['a full window', { windowId: FULL_WINDOW }, 'WINDOW_FULL'],
    ['a window that has started', { windowId: STARTED_WINDOW }, 'WINDOW_STARTED'],
    ['an unknown window', { windowId: 'nowhere' }, 'NOT_FOUND'],
    ['a blank name', { name: '  ' }, 'INVALID_INPUT'],
    ['a bad phone number', { phone: '12345' }, 'INVALID_INPUT'],
    ['no vehicles', { vehicles: cars() }, 'INVALID_INPUT'],
    ['a bad vehicle number', { vehicles: cars('KL01AB1234', '??') }, 'INVALID_INPUT'],
    [
      'an unknown vehicle type',
      { vehicles: [{ number: 'KL01AB1234', type: 'boat' as VehicleType }] },
      'INVALID_INPUT'
    ],
    ['a repeated vehicle', { vehicles: cars('KL01AB1234', 'kl 01 ab 1234') }, 'INVALID_INPUT'],
    [
      'more than 5 vehicles',
      { vehicles: cars(...[1, 2, 3, 4, 5, 6].map((n) => `KL01AB000${n}`)) },
      'INVALID_INPUT'
    ]
  ])('rejects %s', async (_, overrides, code) => {
    await expect(setup().createBooking(request(overrides))).rejects.toMatchObject({ code });
  });

  it('rejects a vehicle that is already booked in the same window', async () => {
    const api = setup();
    await api.createBooking(request());
    await expect(api.createBooking(request({ vehicles: cars('kl-01-ab-1234') })))
      .rejects.toMatchObject({ code: 'VEHICLE_ALREADY_BOOKED' });
  });
});

describe('phone verification', () => {
  const PHONE = '9876543210';

  it('books only with a token for the same phone number', async () => {
    const api = setup({ isOtpRequired: () => true });
    await expect(api.createBooking(request())).rejects.toMatchObject({ code: 'PHONE_NOT_VERIFIED' });
    const otpToken = await api.verifyOtp('+91 98765 43210', '123456');
    await expect(api.createBooking(request({ otpToken, phone: '9876500000' })))
      .rejects.toMatchObject({ code: 'PHONE_NOT_VERIFIED' });
    await expect(api.createBooking(request({ otpToken }))).resolves.toMatchObject({ phone: PHONE });
  });

  it('accepts any 6 digits, even when other calls fail', async () => {
    const api = setup({ failureRate: () => 1 });
    await expect(api.verifyOtp(PHONE, '000000')).resolves.toEqual(expect.any(String));
    await expect(api.verifyOtp(PHONE, '12345')).rejects.toMatchObject({ code: 'INVALID_INPUT' });
  });
});

describe('idempotency key', () => {
  it('returns the original booking for a repeated request', async () => {
    const api = setup();
    const repeated = request({ vehicles: THREE_VEHICLES });
    const [first, second] = await Promise.all([
      api.createBooking(repeated), api.createBooking(repeated)
    ]);
    expect(second).toEqual(first);
    expect(await remainingIn(api, OPEN_WINDOW)).toBe(22);
  });

  it('refuses different details with the same key, and says what was booked', async () => {
    const api = setup();
    const original = request();
    const booking = await api.createBooking(original);
    await expect(api.createBooking({ ...original, vehicles: cars('KL01AB9999') }))
      .rejects.toMatchObject({ code: 'IDEMPOTENCY_CONFLICT', booking });
    expect(await remainingIn(api, OPEN_WINDOW)).toBe(24);
  });
});

describe('getBookings', () => {
  it('finds a booking however the phone number is written', async () => {
    const api = setup();
    const booking = await api.createBooking(request({ phone: '+91 98765 43210' }));
    await expect(api.getBookings('9876543210')).resolves.toEqual([booking]);
  });
});

describe('cancelBooking', () => {
  it('releases the spaces only once when cancelled twice', async () => {
    const api = setup();
    const { id } = await api.createBooking(request({ vehicles: THREE_VEHICLES }));
    expect(await remainingIn(api, OPEN_WINDOW)).toBe(22);
    await api.cancelBooking(id);
    await expect(api.cancelBooking(id)).resolves.toMatchObject({ status: 'cancelled' });
    expect(await remainingIn(api, OPEN_WINDOW)).toBe(25);
  });

  it('lets a late retry of a cancelled booking make a new one', async () => {
    const api = setup();
    const repeated = request();
    const { id } = await api.createBooking(repeated);
    await api.cancelBooking(id);
    await expect(api.createBooking(repeated)).resolves.toMatchObject({ status: 'confirmed' });
  });

  it('refuses once the window has started', async () => {
    let now = NOW;
    const api = setup({ now: () => now });
    const { id, startsAt } = await api.createBooking(request());
    now = Date.parse(startsAt);
    await expect(api.cancelBooking(id)).rejects.toMatchObject({ code: 'WINDOW_STARTED' });
  });
});

describe('network behaviour', () => {
  it('fails only the share of calls set by the failure rate', async () => {
    const draws = [0.19, 0.2];
    const api = setup({ failureRate: () => 0.2, random: () => draws.shift() ?? 1 });
    await expect(api.getGrounds()).rejects.toMatchObject({ code: 'NETWORK' });
    await expect(api.getGrounds()).resolves.toHaveLength(3);
  });

  it.each([
    ['saves nothing when the request is lost', 0, 0],
    ['keeps the booking when only the response is lost', 1, 1]
  ])('%s', async (_, lostResponseShare, savedBookings) => {
    let failureRate = 1;
    const api = setup({
      failureRate: () => failureRate,
      lostResponseShare: () => lostResponseShare
    });
    await expect(api.createBooking(request())).rejects.toMatchObject({ code: 'NETWORK' });
    failureRate = 0;
    await expect(api.getBookings('9876543210')).resolves.toHaveLength(savedBookings);
  });

  it('waits 200 to 1500 ms by default', async () => {
    vi.useFakeTimers();
    try {
      const timer = vi.spyOn(globalThis, 'setTimeout');
      const api = createMockApi({ failureRate: () => 0 });
      const random = vi.spyOn(Math, 'random').mockReturnValueOnce(0);
      const fastest = api.getGrounds();
      random.mockReturnValueOnce(1);
      const slowest = api.getGrounds();
      expect(timer.mock.calls.map(([, ms]) => ms)).toEqual([200, 1500]);
      await vi.runAllTimersAsync();
      await Promise.all([fastest, slowest]);
    } finally {
      vi.useRealTimers();
    }
  });
});
