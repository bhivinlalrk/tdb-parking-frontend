import { DAYS_AHEAD } from '@/api/constants';
import type { Ground, ParkingWindow } from '@/api/types';
import { addDays, istTimestamp, todayInIst } from '@/lib/ist';

const CAPACITY = 40;
// The 00:00 window means that today always has at least one that has started.
const START_TIMES = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];
// As many values as start times, so every ground has exactly one full window a day.
const REMAINING = [40, 10, 0, 25, 3, 18];

export const seedGrounds = (): Ground[] => [
  { id: 'nilakkal', name: 'Nilakkal' },
  { id: 'pampa', name: 'Pampa' },
  { id: 'erumeli', name: 'Erumeli' }
];

/** Windows at every ground for today and the following days, in India's time zone. */
export const seedWindows = (grounds: Ground[], now: number): ParkingWindow[] => {
  const today = todayInIst(now);
  return grounds.flatMap((ground, groundIndex) =>
    Array.from({ length: DAYS_AHEAD }, (_, dayIndex) => addDays(today, dayIndex)).flatMap(
      (date, dayIndex) =>
        START_TIMES.map((time, timeIndex) => ({
          id: `${ground.id}_${date}_${time}`,
          groundId: ground.id,
          startsAt: istTimestamp(date, time),
          capacity: CAPACITY,
          // Shifted by ground and day so that they don't all look the same.
          remaining: REMAINING[(timeIndex + groundIndex + dayIndex) % REMAINING.length] ?? CAPACITY
        }))
    )
  );
};
