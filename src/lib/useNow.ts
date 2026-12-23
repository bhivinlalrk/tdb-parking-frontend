import { useEffect, useState } from 'react';

const TICK_MS = 15_000;

/** The current time, kept fresh so that a window is shown as started without a reload. */
export const useNow = (): number => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = setInterval(update, TICK_MS);
    // Phones pause timers in background tabs, so catch up when the page is shown again.
    document.addEventListener('visibilitychange', update);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  return now;
};
