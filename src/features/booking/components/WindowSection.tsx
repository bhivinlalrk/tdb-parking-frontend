import { useState } from 'react';
import type { Ground } from '@/api/types';
import AttemptStatus from '@/features/booking/components/AttemptStatus';
import BookingForm from '@/features/booking/components/BookingForm';
import ShareButton from '@/features/booking/components/ShareButton';
import WindowItem from '@/features/booking/components/WindowItem';
import { useWindows } from '@/features/booking/queries';
import type { BookingAttemptState } from '@/features/booking/useBookingAttempt';
import { useGroundName } from '@/features/booking/useGroundName';
import { selectionLink } from '@/features/booking/useSelection';
import ErrorMessage from '@/features/shared/ErrorMessage';
import Loading from '@/features/shared/Loading';
import { useText } from '@/i18n/language';
import { formatDate } from '@/lib/format';

interface WindowSectionProps {
  ground: Ground;
  date: string;
  now: number;
  bookingAttempt: BookingAttemptState;
}

/** One ground's windows on one date, and the form to book the selected one. */
const WindowSection = ({ ground, date, now, bookingAttempt }: WindowSectionProps) => {
  const text = useText();
  const groundName = useGroundName();
  const { data: windows, isPending, isFetching, isError, refetch } = useWindows(ground.id, date);
  const [selectedId, setSelectedId] = useState<string>();
  const { result, attempt, clearResult } = bookingAttempt;
  // The form closes once its booking is made. A booking from an earlier attempt closes it too,
  // so that tapping again can't make a second one by accident.
  const isDone = result !== undefined
    && (result.isFromEarlierAttempt || result.booking.windowId === selectedId);
  const selectedWindow = isDone ? undefined : windows?.find(({ id }) => id === selectedId);

  const heading = text.windowsHeading(groundName(ground.id), formatDate(date, text.locale));

  const handleSelect = (windowId: string) => {
    setSelectedId(windowId);
    if (result) clearResult();
  };

  return (
    <section aria-labelledby="windows-heading" className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <div className="min-w-0 flex-1">
          <h2 id="windows-heading" className="text-2xl font-bold text-stone-900">
            {heading}
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            {windows && isFetching ? text.windowsUpdating : text.timesNote}
          </p>
        </div>
        <ShareButton
          link={selectionLink(ground.id, date)}
          description={`${text.appTitle}: ${heading}`}
        />
      </div>
      {isPending && <Loading label={text.windowsLoading} />}
      {/* A failed refresh keeps the last list, but says that it may be out of date. */}
      {isError && (
        <ErrorMessage
          message={windows ? text.windowsOutdated : text.windowsError}
          onRetry={() => { void refetch(); }}
        />
      )}
      {windows?.length === 0 && <p className="rounded-xl border border-dashed border-stone-300 bg-white px-4 py-8 text-center text-stone-700">{text.windowsEmpty}</p>}
      {windows && windows.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
