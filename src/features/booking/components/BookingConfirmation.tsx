import type { BookingResult } from '@/features/booking/useBookingAttempt';
import Button from '@/features/shared/Button';
import { en } from '@/i18n/en';
import { formatDate, formatTime } from '@/lib/format';

interface BookingConfirmationProps {
  result: BookingResult;
  groundName: string;
  onClose: () => void;
}

const BookingConfirmation = ({ result, groundName, onClose }: BookingConfirmationProps) => {
  const { booking, isFromEarlierAttempt } = result;
  const details = [
    [en.bookingId, booking.id],
    [en.groundLabel, groundName],
    [en.dateLabel, formatDate(booking.startsAt, en.locale)],
    [en.startTimeLabel, formatTime(booking.startsAt, en.locale)],
    [en.vehiclesLabel, booking.vehicleNumbers.join(', ')]
  ];

  return (
    <section
      aria-labelledby="confirmation-heading"
      className="space-y-5 rounded-2xl border border-green-700 bg-green-50 p-4 shadow-sm sm:p-6"
    >
      <h2
        id="confirmation-heading"
        className="flex items-center gap-3 text-xl font-bold text-green-900"
      >
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-green-700 text-white"
        >
          ✓
        </span>
        {en.confirmationHeading}
      </h2>
      {isFromEarlierAttempt && <p>{en.earlierBookingNote}</p>}
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {details.map(([term, value]) => (
          <div key={term}>
            <dt className="text-sm text-stone-700">{term}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <Button variant="outline" onClick={onClose}>{en.bookAnother}</Button>
    </section>
  );
};

export default BookingConfirmation;
