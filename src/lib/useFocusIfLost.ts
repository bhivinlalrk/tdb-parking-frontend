import { type RefObject, useEffect } from 'react';

/**
 * Moves focus to an element when it appears, but only if focus was lost because the button
 * just used has gone. Someone who has moved on to something else isn't interrupted.
 */
export const useFocusIfLost = (ref: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    if (document.activeElement === document.body) ref.current?.focus();
  }, [ref]);
};
