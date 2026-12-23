import type { BookingAttemptState } from '@/features/booking/useBookingAttempt';
import Button from '@/features/shared/Button';
import Loading from '@/features/shared/Loading';
import { en } from '@/i18n/en';
import { formatDate, formatTime } from '@/lib/format';

interface AttemptStatusProps {
  bookingAttempt: BookingAttemptState;
}

/** The progress or failure of a booking whose form is no longer open. Names what was booked. */
const AttemptStatus = ({ bookingAttempt }: AttemptStatusProps) => {
  const { attempt, isPending, error, book, dismissError } = bookingAttempt;
  if (!attempt) return null;

  const { ground, window } = attempt;
  const what = [
    ground.name, formatDate(window.startsAt, en.locale), formatTime(window.startsAt, en.locale)
  ] as const;

  if (isPending) return <Loading label={en.bookingInProgress(...what)} />;
  if (!error) return null;

  return (
    <div
      role="alert"
      className="space-y-3 rounded-xl border border-red-300 bg-red-50 p-4 text-red-900"
    >
      <p className="font-medium">{en.bookingFailedFor(...what)}</p>
      <p>{en.bookingErrors[error]}</p>
      <div className="flex flex-wrap gap-2">
        {error === 'NETWORK' && <Button onClick={() => book(attempt)}>{en.retry}</Button>}
        <Button variant="outline" onClick={dismissError}>{en.dismiss}</Button>
      </div>
    </div>
  );
};

export default AttemptStatus;
