import type { Booking } from '@/api/types';
import { en } from '@/i18n/en';
import { formatDate, formatTime } from '@/lib/format';

interface BookingCardProps {
  booking: Booking;
  groundName: string;
}

const BookingCard = ({ booking, groundName }: BookingCardProps) => {
  const date = formatDate(booking.startsAt, en.locale);
  const time = formatTime(booking.startsAt, en.locale);
  const vehicles = booking.vehicleNumbers.join(', ');
  const isActive = booking.status === 'confirmed';

  return (
    <li
      className={`space-y-4 rounded-2xl border border-stone-200 p-4 sm:p-6 ${
        isActive ? 'bg-white shadow-sm' : 'bg-stone-100'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold">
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
    </li>
  );
};

export default BookingCard;
