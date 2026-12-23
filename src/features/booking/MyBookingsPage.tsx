import { yupResolver } from '@hookform/resolvers/yup';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import BookingList from '@/features/booking/components/BookingList';
import { errorText, phoneSchema } from '@/features/booking/formSchema';
import Button from '@/features/shared/Button';
import Card from '@/features/shared/Card';
import Field from '@/features/shared/Field';
import { useText } from '@/i18n/language';
import { normalisePhone } from '@/lib/phone';

const MyBookingsPage = () => {
  const text = useText();
  // Not in the URL, because links are shared and a phone number is private.
  const [phone, setPhone] = useState<string>();
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(phoneSchema),
    defaultValues: { phone: '' }
  });

  const onSubmit = handleSubmit((values) => setPhone(normalisePhone(values.phone) ?? undefined));

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-2xl font-bold">{text.myBookingsHeading}</h2>
        <p className="mt-1 mb-5 text-stone-600">{text.myBookingsIntro}</p>
        <form noValidate onSubmit={(event) => { void onSubmit(event); }} className="space-y-5">
          <div className="max-w-md">
            <Field
              label={text.phoneLabel}
              hint={text.phoneHint}
              error={errorText(text, errors.phone?.message)}
            >
              {(control) => (
                <input {...control} type="tel" autoComplete="tel" {...register('phone')} />
              )}
            </Field>
          </div>
          <Button type="submit">{text.findBookings}</Button>
        </form>
      </Card>
      {phone && <BookingList key={phone} phone={phone} />}
    </div>
  );
};

export default MyBookingsPage;
