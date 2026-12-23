import { useState } from 'react';
import Button from '@/features/shared/Button';
import Field from '@/features/shared/Field';
import { useText } from '@/i18n/language';

interface ShareButtonProps {
  link: string;
  /** What the link shows, sent along with it. */
  description: string;
}

/**
 * Opens the device's share menu, WhatsApp included. Without one, it copies the link.
 * Goes in a wrapping flex row: the button fits beside a heading, and messages go below.
 */
const ShareButton = ({ link, description }: ShareButtonProps) => {
  const text = useText();
  const [outcome, setOutcome] = useState<'copied' | 'copyByHand'>();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setOutcome('copied');
    } catch {
      // Copying can be blocked, and isn't available on plain http pages.
      setOutcome('copyByHand');
    }
  };

  const handleClick = async () => {
    if (!('share' in navigator)) {
      await copy();
      return;
    }
    try {
      await navigator.share({ text: description, url: link });
    } catch (error) {
      // AbortError means that the pilgrim closed the menu, which needs no answer.
      if (!(error instanceof DOMException && error.name === 'AbortError')) await copy();
    }
  };

  return (
    <>
      <Button
        variant="outline"
        aria-label={text.shareLink}
        onClick={() => { void handleClick(); }}
      >
        <span className="flex items-center gap-2">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5 fill-none stroke-current stroke-2"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" />
          </svg>
          {text.share}
        </span>
      </Button>
      {/* Always on the page, so that screen readers announce the message. */}
      <p role="status" className="w-full text-right text-sm font-medium text-green-900">
        {outcome === 'copied' && text.linkCopied}
      </p>
      {outcome === 'copyByHand' && (
        <div className="w-full">
          <Field label={text.copyByHand}>
            {(control) => (
              <input
                {...control}
                readOnly
                value={link}
                onFocus={(event) => event.target.select()}
              />
            )}
          </Field>
        </div>
      )}
    </>
  );
};

export default ShareButton;
