import BookingConfirmation from '@/features/booking/components/BookingConfirmation';
import WindowSection from '@/features/booking/components/WindowSection';
import { useGrounds } from '@/features/booking/queries';
import type { BookingAttemptState } from '@/features/booking/useBookingAttempt';
import { useSelection } from '@/features/booking/useSelection';
import Card from '@/features/shared/Card';
import ChoiceGroup from '@/features/shared/ChoiceGroup';
import ErrorMessage from '@/features/shared/ErrorMessage';
import Loading from '@/features/shared/Loading';
import { en } from '@/i18n/en';
import { formatDate } from '@/lib/format';
import { useNow } from '@/lib/useNow';

interface BookingPageProps {
  bookingAttempt: BookingAttemptState;
}

const BookingPage = ({ bookingAttempt }: BookingPageProps) => {
  const now = useNow();
  const { data: grounds, isPending, refetch } = useGrounds();
  const {
    ground, date, dates, isGroundUnavailable, isDateUnavailable, select
  } = useSelection(grounds ?? [], now);
  const { result, clearResult } = bookingAttempt;

  if (isPending) return <Loading label={en.groundsLoading} />;
  if (!grounds) {
    return <ErrorMessage message={en.groundsError} onRetry={() => { void refetch(); }} />;
  }

  if (!ground) return <p className="py-4 text-stone-700">{en.groundsEmpty}</p>;

  return (
    <div className="space-y-6">
      {(isGroundUnavailable || isDateUnavailable) && (
        <div role="status" className="rounded-xl border border-amber-600 bg-amber-50 p-4">
          {isGroundUnavailable && <p>{en.groundUnavailable(ground.name)}</p>}
          {isDateUnavailable && <p>{en.dateUnavailable(formatDate(date, en.locale))}</p>}
        </div>
      )}
      <Card>
        <div className="space-y-6">
          <ChoiceGroup
            label={en.groundLabel}
            choices={grounds.map(({ id, name }) => ({ value: id, label: name }))}
            value={ground.id}
            onChange={(groundId) => select(groundId, date)}
            columns="grid-cols-3"
          />
          <ChoiceGroup
            label={en.dateLabel}
            choices={dates.map((day) => ({ value: day, label: formatDate(day, en.locale) }))}
            value={date}
            onChange={(day) => select(ground.id, day)}
            columns="grid-cols-2 sm:grid-cols-4 lg:grid-cols-7"
          />
        </div>
      </Card>
      {/* The key starts a fresh section, with no window selected, for each ground and date. */}
      <WindowSection
        key={`${ground.id} ${date}`}
        ground={ground}
        date={date}
        now={now}
        bookingAttempt={bookingAttempt}
      />
      {result && (
        <BookingConfirmation
          result={result}
          groundName={grounds.find(({ id }) => id === result.booking.groundId)?.name ?? ''}
          onClose={clearResult}
        />
      )}
    </div>
  );
};

export default BookingPage;
