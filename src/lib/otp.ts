/** Whether the input looks like a code. Any 6 digits do. */
export const isOtp = (input: string): boolean => /^\d{6}$/.test(input);
