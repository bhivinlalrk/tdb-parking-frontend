import type { Booking } from '@/api/types';

export type ApiErrorCode =
  | 'NETWORK'
  | 'INVALID_INPUT'
  | 'NOT_FOUND'
  | 'WINDOW_FULL'
  | 'WINDOW_STARTED'
  | 'VEHICLE_ALREADY_BOOKED'
  | 'IDEMPOTENCY_CONFLICT'
  | 'PHONE_NOT_VERIFIED';

/** Carries a code, not a sentence, so the interface can show it in any language. */
export class ApiError extends Error {
  constructor(
    public readonly code: ApiErrorCode,
    /** The booking already made, for IDEMPOTENCY_CONFLICT. */
    public readonly booking?: Booking
  ) {
    super(code);
    this.name = 'ApiError';
  }
}
