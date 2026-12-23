// State series, such as KL01AB1234, and the national BH series, such as 22BH1234AA.
const STATE_SERIES = /^[A-Z]{2}\d{1,2}[A-Z]{0,3}\d{1,4}$/;
const BHARAT_SERIES = /^\d{2}BH\d{4}[A-Z]{1,2}$/;

/**
 * Reduces a registration number to capital letters and digits, so that
 * "kl-01 ab 1234" and "KL01AB1234" match. Returns null if it isn't valid.
 */
export const normaliseVehicleNumber = (input: string): string | null => {
  const compact = input.replace(/[\s.-]/g, '').toUpperCase();
  return STATE_SERIES.test(compact) || BHARAT_SERIES.test(compact) ? compact : null;
};
