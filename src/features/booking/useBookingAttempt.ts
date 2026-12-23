import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useApi } from '@/api/ApiContext';
import { ApiError, type ApiErrorCode } from '@/api/errors';
import type { Booking, BookingRequest, Ground, ParkingWindow } from '@/api/types';
import { createId } from '@/lib/createId';
import { normalisePhone } from '@/lib/phone';

/** What is being booked, kept with the request so that a late result can name it. */
export interface BookingAttempt {
  ground: Ground;
  window: ParkingWindow;
  details: Omit<BookingRequest, 'windowId' | 'idempotencyKey'>;
}

export interface BookingResult {
  booking: Booking;
  /** The server refused changed details, because an earlier attempt had gone through. */
  isFromEarlierAttempt: boolean;
}

const errorCode = (error: Error): ApiErrorCode =>
  error instanceof ApiError ? error.code : 'NETWORK';

/**
 * Sends bookings so that a double tap or a retry never books twice. It belongs to the app,
 * not the form, so a result isn't lost when the ground, date or page changes while it is sent.
 */
export const useBookingAttempt = () => {
  const api = useApi();
  const queryClient = useQueryClient();
  const [result, setResult] = useState<BookingResult>();
  /** An attempt that may have been saved, because its response never came. */
  const [unconfirmed, setUnconfirmed] = useState<BookingAttempt>();
  /** Kept until the page is refreshed, so that a retry doesn't ask for another code. */
  const [verified, setVerified] = useState<{ phone: string | null; otpToken: string }>();
  // A ref changes at once. A disabled button only does so after the next render, which is
  // too late for a fast second tap.
  const isSending = useRef(false);
  // Kept until the outcome is known, so that every retry carries the same key.
  const idempotencyKey = useRef<string>(undefined);

  const finish = (booking: Booking, isFromEarlierAttempt: boolean) => {
    idempotencyKey.current = undefined;
    setUnconfirmed(undefined);
    setResult({ booking, isFromEarlierAttempt });
  };

  const mutation = useMutation({
    mutationFn: ({ window, details }: BookingAttempt) => {
      idempotencyKey.current ??= createId();
      return api.createBooking({
        ...details, windowId: window.id, idempotencyKey: idempotencyKey.current
      });
    },
    // Only the pilgrim decides to send a booking again.
    retry: false,
    onSuccess: (booking) => finish(booking, false),
    onError: (error, attempt) => {
      if (errorCode(error) === 'PHONE_NOT_VERIFIED') setVerified(undefined);
      if (error instanceof ApiError && error.booking) finish(error.booking, true);
      // Any other answer from the server means that nothing was saved under this key.
      else setUnconfirmed(errorCode(error) === 'NETWORK' ? attempt : undefined);
    },
    onSettled: () => {
      isSending.current = false;
      // After a failure too: the window may have filled up, or the booking may have been saved.
      void queryClient.invalidateQueries({ queryKey: ['windows'] });
    }
  });

  const book = (attempt: BookingAttempt) => {
    if (isSending.current) return;
    isSending.current = true;
    // An older confirmation would hide what happens to this booking.
    setResult(undefined);
    mutation.mutate(attempt);
  };

  return {
    book,
    /** Undefined if this phone number still has to be verified. */
    otpTokenFor: (phone: string) =>
      (verified?.phone === normalisePhone(phone) ? verified.otpToken : undefined),
    setVerified: (phone: string, otpToken: string) =>
      setVerified({ phone: normalisePhone(phone), otpToken }),
    isPending: mutation.isPending,
    /** The attempt being sent, or the last one sent. */
    attempt: mutation.variables,
    error: mutation.error && !result ? errorCode(mutation.error) : undefined,
    unconfirmed,
    result,
    dismissError: mutation.reset,
    clearResult: () => {
      setResult(undefined);
      mutation.reset();
    }
  };
};

export type BookingAttemptState = ReturnType<typeof useBookingAttempt>;
