import { screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { ApiError } from '@/api/errors';
import { OTP } from '@/features/booking/__test__/formHelpers';
import { en } from '@/i18n/en';
import { ml } from '@/i18n/ml';
import { createTestApi, NOW, renderApp } from '@/test/renderApp';

const announced = () => document.querySelector('[aria-live="polite"]')?.textContent;

/** Presses Tab until the element has focus, as someone without a mouse would. */
const tabTo = async (user: UserEvent, element: HTMLElement) => {
  for (let presses = 0; presses < 30; presses++) {
    if (document.activeElement === element) return;
    await user.tab();
  }
  throw new Error(`Tab never reached ${element.outerHTML.slice(0, 80)}`);
};

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('keyboard and screen reader', () => {
  it('books with the keyboard alone, then moves to and announces the result', async () => {
    const user = userEvent.setup();
    renderApp();

    await tabTo(user, await screen.findByRole('radio', { name: 'Nilakkal' }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Pampa' })).toBeChecked();
    await tabTo(user, screen.getByRole('radio', { name: 'Wed, 23 Dec' }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Thu, 24 Dec' })).toBeChecked();

    await tabTo(user, await screen.findByRole('button', { name: en.selectWindowAt('4:00 pm') }));
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { name: en.formHeading('4:00 pm') })).toHaveFocus();

    await user.tab();
    await user.keyboard('Anu');
    await user.tab();
    await user.keyboard('9876543210');
    await user.tab();
    expect(screen.getByLabelText(en.spacesLabel)).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Car' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Bus' })).toBeChecked();
    await user.tab();
    await user.keyboard('KL01AB1234');
    await user.tab();
    expect(screen.getByRole('button', { name: en.submit })).toHaveFocus();
    await user.keyboard('{Enter}');
    await tabTo(user, await screen.findByLabelText(en.otpLabel));
    await user.keyboard(`${OTP}{Enter}`);

    expect(await screen.findByRole('heading', { name: en.confirmationHeading })).toHaveFocus();
    await waitFor(() => expect(announced()).toBe(
      en.bookingAnnouncement('TDB-0001', 'Pampa', 'Thu, 24 Dec', '4:00 pm')
    ));
  });

  it('announces a failure and keeps focus on the Book button', async () => {
    const user = userEvent.setup();
    renderApp({
      ...createTestApi(), createBooking: () => Promise.reject(new ApiError('NETWORK'))
    });
    await user.click(await screen.findByRole('button', { name: en.selectWindowAt('12:00 pm') }));
    await user.type(screen.getByLabelText(en.nameLabel), 'Anu');
    await user.type(screen.getByLabelText(en.phoneLabel), '9876543210');
    await user.type(screen.getByLabelText(en.vehicleLabel(1)), 'KL01AB1234{Enter}');
    await user.type(await screen.findByLabelText(en.otpLabel), `${OTP}{Enter}`);
    await waitFor(() => expect(announced()).toContain(en.bookingErrors.NETWORK));

    await tabTo(user, screen.getByRole('button', { name: en.submit }));
    await user.keyboard('{Enter}');
    await waitFor(() => expect(announced()).toContain(en.bookingErrors.NETWORK));
    expect(screen.getByRole('button', { name: en.submit })).toHaveFocus();
  });

  it('moves to the first field that is wrong', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(await screen.findByRole('button', { name: en.selectWindowAt('12:00 pm') }));
    await user.type(screen.getByLabelText(en.nameLabel), 'Anu');
    await user.click(screen.getByRole('button', { name: en.submit }));
    await waitFor(() => expect(screen.getByLabelText(en.phoneLabel)).toHaveFocus());
    expect(screen.getByLabelText(en.phoneLabel)).toBeInvalid();
    expect(screen.getByLabelText(en.phoneLabel))
      .toHaveAccessibleDescription(en.validation.phoneInvalid);
  });
});

describe('language', () => {
  it('switches labels, buttons and dates to Malayalam, and remembers the choice', async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp();
    await user.click(await screen.findByRole('button', { name: en.selectWindowAt('12:00 pm') }));
    await user.click(screen.getByRole('button', { name: 'മലയാളം' }));

    expect(document.documentElement).toHaveAttribute('lang', 'ml');
    expect(screen.getByRole('heading', { level: 1, name: ml.appTitle })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'നിലയ്ക്കൽ' })).toBeChecked();
    expect(screen.getByRole('radio', { name: /ഡിസം.*23/ })).toBeChecked();
    expect(screen.queryByRole('radio', { name: 'Wed, 23 Dec' })).not.toBeInTheDocument();
    [ml.nameLabel, ml.phoneLabel, ml.spacesLabel, ml.vehicleLabel(1)].forEach((label) => {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: ml.submit }));
    expect(await screen.findByText(ml.validation.nameRequired)).toBeInTheDocument();

    unmount();
    renderApp();
    expect(screen.getByRole('heading', { level: 1, name: ml.appTitle })).toBeInTheDocument();
  });
});
