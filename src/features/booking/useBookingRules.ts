import { MAX_SPACES_PER_BOOKING } from '@/api/constants';
import type { ParkingWindow } from '@/api/types';
import type { BookingAttemptState } from '@/features/booking/useBookingAttempt';
import { getWindowStatus } from '@/features/booking/windowStatus';
import { useText } from '@/i18n/language';

interface BookingRulesInput {
  window: ParkingWindow;
  now: number;
  /** The number of spaces chosen in the form. */
  spaces: number;
  bookingAttempt: BookingAttemptState;
}

/** What the form allows right now, given the window's state and any earlier attempt. */
export const useBookingRules = ({ window, now, spaces, bookingAttempt }: BookingRulesInput) => {
  const text = useText();
  const { attempt, error, unconfirmed } = bookingAttempt;
  const status = getWindowStatus(window, now);
  // This booking may already hold its spaces. The window can then look full because of it,
  // so a retry is always allowed, and the server decides.
  const isUnconfirmed = unconfirmed?.window.id === window.id;
  const canBook = status === 'open' || isUnconfirmed;
  const maxSpaces = Math.min(
    MAX_SPACES_PER_BOOKING,
    isUnconfirmed ? Math.max(window.remaining, spaces) : window.remaining
  );

  const windowProblem = () => {
    if (isUnconfirmed) return undefined;
    if (status === 'started') return text.selectedWindowStarted;
    return status === 'full' ? text.selectedWindowFull : undefined;
  };

  return {
    canBook,
    maxSpaces,
    // Not in the form's schema, because the window can change at any time.
    hasTooManySpaces: status === 'open' && spaces > maxSpaces,
    /** Why the last attempt for this window failed. */
    bookingError: error && attempt?.window.id === window.id && canBook
      ? text.bookingErrors[error]
      : undefined,
    /** Why this window can't be booked any more. */
    windowProblem: windowProblem()
  };
};
