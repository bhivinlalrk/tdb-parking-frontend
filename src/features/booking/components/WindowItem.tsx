import type { ParkingWindow } from '@/api/types';
import { en } from '@/i18n/en';
import { formatTime } from '@/lib/format';
import { hasStarted } from '@/lib/ist';

interface WindowItemProps {
  window: ParkingWindow;
  now: number;
}

const statusText = ({ startsAt, remaining, capacity }: ParkingWindow, now: number): string => {
  if (hasStarted(startsAt, now)) return en.windowStarted;
  if (remaining === 0) return en.windowFull;
  return en.spacesLeft(remaining, capacity);
};

const WindowItem = ({ window, now }: WindowItemProps) => {
  const isOpen = !hasStarted(window.startsAt, now) && window.remaining > 0;

  return (
    <li
      className={`flex min-h-14 items-center justify-between gap-4 rounded-md border px-4 py-3 ${
        isOpen ? 'border-stone-300 bg-white' : 'border-stone-200 bg-stone-100 text-stone-600'
      }`}
    >
      <time dateTime={window.startsAt} className="text-lg font-semibold">
        {formatTime(window.startsAt, en.locale)}
      </time>
      <span>{statusText(window, now)}</span>
    </li>
  );
};

export default WindowItem;
