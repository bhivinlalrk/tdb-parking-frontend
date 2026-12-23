import * as yup from 'yup';
import { MAX_NAME_LENGTH, MAX_SPACES_PER_BOOKING, VEHICLE_TYPES } from '@/api/constants';
import type { Vehicle } from '@/api/types';
import type { Text } from '@/i18n/en';
import { isOtp } from '@/lib/otp';
import { normalisePhone } from '@/lib/phone';
import { normaliseVehicleNumber } from '@/lib/vehicle';

type ValidationCode = keyof Text['validation'];

const checkVehicles = (vehicles: Vehicle[]) => {
  const normalised = vehicles.map(({ number }) => normaliseVehicleNumber(number));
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
  vehicles: yup.array(yup.object({
    number: yup.string().defined(),
    type: yup.string().oneOf(VEHICLE_TYPES).defined()
  })).defined()
    // The form keeps values for spaces that are no longer chosen. Leave those out.
    .when('spaces', ([spaces]: number[], schema) =>
      schema.transform((vehicles: Vehicle[]) => vehicles.slice(0, spaces)))
    .test('vehicles', (vehicles, context) => {
      const errors = checkVehicles(vehicles).flatMap((code, index) =>
        code ? [context.createError({ path: `${context.path}[${index}].number`, message: code })] : []);
      return errors.length === 0 || new yup.ValidationError(errors);
    })
});

/** The My bookings form asks only for the phone number. */
export const phoneSchema = bookingSchema.pick(['phone']);

export const otpSchema = yup.object({
  code: yup.string().trim().defined()
    .test('code', 'otpInvalid' satisfies ValidationCode, isOtp)
});

export type BookingValues = yup.InferType<typeof bookingSchema>;

/** The text to show for an error message from the schema. */
export const errorText = (text: Text, message: string | undefined): string | undefined =>
  Object.entries(text.validation).find(([code]) => code === message)?.[1];
