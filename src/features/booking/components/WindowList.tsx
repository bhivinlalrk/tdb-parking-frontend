import WindowItem from '@/features/booking/components/WindowItem';
import { useWindows } from '@/features/booking/queries';
import ErrorMessage from '@/features/shared/ErrorMessage';
import Loading from '@/features/shared/Loading';
import { en } from '@/i18n/en';

interface WindowListProps {
  groundId: string;
  date: string;
  now: number;
}

const WindowList = ({ groundId, date, now }: WindowListProps) => {
  const { data: windows, isPending, isError, refetch } = useWindows(groundId, date);

  if (isPending) return <Loading label={en.windowsLoading} />;

  return (
    <div className="space-y-3">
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
          {windows.map((window) => <WindowItem key={window.id} window={window} now={now} />)}
        </ul>
      )}
    </div>
  );
};

export default WindowList;
