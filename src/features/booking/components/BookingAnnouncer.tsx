import type { BookingAttemptState } from '@/features/booking/useBookingAttempt';
import { useGroundName } from '@/features/booking/useGroundName';
import { useText } from '@/i18n/language';
import { formatDate, formatTime } from '@/lib/format';

interface BookingAnnouncerProps {
  bookingAttempt: BookingAttemptState;
}

/**
 * Reads the progress and result of a booking to screen reader users. It is always on the
 * page, because a live region added together with its message is often not read.
 */
const BookingAnnouncer = ({ bookingAttempt }: BookingAnnouncerProps) => {
  const text = useText();
  const groundName = useGroundName();
  const { attempt, isPending, error, result } = bookingAttempt;

  const announcement = () => {
    if (!attempt) return '';
    const describe = (groundId: string, startsAt: string) => [
      groundName(groundId),
      formatDate(startsAt, text.locale),
      formatTime(startsAt, text.locale)
    ] as const;
    const what = describe(attempt.ground.id, attempt.window.startsAt);

    if (isPending) return text.bookingInProgress(...what);
    if (error) return `${text.bookingFailedFor(...what)} ${text.bookingErrors[error]}`;
    if (!result) return '';
    const { id, groundId, startsAt } = result.booking;
    const booked = text.bookingAnnouncement(id, ...describe(groundId, startsAt));
    return result.isFromEarlierAttempt ? `${booked} ${text.earlierBookingNote}` : booked;
  };

  return <p aria-live="polite" className="sr-only">{announcement()}</p>;
};

export default BookingAnnouncer;
