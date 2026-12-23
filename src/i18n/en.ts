// All interface text lives in src/i18n so it can be translated in one place.
export const en = {
  locale: 'en-IN',
  appTitle: 'Pilgrim Parking',
  appSubtitle: 'Book vehicle parking at the base camps',
  retry: 'Try again',

  groundLabel: 'Parking ground',
  groundsLoading: 'Loading parking grounds…',
  groundsError: 'We couldn’t load the parking grounds.',
  groundsEmpty: 'No parking grounds are open right now.',
  dateLabel: 'Date',

  windowsHeading: (ground: string, date: string) => `${ground}, ${date}`,
  timesNote: 'All times are in Indian Standard Time.',
  windowsLoading: 'Loading parking windows…',
  windowsError: 'We couldn’t load the parking windows.',
  windowsOutdated: 'We couldn’t refresh the parking windows. The spaces shown may be out of date.',
  windowsEmpty: 'There are no parking windows on this date. Please choose another date.',
  spacesLeft: (remaining: number, capacity: number) => `${remaining} of ${capacity} spaces left`,
  windowFull: 'Full',
  windowStarted: 'Already started'
};
