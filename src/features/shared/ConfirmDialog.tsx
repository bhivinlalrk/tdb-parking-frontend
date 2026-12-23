import { useEffect, useId, useRef } from 'react';
import Button from '@/features/shared/Button';

interface ConfirmDialogProps {
  heading: string;
  text: string;
  confirmLabel: string;
  keepLabel: string;
  onConfirm: () => void;
  /** Called however the dialog closes, Escape included. */
  onClose: () => void;
}

/**
 * Asks before something that can't be undone. The browser's own modal dialog keeps focus
 * inside, closes on Escape, and gives focus back to the button that opened it.
 */
const ConfirmDialog = ({
  heading, text, confirmLabel, keepLabel, onConfirm, onClose
}: ConfirmDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const handleConfirm = () => {
    // Closed first, so that onConfirm can move focus after the browser has returned it.
    dialogRef.current?.close();
    onConfirm();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-heading`}
      aria-describedby={`${id}-text`}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 text-stone-900 shadow-xl backdrop:bg-stone-950/60"
    >
      <h2 id={`${id}-heading`} className="text-xl font-bold">{heading}</h2>
      <p id={`${id}-text`} className="mt-3 text-stone-700">{text}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="outline" onClick={() => dialogRef.current?.close()}>{keepLabel}</Button>
        <Button onClick={handleConfirm}>{confirmLabel}</Button>
      </div>
    </dialog>
  );
};

export default ConfirmDialog;
