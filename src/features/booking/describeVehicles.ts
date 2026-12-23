import type { Vehicle } from '@/api/types';
import type { Text } from '@/i18n/en';

/** For example "KL01AB1234 (Car), KL01AB5678 (Bike)". */
export const describeVehicles = (text: Text, vehicles: Vehicle[]): string =>
  vehicles.map(({ number, type }) => `${number} (${text.vehicleTypes[type]})`).join(', ');
