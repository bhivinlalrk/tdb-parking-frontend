// All interface text lives in src/i18n so it can be translated in one place.
export const en = {
  locale: 'en-IN',
  appTitle: 'Pilgrim Parking',
  appSubtitle: 'Book vehicle parking at the base camps',
  languageLabel: 'Language',
  retry: 'Try again',

  groundLabel: 'Parking ground',
  /** Names from the server, translated where we can. Others are shown as they come. */
  groundNames: {} as Record<string, string>,
  groundsLoading: 'Loading parking grounds…',
  groundsError: 'We couldn’t load the parking grounds.',
  groundsEmpty: 'No parking grounds are open right now.',
  dateLabel: 'Date',
  groundUnavailable: (shown: string) =>
    `The parking ground in this link isn’t available. Showing ${shown} instead.`,
  dateUnavailable: (shown: string) =>
    `The date in this link isn’t available. Showing today, ${shown}, instead.`,

  share: 'Share',
  shareLink: 'Share this link',
  linkCopied: 'Link copied',
  copyByHand: 'Copy this link',

  windowsHeading: (ground: string, date: string) => `${ground}, ${date}`,
  timesNote: 'All times are in Indian Standard Time.',
  windowsLoading: 'Loading parking windows…',
  windowsError: 'We couldn’t load the parking windows.',
  windowsOutdated: 'We couldn’t refresh the parking windows. The spaces shown may be out of date.',
  windowsEmpty: 'There are no parking windows on this date. Please choose another date.',
  spacesLeft: (remaining: number, capacity: number) => `${remaining} of ${capacity} spaces left`,
  windowFull: 'Full',
  windowStarted: 'Already started',
  windowsUpdating: 'Updating spaces…',
  selectWindow: 'Select',
  selectWindowAt: (time: string) => `Select ${time}`,

  formHeading: (time: string) => `Book parking for ${time}`,
  nameLabel: 'Name',
  phoneLabel: 'Mobile number',
  phoneHint: '10 digits, for example 98765 43210',
  spacesLabel: 'Number of spaces',
  spacesHint: (max: number) => `Up to ${max} per booking in this window, one vehicle per space`,
  vehicleTypeLabel: (position: number) => `Vehicle ${position} type`,
  vehicleTypes: { bike: 'Bike', car: 'Car', bus: 'Bus' },
  vehicleLabel: (position: number) => `Vehicle ${position} registration number`,
  vehicleHint: 'For example KL 01 AB 1234',
  submit: 'Book',
  submitting: 'Booking…',
  selectedWindowFull: 'This window is now full. Choose another one. Your details are kept.',
  selectedWindowStarted: 'This window has now started. Choose another one. Your details are kept.',

  otpHeading: 'Verify your mobile number',
  otpIntro: (phone: string) => `Enter the 6-digit code for ${phone}.`,
  otpLabel: 'Verification code',
  otpHint: 'Demo: no SMS is sent. Any 6 digits work.',
  otpVerify: 'Verify and book',
  otpVerifying: 'Verifying…',
  otpCancel: 'Go back',

  validation: {
    nameRequired: 'Enter your name.',
    nameTooLong: 'Enter a shorter name.',
    phoneInvalid: 'Enter a 10-digit Indian mobile number.',
    tooManySpaces: 'There aren’t that many spaces left. Choose fewer.',
    otpInvalid: 'Enter the 6 digits of the code.',
    vehicleInvalid: 'Enter a registration number such as KL 01 AB 1234.',
    vehicleRepeated: 'This vehicle is already in the booking.'
  },

  bookingErrors: {
    NETWORK: 'We couldn’t confirm your booking. Try again, you won’t be booked twice.',
    INVALID_INPUT: 'Some details weren’t accepted. Check them and try again.',
    NOT_FOUND: 'This window is no longer available. Choose another one.',
    WINDOW_FULL: 'There aren’t enough spaces left in this window.',
    WINDOW_STARTED: 'This window has already started. Choose another one.',
    VEHICLE_ALREADY_BOOKED: 'One of these vehicles is already booked in this window.',
    IDEMPOTENCY_CONFLICT: 'You already have a booking from your earlier attempt.',
    PHONE_NOT_VERIFIED: 'Your mobile number needs to be verified. Press Book to get a code.'
  },
  bookingInProgress: (ground: string, date: string, time: string) =>
    `Booking your parking at ${ground}, ${date}, ${time}…`,
  bookingFailedFor: (ground: string, date: string, time: string) =>
    `Your booking at ${ground}, ${date}, ${time}.`,
  dismiss: 'Dismiss',

  confirmationHeading: 'Booking confirmed',
  bookingAnnouncement: (id: string, ground: string, date: string, time: string) =>
    `Booking confirmed. Number ${id}. ${ground}, ${date}, ${time}.`,
  earlierBookingNote:
    'Your earlier attempt had already gone through, so we didn’t make a second booking. '
    + 'This is the booking you have.',
  bookingId: 'Booking number',
  startTimeLabel: 'Start time',
  vehiclesLabel: 'Vehicles',
  bookAnother: 'Book another',

  crashHeading: 'Something went wrong',
  crashAdvice: 'If you were making a booking, check My bookings before you book again.',
  startAgain: 'Start again',

  navLabel: 'Main',
  navBook: 'Book parking',
  navMyBookings: 'My bookings',

  myBookingsHeading: 'My bookings',
  myBookingsIntro: 'Enter the mobile number you booked with.',
  findBookings: 'Show bookings',
  bookingsLoading: 'Loading your bookings…',
  bookingsError: 'We couldn’t load your bookings.',
  bookingsOutdated: 'We couldn’t refresh your bookings. This list may be out of date.',
  bookingsEmpty: 'There are no bookings for this number.',
  bookingStatus: { confirmed: 'Confirmed', cancelled: 'Cancelled' },
  cannotCancelStarted: 'This booking can’t be cancelled, because its window has already started.',

  cancelBooking: 'Cancel booking',
  cancelBookingFor: (id: string) => `Cancel booking ${id}`,
  cancelSaving: 'Saving the cancellation…',
  cancelDialogHeading: 'Cancel this booking?',
  cancelDialogText: (ground: string, date: string, time: string, vehicles: string) =>
    `${ground}, ${date}, ${time}, for ${vehicles}. Your spaces will be given up.`,
  cancelConfirm: 'Yes, cancel it',
  cancelKeep: 'Keep booking',
  cancelFailed: 'We couldn’t confirm the cancellation, so this booking may still be active. '
    + 'Please try again.',
  cancelRefusedStarted: 'The booking wasn’t cancelled, because its window has already started.'
};

/** Every language has the same entries, so a missing translation is a type error. */
export type Text = typeof en;
