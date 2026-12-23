import { useRef } from 'react';
import { describeVehicles } from '@/features/booking/describeVehicles';
import type { BookingResult } from '@/features/booking/useBookingAttempt';
import Button from '@/features/shared/Button';
import { useText } from '@/i18n/language';
import { formatDate, formatTime } from '@/lib/format';
import { useFocusIfLost } from '@/lib/useFocusIfLost';

interface BookingConfirmationProps {
  result: BookingResult;
  groundName: string;
  onClose: () => void;
}

const BookingConfirmation = ({ result, groundName, onClose }: BookingConfirmationProps) => {
  const text = useText();
  const headingRef = useRef<HTMLHeadingElement>(null);
  useFocusIfLost(headingRef);
  const { booking, isFromEarlierAttempt } = result;
  const details = [
    [text.bookingId, booking.id],
    [text.groundLabel, groundName],
    [text.dateLabel, formatDate(booking.startsAt, text.locale)],
    [text.startTimeLabel, formatTime(booking.startsAt, text.locale)],
    [text.vehiclesLabel, describeVehicles(text, booking.vehicles)]
  ];

  return (
    <section
      aria-labelledby="confirmation-heading"
      className="space-y-5 rounded-2xl border border-green-700 bg-green-50 p-4 shadow-sm sm:p-6"
    >
      <h2
        id="confirmation-heading"
        ref={headingRef}
        tabIndex={-1}
        className="flex items-center gap-3 text-xl font-bold text-green-900"
      >
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-green-700 text-white"
        >
          ✓
        </span>
        {text.confirmationHeading}
      </h2>
      {isFromEarlierAttempt && <p>{text.earlierBookingNote}</p>}
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {details.map(([term, value]) => (
          <div key={term}>
            <dt className="text-sm text-stone-700">{term}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <Button variant="outline" onClick={onClose}>{text.bookAnother}</Button>
    </section>
  );
};

export default BookingConfirmation;
