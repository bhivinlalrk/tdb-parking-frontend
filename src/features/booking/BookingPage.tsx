import { useState } from 'react';
import { DAYS_AHEAD } from '@/api/constants';
import type { Booking } from '@/api/types';
import BookingConfirmation from '@/features/booking/components/BookingConfirmation';
import WindowSection from '@/features/booking/components/WindowSection';
import { useGrounds } from '@/features/booking/queries';
import ChoiceGroup from '@/features/shared/ChoiceGroup';
import ErrorMessage from '@/features/shared/ErrorMessage';
import Loading from '@/features/shared/Loading';
import { en } from '@/i18n/en';
import { formatDate } from '@/lib/format';
import { addDays, todayInIst } from '@/lib/ist';
import { useNow } from '@/lib/useNow';

const BookingPage = () => {
  const now = useNow();
  const { data: grounds, isPending, refetch } = useGrounds();
  const [chosenGroundId, setChosenGroundId] = useState<string>();
  const [chosenDate, setChosenDate] = useState<string>();
  // Kept here, so the confirmation stays when the ground or date changes.
  const [lastBooking, setLastBooking] = useState<Booking>();

  if (isPending) return <Loading label={en.groundsLoading} />;
  if (!grounds) {
    return <ErrorMessage message={en.groundsError} onRetry={() => { void refetch(); }} />;
  }

  const ground = grounds.find(({ id }) => id === chosenGroundId) ?? grounds[0];
  if (!ground) return <p className="py-4 text-stone-700">{en.groundsEmpty}</p>;

  const today = todayInIst(now);
  const dates = Array.from({ length: DAYS_AHEAD }, (_, index) => addDays(today, index));
  // A chosen date drops out of the list at midnight, and the page falls back to today.
  const date = dates.find((day) => day === chosenDate) ?? today;

  return (
    <div className="space-y-6">
      <ChoiceGroup
        label={en.groundLabel}
        choices={grounds.map(({ id, name }) => ({ value: id, label: name }))}
        value={ground.id}
        onChange={setChosenGroundId}
      />
      <ChoiceGroup
        label={en.dateLabel}
        choices={dates.map((day) => ({ value: day, label: formatDate(day, en.locale) }))}
        value={date}
        onChange={setChosenDate}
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
