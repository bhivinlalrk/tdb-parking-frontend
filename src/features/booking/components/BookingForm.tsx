import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { MAX_SPACES_PER_BOOKING, VEHICLE_TYPES } from '@/api/constants';
import type { Ground, ParkingWindow, VehicleType } from '@/api/types';
import OtpDialog from '@/features/booking/components/OtpDialog';
import VehicleIcon from '@/features/booking/components/VehicleIcon';
import { bookingSchema, type BookingValues, errorText } from '@/features/booking/formSchema';
import type { BookingAttempt, BookingAttemptState } from '@/features/booking/useBookingAttempt';
import { useBookingRules } from '@/features/booking/useBookingRules';
import Button from '@/features/shared/Button';
import ChoiceGroup from '@/features/shared/ChoiceGroup';
import Field from '@/features/shared/Field';
import { useText } from '@/i18n/language';
import { formatTime } from '@/lib/format';
import { normalisePhone } from '@/lib/phone';

const DEFAULT_VEHICLE_TYPE: VehicleType = 'car';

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
  const { register, handleSubmit, setFocus, setValue, watch, formState: { errors } } = useForm({
    resolver: yupResolver(bookingSchema),
    defaultValues: {
      name: '',
      phone: '',
      spaces: 1,
      // Always full length, so choosing fewer spaces and then more again loses nothing.
      vehicles: Array.from({ length: MAX_SPACES_PER_BOOKING }, () => ({
        number: '', type: DEFAULT_VEHICLE_TYPE
      }))
    }
  });
  /** Complete details, waiting for the phone number to be verified. */
  const [unverified, setUnverified] = useState<Omit<BookingAttempt['details'], 'otpToken'>>();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The form opens below the list, so bring the pilgrim to it.
  useEffect(() => headingRef.current?.focus(), [window.id]);

  const spaces = watch('spaces');
  const {
    canBook, maxSpaces, hasTooManySpaces, bookingError, windowProblem
  } = useBookingRules({ window, now, spaces, bookingAttempt });
  const problemText = bookingError ?? windowProblem;

  const onSubmit = ({ name, phone, vehicles }: BookingValues) => {
    if (hasTooManySpaces) setFocus('spaces');
    if (!canBook || hasTooManySpaces) return;
    const otpToken = bookingAttempt.otpTokenFor(phone);
    const details = { name, phone, vehicles };
    if (otpToken) bookingAttempt.book({ ground, window, details: { ...details, otpToken } });
    else setUnverified(details);
  };

  return (
    <>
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
            // The position is the identity here: space 1, space 2 and so on.
            <div
              key={index}
              className="space-y-4 rounded-xl border border-stone-300 bg-stone-50 p-4 sm:col-span-2"
            >
              <ChoiceGroup
                label={text.vehicleTypeLabel(index + 1)}
                choices={VEHICLE_TYPES.map((type) => ({
                  value: type, label: text.vehicleTypes[type], icon: <VehicleIcon type={type} />
                }))}
                value={watch(`vehicles.${index}.type`)}
                onChange={(type) => setValue(`vehicles.${index}.type`, type)}
                columns="grid-cols-3"
              />
              <Field
                label={text.vehicleLabel(index + 1)}
                hint={text.vehicleHint}
                error={errorText(text, errors.vehicles?.[index]?.number?.message)}
              >
                {(control) => (
                  <input
                    {...control}
                    autoComplete="off"
                    autoCapitalize="characters"
                    // Changing one vehicle can fix or cause a repeat in another, so check them all.
                    {...register(`vehicles.${index}.number`, { deps: ['vehicles'] })}
                  />
                )}
              </Field>
            </div>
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
        <Button type="submit" aria-disabled={bookingAttempt.isPending} disabled={!canBook}>
          {bookingAttempt.isPending ? text.submitting : text.submit}
        </Button>
      </form>
      {unverified && (
        <OtpDialog
          phone={normalisePhone(unverified.phone) ?? unverified.phone}
          onVerified={(otpToken) => {
            bookingAttempt.setVerified(unverified.phone, otpToken);
            bookingAttempt.book({ ground, window, details: { ...unverified, otpToken } });
          }}
          onClose={() => setUnverified(undefined)}
        />
      )}
    </>
  );
};

export default BookingForm;
