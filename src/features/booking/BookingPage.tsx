import BookingConfirmation from '@/features/booking/components/BookingConfirmation';
import WindowSection from '@/features/booking/components/WindowSection';
import { useGrounds } from '@/features/booking/queries';
import type { BookingAttemptState } from '@/features/booking/useBookingAttempt';
import { useSelection } from '@/features/booking/useSelection';
import Card from '@/features/shared/Card';
import ChoiceGroup from '@/features/shared/ChoiceGroup';
import ErrorMessage from '@/features/shared/ErrorMessage';
import Loading from '@/features/shared/Loading';
import { useText } from '@/i18n/language';
import { formatDate } from '@/lib/format';
import { useNow } from '@/lib/useNow';

interface BookingPageProps {
  bookingAttempt: BookingAttemptState;
}

const BookingPage = ({ bookingAttempt }: BookingPageProps) => {
  const text = useText();
  const now = useNow();
  const { data: grounds, isPending, refetch } = useGrounds();
  const {
    ground, date, dates, isGroundUnavailable, isDateUnavailable, select
  } = useSelection(grounds ?? [], now);
  const { result, clearResult } = bookingAttempt;

  if (isPending) return <Loading label={text.groundsLoading} />;
  if (!grounds) {
    return <ErrorMessage message={text.groundsError} onRetry={() => { void refetch(); }} />;
  }

  if (!ground) return <p className="py-4 text-stone-700">{text.groundsEmpty}</p>;

  return (
    <div className="space-y-6">
      {(isGroundUnavailable || isDateUnavailable) && (
        <div role="status" className="rounded-xl border border-amber-600 bg-amber-50 p-4">
          {isGroundUnavailable && <p>{text.groundUnavailable(text.groundNames[ground.id] ?? ground.name)}</p>}
          {isDateUnavailable && <p>{text.dateUnavailable(formatDate(date, text.locale))}</p>}
        </div>
      )}
      <Card>
        <div className="space-y-6">
          <ChoiceGroup
            label={text.groundLabel}
            choices={grounds.map(({ id, name }) => ({
              value: id, label: text.groundNames[id] ?? name
            }))}
            value={ground.id}
            onChange={(groundId) => select(groundId, date)}
            columns="grid-cols-3"
          />
          <ChoiceGroup
            label={text.dateLabel}
            choices={dates.map((day) => ({ value: day, label: formatDate(day, text.locale) }))}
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
          groundName={
            text.groundNames[result.booking.groundId]
              ?? grounds.find(({ id }) => id === result.booking.groundId)?.name
              ?? ''
          }
          onClose={clearResult}
        />
      )}
    </div>
  );
};

export default BookingPage;
