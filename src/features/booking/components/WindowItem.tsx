import type { ParkingWindow } from '@/api/types';
import { getWindowStatus } from '@/features/booking/windowStatus';
import Button from '@/features/shared/Button';
import { en } from '@/i18n/en';
import { formatTime } from '@/lib/format';

interface WindowItemProps {
  window: ParkingWindow;
  now: number;
  isSelected: boolean;
  onSelect: (windowId: string) => void;
}

const WindowItem = ({ window, now, isSelected, onSelect }: WindowItemProps) => {
  const status = getWindowStatus(window, now);
  const isOpen = status === 'open';
  const statusText = {
    open: en.spacesLeft(window.remaining, window.capacity),
    full: en.windowFull,
    started: en.windowStarted
  }[status];
  const time = formatTime(window.startsAt, en.locale);

  const takenPercent = 100 - (window.remaining / window.capacity) * 100;

  return (
    <li
      className={`rounded-xl border p-4 ${
        isOpen ? 'bg-white shadow-sm' : 'bg-stone-100 text-stone-600'
      } ${isSelected ? 'border-orange-800 ring-1 ring-orange-800' : 'border-stone-200'}`}
    >
      <div className="flex min-h-14 items-center justify-between gap-4">
        <div>
          <time dateTime={window.startsAt} className="block text-xl font-bold">{time}</time>
          <span className="text-sm">{statusText}</span>
        </div>
        {isOpen && (
          <Button
            variant={isSelected ? 'solid' : 'outline'}
            aria-label={en.selectWindowAt(time)}
            aria-pressed={isSelected}
            onClick={() => onSelect(window.id)}
          >
            {en.selectWindow}
          </Button>
        )}
      </div>
      {/* Repeats the text above as a picture, so screen readers skip it. */}
      {isOpen && (
        <div aria-hidden="true" className="mt-3 h-2 overflow-hidden rounded-full bg-stone-200">
          <div
            className={`h-full rounded-full ${takenPercent >= 75 ? 'bg-amber-600' : 'bg-green-700'}`}
            style={{ width: `${takenPercent}%` }}
          />
        </div>
      )}
    </li>
  );
};

export default WindowItem;
