import type { Text } from '@/i18n/en';

export const ml: Text = {
  locale: 'ml-IN',
  appTitle: 'തീർത്ഥാടക പാർക്കിംഗ്',
  appSubtitle: 'ബേസ് ക്യാമ്പുകളിൽ വാഹന പാർക്കിംഗ് ബുക്ക് ചെയ്യാം',
  languageLabel: 'ഭാഷ',
  retry: 'വീണ്ടും ശ്രമിക്കുക',

  groundLabel: 'പാർക്കിംഗ് ഗ്രൗണ്ട്',
  groundNames: { nilakkal: 'നിലയ്ക്കൽ', pampa: 'പമ്പ', erumeli: 'എരുമേലി' },
  groundsLoading: 'പാർക്കിംഗ് ഗ്രൗണ്ടുകൾ ലോഡ് ചെയ്യുന്നു…',
  groundsError: 'പാർക്കിംഗ് ഗ്രൗണ്ടുകൾ ലോഡ് ചെയ്യാനായില്ല.',
  groundsEmpty: 'ഇപ്പോൾ പാർക്കിംഗ് ഗ്രൗണ്ടുകളൊന്നും തുറന്നിട്ടില്ല.',
  dateLabel: 'തീയതി',
  groundUnavailable: (shown) =>
    `ഈ ലിങ്കിലെ പാർക്കിംഗ് ഗ്രൗണ്ട് ലഭ്യമല്ല. പകരം ${shown} കാണിക്കുന്നു.`,
  dateUnavailable: (shown) =>
    `ഈ ലിങ്കിലെ തീയതി ലഭ്യമല്ല. പകരം ഇന്നത്തെ തീയതി (${shown}) കാണിക്കുന്നു.`,

  share: 'പങ്കിടുക',
  shareLink: 'ലിങ്ക് പങ്കിടുക',
  linkCopied: 'ലിങ്ക് പകർത്തി',
  copyByHand: 'ഈ ലിങ്ക് പകർത്തുക',

  windowsHeading: (ground, date) => `${ground}, ${date}`,
  timesNote: 'എല്ലാ സമയവും ഇന്ത്യൻ സമയമാണ് (IST).',
  windowsLoading: 'പാർക്കിംഗ് സമയങ്ങൾ ലോഡ് ചെയ്യുന്നു…',
  windowsError: 'പാർക്കിംഗ് സമയങ്ങൾ ലോഡ് ചെയ്യാനായില്ല.',
  windowsOutdated:
    'പാർക്കിംഗ് സമയങ്ങൾ പുതുക്കാനായില്ല. കാണിക്കുന്ന ഒഴിവുകൾ പഴയതാകാം.',
  windowsEmpty: 'ഈ തീയതിയിൽ പാർക്കിംഗ് ഇല്ല. മറ്റൊരു തീയതി തിരഞ്ഞെടുക്കുക.',
  spacesLeft: (remaining, capacity) => `${capacity}-ൽ ${remaining} ഒഴിവ്`,
  windowFull: 'ഒഴിവില്ല',
  windowStarted: 'സമയം തുടങ്ങിക്കഴിഞ്ഞു',
  windowsUpdating: 'ഒഴിവുകൾ പുതുക്കുന്നു…',
  selectWindow: 'തിരഞ്ഞെടുക്കുക',
  selectWindowAt: (time) => `തിരഞ്ഞെടുക്കുക, ${time}`,

  formHeading: (time) => `${time} – പാർക്കിംഗ് ബുക്ക് ചെയ്യുക`,
  nameLabel: 'പേര്',
  phoneLabel: 'മൊബൈൽ നമ്പർ',
  phoneHint: '10 അക്കം, ഉദാഹരണം: 98765 43210',
  spacesLabel: 'സ്ഥലങ്ങളുടെ എണ്ണം',
  spacesHint: (max) => `ഈ സമയത്ത് ഒരു ബുക്കിംഗിൽ പരമാവധി ${max}. ഓരോ സ്ഥലത്തിനും ഒരു വാഹനം`,
  vehicleTypeLabel: (position) => `വാഹനം ${position} – തരം`,
  vehicleTypes: { bike: 'ബൈക്ക്', car: 'കാർ', bus: 'ബസ്' },
  vehicleLabel: (position) => `വാഹനം ${position} – രജിസ്ട്രേഷൻ നമ്പർ`,
  vehicleHint: 'ഉദാഹരണം: KL 01 AB 1234',
  submit: 'ബുക്ക് ചെയ്യുക',
  submitting: 'ബുക്ക് ചെയ്യുന്നു…',
  selectedWindowFull:
    'ഈ സമയത്ത് ഇനി ഒഴിവില്ല. മറ്റൊരു സമയം തിരഞ്ഞെടുക്കുക. നിങ്ങൾ നൽകിയ വിവരങ്ങൾ ഇവിടെത്തന്നെയുണ്ട്.',
  selectedWindowStarted:
    'ഈ സമയം തുടങ്ങിക്കഴിഞ്ഞു. മറ്റൊരു സമയം തിരഞ്ഞെടുക്കുക. നിങ്ങൾ നൽകിയ വിവരങ്ങൾ ഇവിടെത്തന്നെയുണ്ട്.',

  otpHeading: 'മൊബൈൽ നമ്പർ സ്ഥിരീകരിക്കുക',
  otpIntro: (phone) => `${phone} എന്ന നമ്പറിനുള്ള 6 അക്ക കോഡ് നൽകുക.`,
  otpLabel: 'സ്ഥിരീകരണ കോഡ്',
  otpHint: 'ഡെമോ: SMS അയയ്ക്കുന്നില്ല. ഏത് 6 അക്കവും നൽകാം.',
  otpVerify: 'സ്ഥിരീകരിച്ച് ബുക്ക് ചെയ്യുക',
  otpVerifying: 'സ്ഥിരീകരിക്കുന്നു…',
  otpCancel: 'തിരികെ പോകുക',

  validation: {
    nameRequired: 'നിങ്ങളുടെ പേര് നൽകുക.',
    nameTooLong: 'പേര് ചുരുക്കി നൽകുക.',
    phoneInvalid: '10 അക്കമുള്ള ഇന്ത്യൻ മൊബൈൽ നമ്പർ നൽകുക.',
    tooManySpaces: 'അത്രയും ഒഴിവില്ല. എണ്ണം കുറയ്ക്കുക.',
    otpInvalid: 'കോഡിലെ 6 അക്കങ്ങൾ നൽകുക.',
    vehicleInvalid: 'രജിസ്ട്രേഷൻ നമ്പർ നൽകുക, ഉദാഹരണം: KL 01 AB 1234.',
    vehicleRepeated: 'ഈ വാഹനം ഈ ബുക്കിംഗിൽ ഇതിനകം ചേർത്തിട്ടുണ്ട്.'
  },

  bookingErrors: {
    NETWORK:
      'നിങ്ങളുടെ ബുക്കിംഗ് സ്ഥിരീകരിക്കാനായില്ല. വീണ്ടും ശ്രമിക്കുക, രണ്ടുതവണ ബുക്ക് ആകില്ല.',
    INVALID_INPUT: 'ചില വിവരങ്ങൾ സ്വീകരിച്ചില്ല. അവ പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.',
    NOT_FOUND: 'ഈ സമയം ഇപ്പോൾ ലഭ്യമല്ല. മറ്റൊന്ന് തിരഞ്ഞെടുക്കുക.',
    WINDOW_FULL: 'ഈ സമയത്ത് ആവശ്യത്തിന് ഒഴിവില്ല.',
    WINDOW_STARTED: 'ഈ സമയം തുടങ്ങിക്കഴിഞ്ഞു. മറ്റൊന്ന് തിരഞ്ഞെടുക്കുക.',
    VEHICLE_ALREADY_BOOKED: 'ഇതിലൊരു വാഹനം ഈ സമയത്തേക്ക് ഇതിനകം ബുക്ക് ചെയ്തിട്ടുണ്ട്.',
    IDEMPOTENCY_CONFLICT: 'നിങ്ങളുടെ മുൻ ശ്രമത്തിൽ ഒരു ബുക്കിംഗ് ഉണ്ടായിട്ടുണ്ട്.',
    PHONE_NOT_VERIFIED: 'മൊബൈൽ നമ്പർ സ്ഥിരീകരിക്കണം. കോഡ് ലഭിക്കാൻ "ബുക്ക് ചെയ്യുക" അമർത്തുക.'
  },
  bookingInProgress: (ground, date, time) =>
    `പാർക്കിംഗ് ബുക്ക് ചെയ്യുന്നു: ${ground}, ${date}, ${time}…`,
  bookingFailedFor: (ground, date, time) => `നിങ്ങളുടെ ബുക്കിംഗ്: ${ground}, ${date}, ${time}.`,
  dismiss: 'അടയ്ക്കുക',

  confirmationHeading: 'ബുക്കിംഗ് സ്ഥിരീകരിച്ചു',
  bookingAnnouncement: (id, ground, date, time) =>
    `ബുക്കിംഗ് സ്ഥിരീകരിച്ചു. നമ്പർ ${id}. ${ground}, ${date}, ${time}.`,
  earlierBookingNote:
    'നിങ്ങളുടെ മുൻ ശ്രമം വിജയിച്ചിരുന്നു, അതിനാൽ രണ്ടാമതൊരു ബുക്കിംഗ് ചെയ്തിട്ടില്ല. '
    + 'നിങ്ങളുടെ ബുക്കിംഗ് ഇതാണ്.',
  bookingId: 'ബുക്കിംഗ് നമ്പർ',
  startTimeLabel: 'തുടങ്ങുന്ന സമയം',
  vehiclesLabel: 'വാഹനങ്ങൾ',
  bookAnother: 'മറ്റൊന്ന് ബുക്ക് ചെയ്യുക',

  crashHeading: 'എന്തോ കുഴപ്പം സംഭവിച്ചു',
  crashAdvice: 'നിങ്ങൾ ബുക്ക് ചെയ്യുകയായിരുന്നെങ്കിൽ, വീണ്ടും ബുക്ക് ചെയ്യുന്നതിന് മുമ്പ് എന്റെ ബുക്കിംഗുകൾ നോക്കുക.',
  startAgain: 'വീണ്ടും തുടങ്ങുക',

  navLabel: 'പ്രധാന മെനു',
  navBook: 'പാർക്കിംഗ് ബുക്ക് ചെയ്യുക',
  navMyBookings: 'എന്റെ ബുക്കിംഗുകൾ',

  myBookingsHeading: 'എന്റെ ബുക്കിംഗുകൾ',
  myBookingsIntro: 'ബുക്ക് ചെയ്യാൻ ഉപയോഗിച്ച മൊബൈൽ നമ്പർ നൽകുക.',
  findBookings: 'ബുക്കിംഗുകൾ കാണിക്കുക',
  bookingsLoading: 'നിങ്ങളുടെ ബുക്കിംഗുകൾ ലോഡ് ചെയ്യുന്നു…',
  bookingsError: 'നിങ്ങളുടെ ബുക്കിംഗുകൾ ലോഡ് ചെയ്യാനായില്ല.',
  bookingsOutdated: 'നിങ്ങളുടെ ബുക്കിംഗുകൾ പുതുക്കാനായില്ല. ഈ പട്ടിക പഴയതാകാം.',
  bookingsEmpty: 'ഈ നമ്പറിൽ ബുക്കിംഗുകളൊന്നുമില്ല.',
  bookingStatus: { confirmed: 'സ്ഥിരീകരിച്ചു', cancelled: 'റദ്ദാക്കി' },
  cannotCancelStarted: 'സമയം തുടങ്ങിക്കഴിഞ്ഞതിനാൽ ഈ ബുക്കിംഗ് റദ്ദാക്കാനാവില്ല.',

  cancelBooking: 'ബുക്കിംഗ് റദ്ദാക്കുക',
  cancelBookingFor: (id) => `ബുക്കിംഗ് റദ്ദാക്കുക, ${id}`,
  cancelSaving: 'റദ്ദാക്കൽ സേവ് ചെയ്യുന്നു…',
  cancelDialogHeading: 'ഈ ബുക്കിംഗ് റദ്ദാക്കണോ?',
  cancelDialogText: (ground, date, time, vehicles) =>
    `${ground}, ${date}, ${time}. വാഹനങ്ങൾ: ${vehicles}. നിങ്ങളുടെ സ്ഥലങ്ങൾ നഷ്ടമാകും.`,
  cancelConfirm: 'അതെ, റദ്ദാക്കുക',
  cancelKeep: 'ബുക്കിംഗ് നിലനിർത്തുക',
  cancelFailed: 'റദ്ദാക്കൽ സ്ഥിരീകരിക്കാനായില്ല, അതിനാൽ ഈ ബുക്കിംഗ് ഇപ്പോഴും നിലവിലുണ്ടാകാം. '
    + 'വീണ്ടും ശ്രമിക്കുക.',
  cancelRefusedStarted: 'സമയം തുടങ്ങിക്കഴിഞ്ഞതിനാൽ ബുക്കിംഗ് റദ്ദാക്കിയില്ല.'
};
