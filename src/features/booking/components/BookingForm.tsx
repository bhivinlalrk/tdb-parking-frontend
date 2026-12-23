import { type FormEvent, useEffect, useRef, useState } from 'react';
import { MAX_SPACES_PER_BOOKING } from '@/api/constants';
import { ApiError } from '@/api/errors';
import type { Booking, ParkingWindow } from '@/api/types';
import { useCreateBooking } from '@/features/booking/queries';
import { hasErrors, validateBooking, type ValidationCode } from '@/features/booking/validation';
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

const errorText = (code: ValidationCode | undefined) => code && en.validation[code];

const BookingForm = ({ window, now, onBooked }: BookingFormProps) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [spaces, setSpaces] = useState(1);
  // Always full length, so choosing fewer spaces and then more again loses nothing.
  const [vehicles, setVehicles] = useState(() => Array<string>(MAX_SPACES_PER_BOOKING).fill(''));
  const [hasTriedToSubmit, setHasTriedToSubmit] = useState(false);
  const booking = useCreateBooking(onBooked);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The form opens below the list, so bring the pilgrim to it.
  useEffect(() => headingRef.current?.focus(), [window.id]);

  const status = getWindowStatus(window, now);
  const maxSpaces = Math.min(MAX_SPACES_PER_BOOKING, window.remaining);
  const values = { name, phone, vehicleNumbers: vehicles.slice(0, spaces) };
  const errors = validateBooking(values, maxSpaces);
  // Nothing is marked wrong until the first attempt. After that, errors clear as they are fixed.
  const shownErrors = hasTriedToSubmit ? errors : undefined;

  const setVehicle = (position: number, value: string) =>
    setVehicles((current) => current.map((old, index) => (index === position ? value : old)));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasTriedToSubmit(true);
    if (hasErrors(errors) || status !== 'open' || booking.isPending) return;
    booking.mutate({ windowId: window.id, ...values });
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
      onSubmit={handleSubmit}
      aria-labelledby="booking-heading"
      className="space-y-4 rounded-md border border-stone-300 bg-white p-4"
    >
      <h3 id="booking-heading" ref={headingRef} tabIndex={-1} className="text-lg font-semibold">
        {en.formHeading(formatTime(window.startsAt, en.locale))}
      </h3>
      <Field label={en.nameLabel} error={errorText(shownErrors?.name)}>
        {(control) => (
          <input
            {...control}
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        )}
      </Field>
      <Field label={en.phoneLabel} hint={en.phoneHint} error={errorText(shownErrors?.phone)}>
        {(control) => (
          <input
            {...control}
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        )}
      </Field>
      <Field
        label={en.spacesLabel}
        hint={en.spacesHint(maxSpaces)}
        // Shown at once, because spaces can run out after the number was chosen.
        error={status === 'full' ? undefined : errorText(errors.spaces)}
      >
        {(control) => (
          <select
            {...control}
            value={spaces}
            onChange={(event) => setSpaces(Number(event.target.value))}
          >
            {Array.from({ length: Math.max(maxSpaces, spaces) }, (_, index) => index + 1).map(
              (count) => (
                <option key={count} value={count} disabled={count > maxSpaces}>{count}</option>
              )
            )}
          </select>
        )}
      </Field>
      {values.vehicleNumbers.map((vehicle, index) => (
        <Field
          // The position is the identity here: space 1, space 2 and so on.
          key={index}
          label={en.vehicleLabel(index + 1)}
          hint={en.vehicleHint}
          error={errorText(shownErrors?.vehicles[index])}
        >
          {(control) => (
            <input
              {...control}
              autoComplete="off"
              autoCapitalize="characters"
              value={vehicle}
              onChange={(event) => setVehicle(index, event.target.value)}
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
