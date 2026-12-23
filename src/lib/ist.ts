// India has one time zone and no daylight saving, so a fixed offset is always correct.
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const toDateString = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

/** Today's date in India as YYYY-MM-DD, whatever time zone the device is in. */
export const todayInIst = (now: number): string => toDateString(now + IST_OFFSET_MS);

/** Adds whole days to a YYYY-MM-DD date. */
export const addDays = (date: string, days: number): string =>
  toDateString(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS);

/** An ISO timestamp for a date and an HH:mm time in India. */
export const istTimestamp = (date: string, time: string): string => `${date}T${time}:00+05:30`;

/** A window counts as started from the exact moment of its start time. */
export const hasStarted = (startsAt: string, now: number): boolean => Date.parse(startsAt) <= now;
