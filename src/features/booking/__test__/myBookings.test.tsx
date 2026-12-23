import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApiError } from '@/api/errors';
import type { Booking, ParkingApi } from '@/api/types';
import { en } from '@/i18n/en';
import { cars } from '@/test/cars';
import { createTestApi, NOW, renderApp } from '@/test/renderApp';

const PHONE = '9876543210';
const NOON = 'nilakkal_2026-12-23_12:00';
const EVENING = 'nilakkal_2026-12-23_20:00';

/** These bookings are made directly, without the form that asks for a code. */
const NO_OTP = { isOtpRequired: () => false };

const book = (api: ParkingApi, windowId: string, vehicle: string) => api.createBooking({
  windowId, name: 'Anu', phone: PHONE, vehicles: cars(vehicle), idempotencyKey: vehicle, otpToken: ''
});

/** An answer that the test gives when it is ready. */
const deferred = <T,>() => {
  let resolve: (value: T) => void = () => {};
  let reject: (error: Error) => void = () => {};
  const promise = new Promise<T>((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });
  return { promise, resolve, reject };
};

const showBookings = async (api: ParkingApi) => {
  const user = userEvent.setup();
  window.history.replaceState(null, '', '/?view=bookings');
  renderApp(api);
  await user.type(screen.getByLabelText(en.phoneLabel), '+91 98765 43210');
  await user.click(screen.getByRole('button', { name: en.findBookings }));
  return user;
};

const card = async (id: string) => {
  const reference = await screen.findByText(`${en.bookingId}: ${id}`);
  const item = reference.closest('li');
  if (!item) throw new Error(`No card for ${id}`);
  return within(item);
};

const cancel = async (user: ReturnType<typeof userEvent.setup>, id: string) => {
  await user.click(await screen.findByRole('button', { name: en.cancelBookingFor(id) }));
  await user.click(screen.getByRole('button', { name: en.cancelConfirm }));
};

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('my bookings', () => {
  it('shows the bookings for a phone number, in Indian time', async () => {
    const api = createTestApi(NO_OTP);
    const { id } = await book(api, NOON, 'KL01AB1234');
    await showBookings(api);

    const booking = await card(id);
    expect(await booking.findByRole('heading', { name: 'Nilakkal' })).toBeInTheDocument();
    expect(booking.getByText('Wed, 23 Dec')).toBeInTheDocument();
    expect(booking.getByText('12:00 pm')).toBeInTheDocument();
    expect(booking.getByText('KL01AB1234 (Car)')).toBeInTheDocument();
    expect(booking.getByText(en.bookingStatus.confirmed)).toBeInTheDocument();
    expect(window.location.search).not.toContain('98765');
  });

  it('checks the phone number, and says so when it has no bookings', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/?view=bookings');
    renderApp();
    await user.click(screen.getByRole('button', { name: en.findBookings }));
    expect(await screen.findByText(en.validation.phoneInvalid)).toBeInTheDocument();
    await user.type(screen.getByLabelText(en.phoneLabel), PHONE);
    await user.click(screen.getByRole('button', { name: en.findBookings }));
    expect(await screen.findByText(en.bookingsEmpty)).toBeInTheDocument();
  });

  it('offers a retry when the bookings fail to load', async () => {
    const api = createTestApi(NO_OTP);
    const { id } = await book(api, NOON, 'KL01AB1234');
    const getBookings = vi.fn(api.getBookings)
      .mockRejectedValueOnce(new ApiError('NETWORK'));
    const user = await showBookings({ ...api, getBookings });
    expect(await screen.findByRole('alert')).toHaveTextContent(en.bookingsError);
    await user.click(screen.getByRole('button', { name: en.retry }));
    expect(await card(id)).toBeDefined();
  });

  it('opens from the menu, and the back button returns to booking', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('link', { name: en.navMyBookings }));
    expect(screen.getByRole('heading', { name: en.myBookingsHeading })).toBeInTheDocument();
    act(() => window.history.back());
    expect(await screen.findByRole('radio', { name: 'Nilakkal' })).toBeInTheDocument();
  });
});

describe('cancelling a booking', () => {
  it('asks first, and keeps the booking if the pilgrim changes their mind', async () => {
    const api = createTestApi(NO_OTP);
    const { id } = await book(api, NOON, 'KL01AB1234');
    const cancelBooking = vi.fn(api.cancelBooking);
    const user = await showBookings({ ...api, cancelBooking });
    await user.click(await screen.findByRole('button', { name: en.cancelBookingFor(id) }));
    expect(screen.getByRole('dialog', { name: en.cancelDialogHeading })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: en.cancelKeep }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(cancelBooking).not.toHaveBeenCalled();
  });

  it('shows it as cancelled at once, and stays cancelled when the server agrees', async () => {
    const api = createTestApi(NO_OTP);
    const { id } = await book(api, NOON, 'KL01AB1234');
    const answer = deferred<void>();
    const cancelBooking = vi.fn((bookingId: string) =>
      answer.promise.then(() => api.cancelBooking(bookingId)));
    const user = await showBookings({ ...api, cancelBooking });
    await cancel(user, id);

    // The server hasn't answered yet.
    const booking = await card(id);
    expect(booking.getByText(en.bookingStatus.cancelled)).toBeInTheDocument();
    expect(booking.getByRole('heading')).toHaveFocus();

    await act(async () => {
      answer.resolve();
      await answer.promise;
    });
    await waitFor(() => expect(booking.queryByText(en.cancelSaving)).not.toBeInTheDocument());
    expect(booking.getByText(en.bookingStatus.cancelled)).toBeInTheDocument();
    const windows = await api.getWindows('nilakkal', '2026-12-23');
    expect(windows.find((window) => window.id === NOON)?.remaining).toBe(25);
  });

  it('puts back only the booking that failed, and shows an error', async () => {
    const api = createTestApi(NO_OTP);
    const first = await book(api, NOON, 'KL01AB0001');
    const second = await book(api, EVENING, 'KL01AB0002');
    const answer = deferred<Booking>();
    const cancelBooking = vi.fn((id: string) =>
      (id === first.id ? answer.promise : api.cancelBooking(id)));
    const getBookings = vi.fn(api.getBookings);
    const user = await showBookings({ ...api, getBookings, cancelBooking });

    await cancel(user, first.id);
    await cancel(user, second.id);
    const failing = await card(first.id);
    const other = await card(second.id);
    await waitFor(() => expect(other.queryByText(en.cancelSaving)).not.toBeInTheDocument());
    expect(failing.getByText(en.bookingStatus.cancelled)).toBeInTheDocument();
    // No refresh yet: it would show the first booking as confirmed while it is being cancelled.
    expect(getBookings).toHaveBeenCalledOnce();

    // The refresh fails too, so only the rollback can put the booking back.
    getBookings.mockRejectedValue(new ApiError('NETWORK'));
    await act(async () => {
      answer.reject(new ApiError('NETWORK'));
      await answer.promise.catch(() => undefined);
    });
    expect(await failing.findByRole('alert')).toHaveTextContent(en.cancelFailed);
    expect(failing.getByText(en.bookingStatus.confirmed)).toBeInTheDocument();
    expect(failing.getByRole('button', { name: en.cancelBookingFor(first.id) })).toBeEnabled();
    expect(other.getByText(en.bookingStatus.cancelled)).toBeInTheDocument();
  });

  it('shows no error when only the response was lost', async () => {
    const api = createTestApi(NO_OTP);
    const { id } = await book(api, NOON, 'KL01AB1234');
    const cancelBooking = vi.fn(async (bookingId: string) => {
      await api.cancelBooking(bookingId);
      throw new ApiError('NETWORK');
    });
    const user = await showBookings({ ...api, cancelBooking });
    await cancel(user, id);
    const booking = await card(id);
    await waitFor(() => expect(booking.queryByText(en.cancelSaving)).not.toBeInTheDocument());
    expect(await booking.findByText(en.bookingStatus.cancelled)).toBeInTheDocument();
    expect(booking.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('ignores a refresh that was already on its way when cancelling', async () => {
    const api = createTestApi(NO_OTP);
    const { id } = await book(api, NOON, 'KL01AB1234');
    let finishRefresh = () => {};
    const getBookings = vi.fn(api.getBookings);
    const user = await showBookings({
      ...api, getBookings, cancelBooking: () => deferred<Booking>().promise
    });
    const booking = await card(id);

    const oldList = await api.getBookings(PHONE);
    getBookings.mockImplementationOnce(() => new Promise((resolve) => {
      finishRefresh = () => resolve(oldList);
    }));
    act(() => { window.dispatchEvent(new Event('visibilitychange')); });
    await waitFor(() => expect(getBookings).toHaveBeenCalledTimes(2));

    await cancel(user, id);
    await act(async () => {
      finishRefresh();
      await new Promise((resolve) => { setTimeout(resolve, 20); });
    });
    expect(booking.getByText(en.bookingStatus.cancelled)).toBeInTheDocument();
  });

  it('has no cancel button once the window has started, and says why', async () => {
    // The periodic check of the time is faked too, so that the test can move it on.
    vi.useRealTimers();
    vi.useFakeTimers({ now: NOW, toFake: ['Date', 'setInterval', 'clearInterval'] });
    const api = createTestApi(NO_OTP);
    const { id } = await book(api, NOON, 'KL01AB1234');
    await showBookings(api);
    const booking = await card(id);
    expect(booking.getByRole('button')).toBeEnabled();
    act(() => { vi.advanceTimersByTime(2 * 60 * 60 * 1000); });
    expect(booking.queryByRole('button')).not.toBeInTheDocument();
    expect(booking.getByText(en.cannotCancelStarted)).toBeInTheDocument();
  });
});
