import type { ParkingWindow } from '@/api/types';
import Button from '@/features/shared/Button';
import { en } from '@/i18n/en';
import { formatTime } from '@/lib/format';
import { hasStarted } from '@/lib/ist';

interface WindowItemProps {
  window: ParkingWindow;
  now: number;
  isSelected: boolean;
  onSelect: (windowId: string) => void;
}

const statusText = ({ startsAt, remaining, capacity }: ParkingWindow, now: number): string => {
  if (hasStarted(startsAt, now)) return en.windowStarted;
  if (remaining === 0) return en.windowFull;
  return en.spacesLeft(remaining, capacity);
};

const WindowItem = ({ window, now, isSelected, onSelect }: WindowItemProps) => {
  const isOpen = !hasStarted(window.startsAt, now) && window.remaining > 0;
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
        <span>{statusText(window, now)}</span>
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
