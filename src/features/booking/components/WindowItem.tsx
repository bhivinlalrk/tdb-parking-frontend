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

  return (
    <li
      className={`flex min-h-16 items-center justify-between gap-4 rounded-md border px-4 py-2 ${
        isOpen ? 'border-stone-300 bg-white' : 'border-stone-200 bg-stone-100 text-stone-600'
      }`}
    >
      <div className="sm:flex sm:items-baseline sm:gap-6">
        <time dateTime={window.startsAt} className="block text-lg font-semibold sm:w-24">
          {time}
        </time>
        <span>{statusText}</span>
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
    </li>
  );
};

export default WindowItem;
