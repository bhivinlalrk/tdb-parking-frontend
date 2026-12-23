import { useState } from 'react';
import type { Booking } from '@/api/types';
import BookingConfirmation from '@/features/booking/components/BookingConfirmation';
import WindowSection from '@/features/booking/components/WindowSection';
import { useGrounds } from '@/features/booking/queries';
import { useSelection } from '@/features/booking/useSelection';
import ChoiceGroup from '@/features/shared/ChoiceGroup';
import ErrorMessage from '@/features/shared/ErrorMessage';
import Loading from '@/features/shared/Loading';
import { en } from '@/i18n/en';
import { formatDate } from '@/lib/format';
import { useNow } from '@/lib/useNow';

const BookingPage = () => {
  const now = useNow();
  const { data: grounds, isPending, refetch } = useGrounds();
  const {
    ground, date, dates, isGroundUnavailable, isDateUnavailable, select
  } = useSelection(grounds ?? [], now);
  // Kept here, so the confirmation stays when the ground or date changes.
  const [lastBooking, setLastBooking] = useState<Booking>();

  if (isPending) return <Loading label={en.groundsLoading} />;
  if (!grounds) {
    return <ErrorMessage message={en.groundsError} onRetry={() => { void refetch(); }} />;
  }

  if (!ground) return <p className="py-4 text-stone-700">{en.groundsEmpty}</p>;

  return (
    <div className="space-y-6">
      {(isGroundUnavailable || isDateUnavailable) && (
        <div role="status" className="rounded-md border border-amber-600 bg-amber-50 p-4">
          {isGroundUnavailable && <p>{en.groundUnavailable(ground.name)}</p>}
          {isDateUnavailable && <p>{en.dateUnavailable(formatDate(date, en.locale))}</p>}
        </div>
      )}
      <ChoiceGroup
        label={en.groundLabel}
        choices={grounds.map(({ id, name }) => ({ value: id, label: name }))}
        value={ground.id}
        onChange={(groundId) => select(groundId, date)}
      />
      <ChoiceGroup
        label={en.dateLabel}
        choices={dates.map((day) => ({ value: day, label: formatDate(day, en.locale) }))}
        value={date}
        onChange={(day) => select(ground.id, day)}
      />
      {/* The key starts a fresh section, with no window selected, for each ground and date. */}
      <WindowSection
        key={`${ground.id} ${date}`}
        ground={ground}
        date={date}
        now={now}
        onSelect={() => setLastBooking(undefined)}
        onBooked={setLastBooking}
      />
      {lastBooking && (
        <BookingConfirmation
          booking={lastBooking}
          groundName={grounds.find(({ id }) => id === lastBooking.groundId)?.name ?? ''}
          onClose={() => setLastBooking(undefined)}
        />
      )}
    </div>
  );
};

export default BookingPage;
