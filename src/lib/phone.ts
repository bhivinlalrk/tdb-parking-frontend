/**
 * Reduces an Indian mobile number to its 10 digits, so that "+91 98765 43210",
 * "098765 43210" and "9876543210" all match. Returns null if it isn't valid.
 */
export const normalisePhone = (input: string): string | null => {
  const compact = input.replace(/[\s().-]/g, '');
  const match = /^(?:\+?91|0)?([6-9]\d{9})$/.exec(compact);
  return match?.[1] ?? null;
};
