import { istTimestamp } from '@/lib/ist';

const TIME_ZONE = 'Asia/Kolkata';

/** Formats a YYYY-MM-DD date, for example "Wed, 23 Dec". */
export const formatDate = (date: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, {
    timeZone: TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short'
  }).format(new Date(istTimestamp(date, '00:00')));

/** Formats a timestamp as a time in India, for example "8:00 am". */
export const formatTime = (timestamp: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, {
    timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit'
  }).format(new Date(timestamp));
