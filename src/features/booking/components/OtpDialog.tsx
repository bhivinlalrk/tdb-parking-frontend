import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useApi } from '@/api/ApiContext';
import { errorText, otpSchema } from '@/features/booking/formSchema';
import Button from '@/features/shared/Button';
import Dialog from '@/features/shared/Dialog';
import Field from '@/features/shared/Field';
import { useText } from '@/i18n/language';

interface OtpDialogProps {
  phone: string;
  /** Receives the token that proves the number was verified. */
  onVerified: (otpToken: string) => void;
  onClose: () => void;
}

/** Asks for the code sent to the phone number. A sample: any 6 digits are accepted. */
const OtpDialog = ({ phone, onVerified, onClose }: OtpDialogProps) => {
  const text = useText();
  const api = useApi();
  const verification = useMutation({
    mutationFn: (code: string) => api.verifyOtp(phone, code)
  });
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(otpSchema), defaultValues: { code: '' }
  });

  return (
    <Dialog heading={text.otpHeading} text={text.otpIntro(phone)} onClose={onClose}>
      {(close) => (
        <form
          noValidate
          onSubmit={(event) => {
            void handleSubmit(({ code }) => {
              if (verification.isPending) return;
              verification.mutate(code, {
                onSuccess: (otpToken) => { close(); onVerified(otpToken); }
              });
            })(event);
          }}
          className="mt-4 space-y-4"
        >
          <Field
            label={text.otpLabel}
            hint={text.otpHint}
            error={errorText(text, errors.code?.message)}
          >
            {(control) => (
              <input
                {...control}
                inputMode="numeric"
                autoComplete="one-time-code"
                {...register('code')}
              />
            )}
          </Field>
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="outline" onClick={close}>{text.otpCancel}</Button>
            <Button type="submit" aria-disabled={verification.isPending}>
              {verification.isPending ? text.otpVerifying : text.otpVerify}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
};

export default OtpDialog;
