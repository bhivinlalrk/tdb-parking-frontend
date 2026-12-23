import * as yup from 'yup';
import { MAX_NAME_LENGTH, MAX_SPACES_PER_BOOKING } from '@/api/constants';
import { en } from '@/i18n/en';
import { normalisePhone } from '@/lib/phone';
import { normaliseVehicleNumber } from '@/lib/vehicle';

type ValidationCode = keyof typeof en.validation;

const checkVehicles = (vehicles: string[]) => {
  const normalised = vehicles.map(normaliseVehicleNumber);
  return normalised.map((vehicle, index): ValidationCode | undefined => {
    if (vehicle === null) return 'vehicleInvalid';
    return normalised.indexOf(vehicle) < index ? 'vehicleRepeated' : undefined;
  });
};

/**
 * The same rules as the server, checked first so that the pilgrim gets an answer at once.
 * Messages are codes, so that they can be shown in any language.
 */
export const bookingSchema = yup.object({
  name: yup.string().trim()
    .required('nameRequired' satisfies ValidationCode)
    .max(MAX_NAME_LENGTH, 'nameTooLong' satisfies ValidationCode),
  phone: yup.string().defined()
    .test('phone', 'phoneInvalid' satisfies ValidationCode, (phone) => normalisePhone(phone) !== null),
  spaces: yup.number().integer().min(1).max(MAX_SPACES_PER_BOOKING).required(),
  vehicles: yup.array(yup.string().defined()).defined()
    // The form keeps values for spaces that are no longer chosen. Leave those out.
    .when('spaces', ([spaces]: number[], schema) =>
      schema.transform((vehicles: string[]) => vehicles.slice(0, spaces)))
    .test('vehicles', (vehicles, context) => {
      const errors = checkVehicles(vehicles).flatMap((code, index) =>
        code ? [context.createError({ path: `${context.path}[${index}]`, message: code })] : []);
      return errors.length === 0 || new yup.ValidationError(errors);
    })
});

/** The My bookings form asks only for the phone number. */
export const phoneSchema = bookingSchema.pick(['phone']);

export type BookingValues = yup.InferType<typeof bookingSchema>;

const isValidationCode = (message: string): message is ValidationCode => message in en.validation;

/** The text to show for an error message from the schema. */
export const errorText = (message: string | undefined): string | undefined =>
  message !== undefined && isValidationCode(message) ? en.validation[message] : undefined;
