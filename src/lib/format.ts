const TIME_ZONE = 'Asia/Kolkata';

/**
 * Formats a timestamp or a YYYY-MM-DD date as a day in India, for example "Wed, 23 Dec".
 * A plain date is read as midnight UTC, which is 5:30 am on the same day in India.
 */
export const formatDate = (value: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, {
    timeZone: TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short'
  }).format(new Date(value));

/** Formats a timestamp as a time in India, for example "8:00 am". */
export const formatTime = (timestamp: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, {
    timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit'
  }).format(new Date(timestamp));
