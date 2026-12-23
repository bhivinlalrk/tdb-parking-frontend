import Button from '@/features/shared/Button';
import Dialog from '@/features/shared/Dialog';

interface ConfirmDialogProps {
  heading: string;
  text: string;
  confirmLabel: string;
  keepLabel: string;
  onConfirm: () => void;
  /** Called however the dialog closes, Escape included. */
  onClose: () => void;
}

/** Asks before something that can't be undone. */
const ConfirmDialog = ({
  heading, text, confirmLabel, keepLabel, onConfirm, onClose
}: ConfirmDialogProps) => (
  <Dialog heading={heading} text={text} onClose={onClose}>
    {(close) => (
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="outline" onClick={close}>{keepLabel}</Button>
        <Button onClick={() => { close(); onConfirm(); }}>{confirmLabel}</Button>
      </div>
    )}
  </Dialog>
);

export default ConfirmDialog;
