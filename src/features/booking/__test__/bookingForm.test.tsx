import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { ApiError } from '@/api/errors';
import type { ParkingApi } from '@/api/types';
import { en } from '@/i18n/en';
import { createTestApi, NOW, renderApp } from '@/test/renderApp';

const windowRow = (time: string) => {
  const row = screen.getAllByRole('listitem').find(({ textContent }) => textContent?.startsWith(time));
  if (!row) throw new Error(`No window at ${time}`);
  return row;
};

const openForm = async (user: UserEvent, time: string) => {
  await user.click(await screen.findByRole('button', { name: en.selectWindowAt(time) }));
};

const vehicleInput = (position: number) =>
  screen.getByRole('textbox', { name: en.vehicleLabel(position) });

const fillForm = async (user: UserEvent, vehicles: string[]) => {
  await user.type(screen.getByLabelText(en.nameLabel), 'Anu');
  await user.type(screen.getByLabelText(en.phoneLabel), '+91 98765 43210');
  await user.selectOptions(screen.getByLabelText(en.spacesLabel), String(vehicles.length));
  for (const [index, vehicle] of vehicles.entries()) {
    await user.type(vehicleInput(index + 1), vehicle);
  }
};

const submit = (user: UserEvent) => user.click(screen.getByRole('button', { name: en.submit }));

const setup = (overrides: Partial<ParkingApi> = {}) => {
  const api = createTestApi();
  const createBooking = vi.fn(overrides.createBooking ?? api.createBooking);
  renderApp({ ...api, ...overrides, createBooking });
  return { api, createBooking, user: userEvent.setup() };
};

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ['Date', 'setInterval', 'clearInterval'] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('booking form', () => {
  it('shows 7 remaining after booking 3 of 10', async () => {
    const { user } = setup();
    await user.click(await screen.findByRole('radio', { name: 'Thu, 24 Dec' }));
    await openForm(user, '12:00 am');
    expect(windowRow('12:00 am')).toHaveTextContent('10 of 40 spaces left');

    await fillForm(user, ['KL01AB0001', 'KL01AB0002', 'kl 01 ab 0003']);
    await submit(user);

    const confirmation = await screen.findByRole('region', { name: en.confirmationHeading });
    expect(confirmation).toHaveTextContent('Nilakkal');
    expect(confirmation).toHaveTextContent('Thu, 24 Dec');
    expect(confirmation).toHaveTextContent('KL01AB0001, KL01AB0002, KL01AB0003');
    await waitFor(() => expect(windowRow('12:00 am')).toHaveTextContent('7 of 40 spaces left'));
  });

  it('offers no more spaces than remain, and never more than 5', async () => {
    const { user } = setup();
    const options = () => within(screen.getByLabelText(en.spacesLabel)).getAllByRole('option');
    await openForm(user, '4:00 pm');
    expect(options()).toHaveLength(3);
    await openForm(user, '12:00 pm');
    expect(options()).toHaveLength(5);
  });

  it('sends only the chosen spaces, but keeps the other vehicle numbers', async () => {
    const { user, createBooking } = setup();
    await openForm(user, '12:00 pm');
    await fillForm(user, ['KL01AB0001', 'KL01AB0002', 'KL01AB0003']);
    await user.selectOptions(screen.getByLabelText(en.spacesLabel), '1');
    await user.selectOptions(screen.getByLabelText(en.spacesLabel), '2');
    expect(vehicleInput(2)).toHaveValue('KL01AB0002');
    await submit(user);
    await screen.findByText(en.confirmationHeading);
    expect(createBooking.mock.calls[0]?.[0].vehicleNumbers).toEqual(['KL01AB0001', 'KL01AB0002']);
  });

  it('cannot select a window that is full or has started', async () => {
    const { user } = setup();
    expect(await screen.findAllByRole('button', { name: /^Select/ })).toHaveLength(3);
    expect(within(windowRow('4:00 am')).queryByRole('button')).not.toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'Thu, 24 Dec' }));
    await screen.findByText(en.windowFull);
    expect(within(windowRow('4:00 am')).queryByRole('button')).not.toBeInTheDocument();
  });

  it('explains what is wrong and sends nothing until it is fixed', async () => {
    const { user, createBooking } = setup();
    await openForm(user, '12:00 pm');
    await submit(user);
    expect(screen.getByLabelText(en.nameLabel))
      .toHaveAccessibleDescription(en.validation.nameRequired);
    expect(screen.getByLabelText(en.phoneLabel))
      .toHaveAccessibleDescription(en.validation.phoneInvalid);

    await fillForm(user, ['KL01AB1234', 'kl-01-ab-1234']);
    await submit(user);
    expect(vehicleInput(2)).toHaveAccessibleDescription(en.validation.vehicleRepeated);
    expect(createBooking).not.toHaveBeenCalled();

    // Correcting the first of the two also clears the error on the second.
    await user.clear(vehicleInput(1));
    await user.type(vehicleInput(1), 'KL01AB9999');
    expect(vehicleInput(2)).toHaveAccessibleDescription(en.vehicleHint);
  });

  it('keeps the details and closes the form to booking when the window starts', async () => {
    const { user } = setup();
    await openForm(user, '12:00 pm');
    await fillForm(user, ['KL01AB1234']);
    act(() => { vi.advanceTimersByTime(2 * 60 * 60 * 1000); });

    expect(screen.getByRole('alert')).toHaveTextContent(en.selectedWindowStarted);
    expect(screen.getByRole('button', { name: en.submit })).toBeDisabled();
    await openForm(user, '4:00 pm');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(vehicleInput(1)).toHaveValue('KL01AB1234');
  });

  it('asks for fewer spaces when others book some while the form is open', async () => {
    const { user, api } = setup();
    await openForm(user, '4:00 pm');
    await fillForm(user, ['KL01AB0001', 'KL01AB0002', 'KL01AB0003']);
    const { id: windowId = '' } = (await api.getWindows('nilakkal', '2026-12-23'))[4] ?? {};
    await api.createBooking({
      windowId, name: 'Biju', phone: '9876500000', vehicleNumbers: ['KL02CD0001']
    });

    await submit(user);
    expect(await screen.findByText(en.bookingErrors.WINDOW_FULL)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText(en.spacesLabel))
      .toHaveAccessibleDescription(en.validation.tooManySpaces));
    await user.selectOptions(screen.getByLabelText(en.spacesLabel), '2');
    await submit(user);
    expect(await screen.findByText(en.confirmationHeading)).toBeInTheDocument();
  });

  it('shows an error when booking fails', async () => {
    const { user } = setup({ createBooking: () => Promise.reject(new ApiError('NETWORK')) });
    await openForm(user, '12:00 pm');
    await fillForm(user, ['KL01AB1234']);
    await submit(user);
    expect(await screen.findByRole('alert')).toHaveTextContent(en.bookingErrors.NETWORK);
  });
});
