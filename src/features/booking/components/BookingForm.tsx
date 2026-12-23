import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { MAX_SPACES_PER_BOOKING } from '@/api/constants';
import type { Ground, ParkingWindow } from '@/api/types';
import { bookingSchema, type BookingValues, errorText } from '@/features/booking/formSchema';
import type { BookingAttemptState } from '@/features/booking/useBookingAttempt';
import { getWindowStatus } from '@/features/booking/windowStatus';
import Button from '@/features/shared/Button';
import Field from '@/features/shared/Field';
import { useText } from '@/i18n/language';
import { formatTime } from '@/lib/format';

interface BookingFormProps {
  ground: Ground;
  /** Can change while the form is open. The values typed so far are kept. */
  window: ParkingWindow;
  now: number;
  bookingAttempt: BookingAttemptState;
}

const BookingForm = ({ ground, window, now, bookingAttempt }: BookingFormProps) => {
  const text = useText();
  // Nothing is marked wrong until the first attempt. After that, errors clear as they are fixed.
  const { register, handleSubmit, setFocus, watch, formState: { errors } } = useForm({
    resolver: yupResolver(bookingSchema),
    defaultValues: {
      name: '',
      phone: '',
      spaces: 1,
      // Always full length, so choosing fewer spaces and then more again loses nothing.
      vehicles: Array<string>(MAX_SPACES_PER_BOOKING).fill('')
    }
  });
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The form opens below the list, so bring the pilgrim to it.
  useEffect(() => headingRef.current?.focus(), [window.id]);

  const status = getWindowStatus(window, now);
  const spaces = watch('spaces');
  const { isPending, attempt, error, unconfirmed } = bookingAttempt;
  // This booking may already hold its spaces. The window can then look full because of it,
  // so a retry is always allowed, and the server decides.
  const isUnconfirmed = unconfirmed?.window.id === window.id;
  const canBook = status === 'open' || isUnconfirmed;
  const maxSpaces = Math.min(
    MAX_SPACES_PER_BOOKING,
    isUnconfirmed ? Math.max(window.remaining, spaces) : window.remaining
  );
  // Not in the schema, because it depends on the window, which can change at any time.
  const hasTooManySpaces = status === 'open' && spaces > maxSpaces;

  const onSubmit = ({ name, phone, vehicles }: BookingValues) => {
    if (hasTooManySpaces) setFocus('spaces');
    if (!canBook || hasTooManySpaces) return;
    bookingAttempt.book({ ground, window, details: { name, phone, vehicleNumbers: vehicles } });
  };

  const bookingError = error && attempt?.window.id === window.id && canBook
    ? text.bookingErrors[error]
    : undefined;
  const windowProblem = () => {
    if (isUnconfirmed) return undefined;
    if (status === 'started') return text.selectedWindowStarted;
    return status === 'full' ? text.selectedWindowFull : undefined;
  };
  const problemText = bookingError ?? windowProblem();

  return (
    <form
      noValidate
      onSubmit={(event) => { void handleSubmit(onSubmit)(event); }}
      aria-labelledby="booking-heading"
      className="space-y-5 rounded-2xl border border-stone-200 border-t-4 border-t-orange-800 bg-white p-4 shadow-sm sm:p-6"
    >
      <h3 id="booking-heading" ref={headingRef} tabIndex={-1} className="text-xl font-bold">
        {text.formHeading(formatTime(window.startsAt, text.locale))}
      </h3>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={text.nameLabel} error={errorText(text, errors.name?.message)}>
          {(control) => <input {...control} autoComplete="name" {...register('name')} />}
        </Field>
        <Field
          label={text.phoneLabel}
          hint={text.phoneHint}
          error={errorText(text, errors.phone?.message)}
        >
          {(control) => (
            <input {...control} type="tel" autoComplete="tel" {...register('phone')} />
          )}
        </Field>
        <Field
          label={text.spacesLabel}
          hint={text.spacesHint(maxSpaces)}
          error={hasTooManySpaces ? text.validation.tooManySpaces : undefined}
        >
          {(control) => (
            <select
              {...control}
              {...register('spaces', { valueAsNumber: true, deps: ['vehicles'] })}
            >
              {Array.from({ length: Math.max(maxSpaces, spaces) }, (_, index) => index + 1).map(
                (count) => (
                  <option key={count} value={count} disabled={count > maxSpaces}>{count}</option>
                )
              )}
            </select>
          )}
        </Field>
        {Array.from({ length: spaces }, (_, index) => (
          <Field
            // The position is the identity here: space 1, space 2 and so on.
            key={index}
            label={text.vehicleLabel(index + 1)}
            hint={text.vehicleHint}
            error={errorText(text, errors.vehicles?.[index]?.message)}
          >
            {(control) => (
              <input
                {...control}
                autoComplete="off"
                autoCapitalize="characters"
                // Changing one vehicle can fix or cause a repeat in another, so check them all.
                {...register(`vehicles.${index}`, { deps: ['vehicles'] })}
              />
            )}
          </Field>
        ))}
      </div>
      {problemText && (
        <p
          // BookingAnnouncer already reads out a failed booking.
          role={bookingError ? undefined : 'alert'}
          className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-900"
        >
          {problemText}
        </p>
      )}
      {/* Not disabled while sending, because that would lose keyboard focus. The lock in
          useBookingAttempt ignores further taps. */}
      <Button type="submit" aria-disabled={isPending} disabled={!canBook}>
        {isPending ? text.submitting : text.submit}
      </Button>
    </form>
  );
};

export default BookingForm;
