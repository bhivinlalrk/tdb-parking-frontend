import { useState } from 'react';
import type { Ground } from '@/api/types';
import AttemptStatus from '@/features/booking/components/AttemptStatus';
import BookingForm from '@/features/booking/components/BookingForm';
import WindowItem from '@/features/booking/components/WindowItem';
import { useWindows } from '@/features/booking/queries';
import type { BookingAttemptState } from '@/features/booking/useBookingAttempt';
import ErrorMessage from '@/features/shared/ErrorMessage';
import Loading from '@/features/shared/Loading';
import { en } from '@/i18n/en';
import { formatDate } from '@/lib/format';

interface WindowSectionProps {
  ground: Ground;
  date: string;
  now: number;
  bookingAttempt: BookingAttemptState;
}

/** One ground's windows on one date, and the form to book the selected one. */
const WindowSection = ({ ground, date, now, bookingAttempt }: WindowSectionProps) => {
  const { data: windows, isPending, isFetching, isError, refetch } = useWindows(ground.id, date);
  const [selectedId, setSelectedId] = useState<string>();
  const { result, attempt, clearResult } = bookingAttempt;
  // The form closes once its booking is made. A booking from an earlier attempt closes it too,
  // so that tapping again can't make a second one by accident.
  const isDone = result !== undefined
    && (result.isFromEarlierAttempt || result.booking.windowId === selectedId);
  const selectedWindow = isDone ? undefined : windows?.find(({ id }) => id === selectedId);

  const handleSelect = (windowId: string) => {
    setSelectedId(windowId);
    if (result) clearResult();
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
              isSelected={window.id === selectedWindow?.id}
              onSelect={handleSelect}
            />
          ))}
        </ul>
      )}
      {selectedWindow && (
        <BookingForm
          ground={ground}
          window={selectedWindow}
          now={now}
          bookingAttempt={bookingAttempt}
        />
      )}
      {attempt?.window.id !== selectedWindow?.id && !result && (
        <AttemptStatus bookingAttempt={bookingAttempt} />
      )}
    </section>
  );
};

export default WindowSection;
