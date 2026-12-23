import { useCallback, useMemo, useSyncExternalStore } from 'react';

type HistoryMode = 'push' | 'replace';

const subscribe = (onChange: () => void) => {
  window.addEventListener('popstate', onChange);
  return () => window.removeEventListener('popstate', onChange);
};

const getSearch = () => window.location.search;

/**
 * The query string as state. The URL is the only copy, so refresh, shared links and the
 * back button all work without anything to keep in step.
 */
export const useSearchParams = () => {
  const search = useSyncExternalStore(subscribe, getSearch);
  const params = useMemo(() => new URLSearchParams(search), [search]);

  /** Changes only the given parameters. null removes one. "push" lets the back button undo the change. */
  const setParams = useCallback((changes: Record<string, string | null>, mode: HistoryMode) => {
    const url = new URL(window.location.href);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === null) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    });
    if (mode === 'push') window.history.pushState(null, '', url);
    else window.history.replaceState(null, '', url);
    // The browser announces back and forward itself, but not changes made by the page.
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, []);

  return { params, setParams };
};
