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
      className="space-y-4 rounded-md border border-green-700 bg-green-50 p-4"
    >
      <h2 id="confirmation-heading" className="text-lg font-semibold text-green-900">
        {en.confirmationHeading}
      </h2>
      {isFromEarlierAttempt && <p>{en.earlierBookingNote}</p>}
      <dl className="space-y-1">
        {details.map(([term, value]) => (
          <div key={term} className="flex flex-wrap gap-x-2">
            <dt className="font-medium">{term}:</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <Button variant="outline" onClick={onClose}>{en.bookAnother}</Button>
    </section>
  );
};

export default BookingConfirmation;
