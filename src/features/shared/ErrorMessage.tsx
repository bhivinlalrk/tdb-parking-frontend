import Button from '@/features/shared/Button';
import { en } from '@/i18n/en';

interface ErrorMessageProps {
  message: string;
  onRetry: () => void;
}

const ErrorMessage = ({ message, onRetry }: ErrorMessageProps) => (
  <div
    role="alert"
    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-red-900"
  >
    <p>{message}</p>
    <Button variant="outline" onClick={onRetry}>{en.retry}</Button>
  </div>
);

export default ErrorMessage;
