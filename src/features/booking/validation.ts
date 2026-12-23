import { MAX_NAME_LENGTH } from '@/api/constants';
import type { en } from '@/i18n/en';
import { normalisePhone } from '@/lib/phone';
import { normaliseVehicleNumber } from '@/lib/vehicle';

export type ValidationCode = keyof typeof en.validation;

export interface BookingValues {
  name: string;
  phone: string;
  /** One per space. */
  vehicleNumbers: string[];
}

export interface BookingErrors {
  name?: ValidationCode;
  phone?: ValidationCode;
  spaces?: ValidationCode;
  /** In the same order as the vehicle numbers. */
  vehicles: (ValidationCode | undefined)[];
}

const checkName = (name: string): ValidationCode | undefined => {
  if (name.trim() === '') return 'nameRequired';
  return name.trim().length > MAX_NAME_LENGTH ? 'nameTooLong' : undefined;
};

const checkVehicles = (vehicleNumbers: string[]) => {
  const normalised = vehicleNumbers.map(normaliseVehicleNumber);
  return normalised.map((vehicle, index): ValidationCode | undefined => {
    if (vehicle === null) return 'vehicleInvalid';
    return normalised.indexOf(vehicle) < index ? 'vehicleRepeated' : undefined;
  });
};

/** The same rules as the server, checked first so that the pilgrim gets an answer at once. */
export const validateBooking = (values: BookingValues, maxSpaces: number): BookingErrors => ({
  name: checkName(values.name),
  phone: normalisePhone(values.phone) === null ? 'phoneInvalid' : undefined,
  spaces: values.vehicleNumbers.length > maxSpaces ? 'tooManySpaces' : undefined,
  vehicles: checkVehicles(values.vehicleNumbers)
});

export const hasErrors = ({ name, phone, spaces, vehicles }: BookingErrors): boolean =>
  [name, phone, spaces, ...vehicles].some((error) => error !== undefined);
