import type { ParkingWindow } from '@/api/types';
import { hasStarted } from '@/lib/ist';

export type WindowStatus = 'open' | 'full' | 'started';

/** The one place that decides whether a window can be booked. Only an open one can. */
export const getWindowStatus = (window: ParkingWindow, now: number): WindowStatus => {
  if (hasStarted(window.startsAt, now)) return 'started';
  return window.remaining === 0 ? 'full' : 'open';
};
