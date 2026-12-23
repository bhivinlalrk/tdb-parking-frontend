import { useRef, useState } from 'react';
import { ApiError } from '@/api/errors';
import type { Booking } from '@/api/types';
import { useCancelBooking } from '@/features/booking/queries';
import Button from '@/features/shared/Button';
import ConfirmDialog from '@/features/shared/ConfirmDialog';
import { en } from '@/i18n/en';
import { formatDate, formatTime } from '@/lib/format';
import { hasStarted } from '@/lib/ist';

interface BookingCardProps {
  booking: Booking;
  groundName: string;
  now: number;
}

const BookingCard = ({ booking, groundName, now }: BookingCardProps) => {
  const cancellation = useCancelBooking(booking.phone);
  const [isConfirming, setIsConfirming] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const date = formatDate(booking.startsAt, en.locale);
  const time = formatTime(booking.startsAt, en.locale);
  const vehicles = booking.vehicleNumbers.join(', ');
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
      ? en.cancelRefusedStarted
      : en.cancelFailed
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
          <p className="text-sm text-stone-600">{`${en.bookingId}: ${booking.id}`}</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${
            isActive ? 'bg-green-100 text-green-900' : 'bg-stone-200 text-stone-800'
          }`}
        >
          {en.bookingStatus[booking.status]}
        </span>
      </div>
      <dl className="grid gap-4 sm:grid-cols-3">
        {[[en.dateLabel, date], [en.startTimeLabel, time], [en.vehiclesLabel, vehicles]].map(
          ([term, value]) => (
            <div key={term}>
              <dt className="text-sm text-stone-600">{term}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          )
        )}
      </dl>
      {cancellation.isPending && <p className="text-sm text-stone-700">{en.cancelSaving}</p>}
      {errorText && (
        <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-900">
          {errorText}
        </p>
      )}
      {isActive && isStarted && <p className="text-stone-700">{en.cannotCancelStarted}</p>}
      {isActive && !isStarted && (
        <Button
          variant="outline"
          aria-label={en.cancelBookingFor(booking.id)}
          onClick={() => setIsConfirming(true)}
        >
          {en.cancelBooking}
        </Button>
      )}
      {isConfirming && (
        <ConfirmDialog
          heading={en.cancelDialogHeading}
          text={en.cancelDialogText(groundName, date, time, vehicles)}
          confirmLabel={en.cancelConfirm}
          keepLabel={en.cancelKeep}
          onConfirm={handleConfirm}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </li>
  );
};

export default BookingCard;
