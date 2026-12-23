export type ApiErrorCode =
  | 'NETWORK'
  | 'INVALID_INPUT'
  | 'NOT_FOUND'
  | 'WINDOW_FULL'
  | 'WINDOW_STARTED'
  | 'VEHICLE_ALREADY_BOOKED';

/** Carries a code, not a sentence, so the interface can show it in any language. */
export class ApiError extends Error {
  constructor(public readonly code: ApiErrorCode) {
    super(code);
    this.name = 'ApiError';
  }
}
