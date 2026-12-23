import BookingCard from '@/features/booking/components/BookingCard';
import { useBookings } from '@/features/booking/queries';
import { useGroundName } from '@/features/booking/useGroundName';
import ErrorMessage from '@/features/shared/ErrorMessage';
import Loading from '@/features/shared/Loading';
import { useText } from '@/i18n/language';
import { useNow } from '@/lib/useNow';

interface BookingListProps {
  phone: string;
}

const BookingList = ({ phone }: BookingListProps) => {
  const text = useText();
  const groundName = useGroundName();
  const now = useNow();
  const { data: bookings, isPending, isError, refetch } = useBookings(phone);

  if (isPending) return <Loading label={text.bookingsLoading} />;

  return (
    <div className="space-y-4">
      {isError && (
        <ErrorMessage
          message={bookings ? text.bookingsOutdated : text.bookingsError}
          onRetry={() => { void refetch(); }}
        />
      )}
      {bookings?.length === 0 && (
        <p className="rounded-xl border border-dashed border-stone-300 bg-white px-4 py-8 text-center text-stone-700">
          {text.bookingsEmpty}
        </p>
      )}
      {bookings && bookings.length > 0 && (
        <>
          <p className="text-sm text-stone-600">{text.timesNote}</p>
          <ul className="space-y-4">
            {bookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                groundName={groundName(booking.groundId)}
                now={now}
              />
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default BookingList;
