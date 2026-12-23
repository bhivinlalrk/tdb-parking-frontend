/**
 * A random id that can't be guessed or repeated. crypto.randomUUID would be shorter, but it
 * is missing on plain http pages, such as a phone opening the development server.
 */
export const createId = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0')).join('');
