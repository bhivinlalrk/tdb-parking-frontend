import { useRef, useState } from 'react';
import { ApiError } from '@/api/errors';
import type { Booking } from '@/api/types';
import { describeVehicles } from '@/features/booking/describeVehicles';
import { useCancelBooking } from '@/features/booking/queries';
import Button from '@/features/shared/Button';
import ConfirmDialog from '@/features/shared/ConfirmDialog';
import { useText } from '@/i18n/language';
import { formatDate, formatTime } from '@/lib/format';
import { hasStarted } from '@/lib/ist';

interface BookingCardProps {
  booking: Booking;
  groundName: string;
  now: number;
}

const BookingCard = ({ booking, groundName, now }: BookingCardProps) => {
  const text = useText();
  const cancellation = useCancelBooking(booking.phone);
  const [isConfirming, setIsConfirming] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const date = formatDate(booking.startsAt, text.locale);
  const time = formatTime(booking.startsAt, text.locale);
  const vehicles = describeVehicles(text, booking.vehicles);
  const isActive = booking.status === 'confirmed';
  const isStarted = hasStarted(booking.startsAt, now);

  const handleConfirm = () => {
    cancellation.mutate(booking);
    // The cancel button is about to disappear, so focus needs somewhere to go.
    headingRef.current?.focus();
  };

  // If the refetch shows that the cancellation went through after all, there is no error.
  const errorText = isActive && cancellation.error && (
    cancellation.error instanceof ApiError && cancellation.error.code === 'WINDOW_STARTED'
      ? text.cancelRefusedStarted
      : text.cancelFailed
  );

  return (
    <li
      className={`space-y-4 rounded-2xl border border-stone-200 p-4 sm:p-6 ${
        isActive ? 'bg-white shadow-sm' : 'bg-stone-100'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 ref={headingRef} tabIndex={-1} className="text-xl font-bold">
            {groundName}
          </h3>
          <p className="text-sm text-stone-600">{`${text.bookingId}: ${booking.id}`}</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${
            isActive ? 'bg-green-100 text-green-900' : 'bg-stone-200 text-stone-800'
          }`}
        >
          {text.bookingStatus[booking.status]}
        </span>
      </div>
      <dl className="grid gap-4 sm:grid-cols-3">
        {[[text.dateLabel, date], [text.startTimeLabel, time], [text.vehiclesLabel, vehicles]].map(
          ([term, value]) => (
            <div key={term}>
              <dt className="text-sm text-stone-600">{term}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          )
        )}
      </dl>
      {cancellation.isPending && <p className="text-sm text-stone-700">{text.cancelSaving}</p>}
      {errorText && (
        <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-900">
          {errorText}
        </p>
      )}
      {isActive && isStarted && <p className="text-stone-700">{text.cannotCancelStarted}</p>}
      {isActive && !isStarted && (
        <Button
          variant="outline"
          aria-label={text.cancelBookingFor(booking.id)}
          onClick={() => setIsConfirming(true)}
        >
          {text.cancelBooking}
        </Button>
      )}
      {isConfirming && (
        <ConfirmDialog
          heading={text.cancelDialogHeading}
          text={text.cancelDialogText(groundName, date, time, vehicles)}
          confirmLabel={text.cancelConfirm}
          keepLabel={text.cancelKeep}
          onConfirm={handleConfirm}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </li>
  );
};

export default BookingCard;
