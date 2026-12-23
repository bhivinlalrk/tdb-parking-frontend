import { useState } from 'react';
import { DAYS_AHEAD } from '@/api/constants';
import WindowList from '@/features/booking/components/WindowList';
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
      <section aria-labelledby="windows-heading">
        <h2 id="windows-heading" className="text-xl font-semibold">
          {en.windowsHeading(ground.name, formatDate(date, en.locale))}
        </h2>
        <p className="mb-3 text-sm text-stone-600">{en.timesNote}</p>
        <WindowList groundId={ground.id} date={date} now={now} />
      </section>
    </div>
  );
};

export default BookingPage;
