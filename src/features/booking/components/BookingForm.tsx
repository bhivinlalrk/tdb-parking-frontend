import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { MAX_SPACES_PER_BOOKING } from '@/api/constants';
import { ApiError } from '@/api/errors';
import type { Booking, ParkingWindow } from '@/api/types';
import { bookingSchema, type BookingValues, errorText } from '@/features/booking/formSchema';
import { useCreateBooking } from '@/features/booking/queries';
import { getWindowStatus } from '@/features/booking/windowStatus';
import Button from '@/features/shared/Button';
import Field from '@/features/shared/Field';
import { en } from '@/i18n/en';
import { formatTime } from '@/lib/format';

interface BookingFormProps {
  /** Can change while the form is open. The values typed so far are kept. */
  window: ParkingWindow;
  now: number;
  onBooked: (booking: Booking) => void;
}

const BookingForm = ({ window, now, onBooked }: BookingFormProps) => {
  // Nothing is marked wrong until the first attempt. After that, errors clear as they are fixed.
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: yupResolver(bookingSchema),
    defaultValues: {
      name: '',
      phone: '',
      spaces: 1,
      // Always full length, so choosing fewer spaces and then more again loses nothing.
      vehicles: Array<string>(MAX_SPACES_PER_BOOKING).fill('')
    }
  });
  const booking = useCreateBooking(onBooked);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The form opens below the list, so bring the pilgrim to it.
  useEffect(() => headingRef.current?.focus(), [window.id]);

  const status = getWindowStatus(window, now);
  const maxSpaces = Math.min(MAX_SPACES_PER_BOOKING, window.remaining);
  const spaces = watch('spaces');
  // Not in the schema, because it depends on the window, which can change at any time.
  const hasTooManySpaces = status === 'open' && spaces > maxSpaces;

  const onSubmit = ({ name, phone, vehicles }: BookingValues) => {
    if (status !== 'open' || hasTooManySpaces || booking.isPending) return;
    booking.mutate({ windowId: window.id, name, phone, vehicleNumbers: vehicles });
  };

  const problem = () => {
    if (status === 'started') return en.selectedWindowStarted;
    if (status === 'full') return en.selectedWindowFull;
    // An error from a window chosen earlier says nothing about this one.
    if (!booking.error || booking.variables?.windowId !== window.id) return undefined;
    return en.bookingErrors[booking.error instanceof ApiError ? booking.error.code : 'NETWORK'];
  };
  const problemText = problem();

  return (
    <form
      noValidate
      onSubmit={(event) => { void handleSubmit(onSubmit)(event); }}
      aria-labelledby="booking-heading"
      className="space-y-4 rounded-md border border-stone-300 bg-white p-4"
    >
      <h3 id="booking-heading" ref={headingRef} tabIndex={-1} className="text-lg font-semibold">
        {en.formHeading(formatTime(window.startsAt, en.locale))}
      </h3>
      <Field label={en.nameLabel} error={errorText(errors.name?.message)}>
        {(control) => <input {...control} autoComplete="name" {...register('name')} />}
      </Field>
      <Field
        label={en.phoneLabel}
        hint={en.phoneHint}
        error={errorText(errors.phone?.message)}
      >
        {(control) => (
          <input {...control} type="tel" autoComplete="tel" {...register('phone')} />
        )}
      </Field>
      <Field
        label={en.spacesLabel}
        hint={en.spacesHint(maxSpaces)}
        error={hasTooManySpaces ? en.validation.tooManySpaces : undefined}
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
          label={en.vehicleLabel(index + 1)}
          hint={en.vehicleHint}
          error={errorText(errors.vehicles?.[index]?.message)}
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
      {problemText && (
        <p role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 text-red-900">
          {problemText}
        </p>
      )}
      <Button type="submit" disabled={booking.isPending || status !== 'open'}>
        {booking.isPending ? en.submitting : en.submit}
      </Button>
    </form>
  );
};

export default BookingForm;
