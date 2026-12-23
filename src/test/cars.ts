import type { Vehicle } from '@/api/types';

/** Vehicles for tests where the type doesn't matter. */
export const cars = (...numbers: string[]): Vehicle[] =>
  numbers.map((number) => ({ number, type: 'car' }));
