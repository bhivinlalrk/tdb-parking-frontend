import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  fillForm, OTP, openForm, submit, submitAndVerify, vehicleInput, windowRow
} from '@/features/booking/__test__/formHelpers';
import { en } from '@/i18n/en';
import { createTestApi, NOW, renderApp } from '@/test/renderApp';

const PHONE = '9876543210';

/** The app with a network that can be made to fail, and a spy on every booking sent. */
const setup = () => {
  const network = { failureRate: 0, lostResponseShare: 0, delayMs: 0 };
  const api = createTestApi({
    delayMs: () => network.delayMs,
    failureRate: () => network.failureRate,
    lostResponseShare: () => network.lostResponseShare
  });
  const createBooking = vi.fn(api.createBooking);
  // Only bookings fail, so that the window list stays out of the way.
  const setFailure = (kind: 'none' | 'request lost' | 'response lost') => {
    createBooking.mockImplementation((request) => {
      network.failureRate = kind === 'none' ? 0 : 1;
      network.lostResponseShare = kind === 'response lost' ? 1 : 0;
      const response = api.createBooking(request);
      return response.finally(() => { network.failureRate = 0; });
    });
  };
  renderApp({ ...api, createBooking });
  return { api, network, createBooking, setFailure, user: userEvent.setup() };
};

const sentKeys = ({ createBooking }: ReturnType<typeof setup>) =>
  createBooking.mock.calls.map(([request]) => request.idempotencyKey);

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('safe submit', () => {
  it('makes one booking when Book and Verify are double-clicked', async () => {
    const { user, api, createBooking } = setup();
    await openForm(user, '12:00 pm');
    await fillForm(user, ['KL01AB1234']);
    await user.dblClick(screen.getByRole('button', { name: en.submit }));
    await user.type(await screen.findByLabelText(en.otpLabel), OTP);
    await user.dblClick(screen.getByRole('button', { name: en.otpVerify }));

    expect(await screen.findByText(en.confirmationHeading)).toBeInTheDocument();
    expect(createBooking).toHaveBeenCalledOnce();
    await expect(api.getBookings(PHONE)).resolves.toHaveLength(1);
  });

  it('makes one booking when Book is double-clicked for a verified number', async () => {
    const { user, api, createBooking, setFailure } = setup();
    setFailure('request lost');
    await openForm(user, '12:00 pm');
    await fillForm(user, ['KL01AB1234']);
    await submitAndVerify(user);
    await screen.findByText(en.bookingErrors.NETWORK);

    setFailure('none');
    await user.dblClick(screen.getByRole('button', { name: en.submit }));
    expect(await screen.findByText(en.confirmationHeading)).toBeInTheDocument();
    expect(createBooking).toHaveBeenCalledTimes(2);
    await expect(api.getBookings(PHONE)).resolves.toHaveLength(1);
  });

  it('keeps what was typed after a failure, and a retry succeeds', async () => {
    const app = setup();
    const { user, api, setFailure } = app;
    setFailure('request lost');
    await openForm(user, '12:00 pm');
    await fillForm(user, ['KL01AB1234']);
    await submitAndVerify(user);

    expect(await screen.findByText(en.bookingErrors.NETWORK)).toBeInTheDocument();
    expect(screen.getByLabelText(en.nameLabel)).toHaveValue('Anu');
    expect(screen.getByLabelText(en.phoneLabel)).toHaveValue('+91 98765 43210');
    expect(vehicleInput(1)).toHaveValue('KL01AB1234');

    setFailure('none');
    await submit(user);
    expect(await screen.findByText(en.confirmationHeading)).toBeInTheDocument();
    await expect(api.getBookings(PHONE)).resolves.toHaveLength(1);
  });

  it('makes one booking when a retry follows a lost response', async () => {
    const app = setup();
    const { user, api, setFailure } = app;
    setFailure('response lost');
    // Books the last 3 spaces, so the window looks full because of this very booking.
    await openForm(user, '4:00 pm');
    await fillForm(user, ['KL01AB0001', 'KL01AB0002', 'KL01AB0003']);
    await submitAndVerify(user);
    expect(await screen.findByText(en.bookingErrors.NETWORK)).toBeInTheDocument();
    await waitFor(() => expect(windowRow('4:00 pm')).toHaveTextContent(en.windowFull));

    setFailure('none');
    await submit(user);
    expect(await screen.findByText(en.confirmationHeading)).toBeInTheDocument();
    await expect(api.getBookings(PHONE)).resolves.toHaveLength(1);
    const [first, second] = sentKeys(app);
    expect(second).toBe(first);
  });

  it('shows the original booking when details change after a lost response', async () => {
    const { user, api, setFailure } = setup();
    setFailure('response lost');
    await openForm(user, '12:00 pm');
    await fillForm(user, ['KL01AB1234']);
    await submitAndVerify(user);
    await screen.findByText(en.bookingErrors.NETWORK);

    setFailure('none');
    await user.clear(vehicleInput(1));
    await user.type(vehicleInput(1), 'KL01AB9999');
    await submit(user);

    expect(await screen.findByText(en.earlierBookingNote)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: en.confirmationHeading }))
      .toHaveTextContent('KL01AB1234');
    await expect(api.getBookings(PHONE)).resolves.toHaveLength(1);
  });

  it('uses a new key for the next booking', async () => {
    const app = setup();
    const { user, api } = app;
    await openForm(user, '12:00 pm');
    await fillForm(user, ['KL01AB0001']);
    await submitAndVerify(user);
    await user.click(await screen.findByRole('button', { name: en.bookAnother }));
    await fillForm(user, ['KL01AB0002']);
    await submit(user);
    await screen.findByText('KL01AB0002 (Car)');
    await expect(api.getBookings(PHONE)).resolves.toHaveLength(2);
    expect(new Set(sentKeys(app)).size).toBe(2);
  });

  it('names the window and offers a retry when the ground changed while sending', async () => {
    const { user, api, network, createBooking, setFailure } = setup();
    setFailure('response lost');
    await openForm(user, '12:00 pm');
    await fillForm(user, ['KL01AB1234']);
    network.delayMs = 150;
    await submitAndVerify(user);
    await waitFor(() => expect(createBooking).toHaveBeenCalledOnce());
    await user.click(screen.getByRole('radio', { name: 'Pampa' }));

    const failure = await screen.findByText(
      en.bookingFailedFor('Nilakkal', 'Wed, 23 Dec', '12:00 pm')
    );
    expect(failure).toBeInTheDocument();
    setFailure('none');
    await user.click(screen.getByRole('button', { name: en.retry }));
    expect(await screen.findByRole('region', { name: en.confirmationHeading }))
      .toHaveTextContent('Nilakkal');
    await expect(api.getBookings(PHONE)).resolves.toHaveLength(1);
  });

  it('shows a failure even when an earlier booking is still on the page', async () => {
    const { user, network, createBooking, setFailure } = setup();
    await openForm(user, '12:00 pm');
    await fillForm(user, ['KL01AB0001']);
    network.delayMs = 400;
    await submitAndVerify(user);
    await waitFor(() => expect(createBooking).toHaveBeenCalledOnce());
    // Only the booking is slow, so the next form can be opened before it is confirmed.
    network.delayMs = 0;
    await user.click(screen.getByRole('radio', { name: 'Pampa' }));
    await openForm(user, '4:00 pm');
    await screen.findByText(en.confirmationHeading);

    setFailure('request lost');
    await fillForm(user, ['KL01AB0002']);
    await submit(user);
    expect(await screen.findByText(en.bookingErrors.NETWORK)).toBeInTheDocument();
    expect(screen.queryByText(en.confirmationHeading)).not.toBeInTheDocument();
  });
});
