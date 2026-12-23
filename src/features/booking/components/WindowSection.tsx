import { useState } from 'react';
import type { Booking, Ground } from '@/api/types';
import BookingForm from '@/features/booking/components/BookingForm';
import WindowItem from '@/features/booking/components/WindowItem';
import { useWindows } from '@/features/booking/queries';
import ErrorMessage from '@/features/shared/ErrorMessage';
import Loading from '@/features/shared/Loading';
import { en } from '@/i18n/en';
import { formatDate } from '@/lib/format';

interface WindowSectionProps {
  ground: Ground;
  date: string;
  now: number;
  onSelect: () => void;
  onBooked: (booking: Booking) => void;
}

/** One ground's windows on one date, and the form to book the selected one. */
const WindowSection = ({ ground, date, now, onSelect, onBooked }: WindowSectionProps) => {
  const { data: windows, isPending, isFetching, isError, refetch } = useWindows(ground.id, date);
  const [selectedId, setSelectedId] = useState<string>();
  const selectedWindow = windows?.find(({ id }) => id === selectedId);

  const handleSelect = (windowId: string) => {
    setSelectedId(windowId);
    onSelect();
  };

  const handleBooked = (booking: Booking) => {
    setSelectedId(undefined);
    onBooked(booking);
  };

  return (
    <section aria-labelledby="windows-heading" className="space-y-3">
      <div>
        <h2 id="windows-heading" className="text-xl font-semibold">
          {en.windowsHeading(ground.name, formatDate(date, en.locale))}
        </h2>
        <p className="text-sm text-stone-600">
          {windows && isFetching ? en.windowsUpdating : en.timesNote}
        </p>
      </div>
      {isPending && <Loading label={en.windowsLoading} />}
      {/* A failed refresh keeps the last list, but says that it may be out of date. */}
      {isError && (
        <ErrorMessage
          message={windows ? en.windowsOutdated : en.windowsError}
          onRetry={() => { void refetch(); }}
        />
      )}
      {windows?.length === 0 && <p className="py-4 text-stone-700">{en.windowsEmpty}</p>}
      {windows && windows.length > 0 && (
        <ul className="space-y-2">
          {windows.map((window) => (
            <WindowItem
              key={window.id}
              window={window}
              now={now}
              isSelected={window.id === selectedId}
              onSelect={handleSelect}
            />
          ))}
        </ul>
      )}
      {selectedWindow && (
        <BookingForm window={selectedWindow} now={now} onBooked={handleBooked} />
      )}
    </section>
  );
};

export default WindowSection;
