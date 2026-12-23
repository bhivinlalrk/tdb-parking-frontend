import { useRef } from 'react';
import type { ApiErrorCode } from '@/api/errors';
import type { BookingAttemptState } from '@/features/booking/useBookingAttempt';
import { useGroundName } from '@/features/booking/useGroundName';
import Button from '@/features/shared/Button';
import Loading from '@/features/shared/Loading';
import { useText } from '@/i18n/language';
import { formatDate, formatTime } from '@/lib/format';
import { useFocusIfLost } from '@/lib/useFocusIfLost';

interface AttemptFailureProps {
  heading: string;
  error: ApiErrorCode;
  onRetry: () => void;
  onDismiss: () => void;
}

const AttemptFailure = ({ heading, error, onRetry, onDismiss }: AttemptFailureProps) => {
  const text = useText();
  const headingRef = useRef<HTMLParagraphElement>(null);
  useFocusIfLost(headingRef);

  return (
    <div className="space-y-3 rounded-xl border border-red-300 bg-red-50 p-4 text-red-900">
      <p ref={headingRef} tabIndex={-1} className="font-medium">{heading}</p>
      <p>{text.bookingErrors[error]}</p>
      <div className="flex flex-wrap gap-2">
        {error === 'NETWORK' && <Button onClick={onRetry}>{text.retry}</Button>}
        <Button variant="outline" onClick={onDismiss}>{text.dismiss}</Button>
      </div>
    </div>
  );
};

interface AttemptStatusProps {
  bookingAttempt: BookingAttemptState;
}

/**
 * The progress or failure of a booking whose form is no longer open. Names what was booked.
 * BookingAnnouncer reads it to screen reader users.
 */
const AttemptStatus = ({ bookingAttempt }: AttemptStatusProps) => {
  const text = useText();
  const groundName = useGroundName();
  const { attempt, isPending, error, book, dismissError } = bookingAttempt;
  if (!attempt) return null;

  const { ground, window } = attempt;
  const what = [
    groundName(ground.id),
    formatDate(window.startsAt, text.locale),
    formatTime(window.startsAt, text.locale)
  ] as const;

  if (isPending) return <Loading label={text.bookingInProgress(...what)} />;
  if (!error) return null;

  return (
    <AttemptFailure
      heading={text.bookingFailedFor(...what)}
      error={error}
      onRetry={() => book(attempt)}
      onDismiss={dismissError}
    />
  );
};

export default AttemptStatus;
