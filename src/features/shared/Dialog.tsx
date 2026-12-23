import { type ReactNode, useEffect, useId, useRef } from 'react';

interface DialogProps {
  heading: string;
  text: string;
  /** Called however the dialog closes, Escape included. */
  onClose: () => void;
  /** Call `close` before moving focus, because the browser returns focus as it closes. */
  children: (close: () => void) => ReactNode;
}

/**
 * The browser's own modal dialog. It keeps focus inside, closes on Escape, and gives focus
 * back to the button that opened it.
 */
const Dialog = ({ heading, text, onClose, children }: DialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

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
      {children(() => dialogRef.current?.close())}
    </dialog>
  );
};

export default Dialog;
