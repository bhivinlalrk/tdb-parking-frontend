import { type ReactNode, useId } from 'react';

interface ControlProps {
  id: string;
  className: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  /** Renders the input or select with the props that link it to its label and messages. */
  children: (control: ControlProps) => ReactNode;
}

const Field = ({ label, hint, error, children }: FieldProps) => {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium text-stone-800">{label}</label>
      {children({
        id,
        className: `min-h-11 w-full rounded-lg border bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 ${
          error ? 'border-red-700' : 'border-stone-500'
        }`,
        'aria-invalid': error !== undefined,
        'aria-describedby': message ? messageId : undefined
      })}
      {message && (
        <p id={messageId} className={`mt-1 text-sm ${error ? 'text-red-800' : 'text-stone-600'}`}>
          {message}
        </p>
      )}
    </div>
  );
};

export default Field;
