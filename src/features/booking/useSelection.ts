import { useEffect } from 'react';
import { DAYS_AHEAD } from '@/api/constants';
import type { Ground } from '@/api/types';
import { addDays, todayInIst } from '@/lib/ist';
import { useSearchParams } from '@/lib/useSearchParams';

const GROUND_PARAM = 'ground';
const DATE_PARAM = 'date';

/** A link to a ground and date, without anything else that is in the current address. */
export const selectionLink = (groundId: string, date: string): string => {
  const url = new URL(window.location.pathname, window.location.origin);
  url.searchParams.set(GROUND_PARAM, groundId);
  url.searchParams.set(DATE_PARAM, date);
  return url.href;
};

/**
 * The ground and date in the URL, checked against what can actually be chosen. A link can
 * be old or mistyped, so a value that isn't available falls back to a default.
 */
export const useSelection = (grounds: Ground[], now: number) => {
  const { params, setParams } = useSearchParams();
  const groundParam = params.get(GROUND_PARAM);
  const dateParam = params.get(DATE_PARAM);

  const today = todayInIst(now);
  const dates = Array.from({ length: DAYS_AHEAD }, (_, index) => addDays(today, index));

  const linkedGround = grounds.find(({ id }) => id === groundParam);
  const linkedDate = dates.find((day) => day === dateParam);
  const ground = linkedGround ?? grounds[0];
  const date = linkedDate ?? today;
  const groundId = ground?.id;

  // Fill in what the URL leaves out, so that the address can be shared before anything is
  // chosen. This replaces the history entry, because the pilgrim didn't navigate.
  useEffect(() => {
    if (groundId === undefined) return;
    if (groundParam === null) setParams({ [GROUND_PARAM]: groundId }, 'replace');
    if (dateParam === null) setParams({ [DATE_PARAM]: date }, 'replace');
  }, [groundParam, dateParam, groundId, date, setParams]);

  // Both are written each time, so choosing one also repairs a bad value in the other.
  const select = (nextGroundId: string, nextDate: string) =>
    setParams({ [GROUND_PARAM]: nextGroundId, [DATE_PARAM]: nextDate }, 'push');

  return {
    ground,
    date,
    dates,
    isGroundUnavailable: groundParam !== null && !linkedGround,
    isDateUnavailable: dateParam !== null && !linkedDate,
    select
  };
};
