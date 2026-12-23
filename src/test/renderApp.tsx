import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { ApiContext } from '@/api/ApiContext';
import { createMockApi, type MockApiConfig } from '@/api/mockApi';
import type { ParkingApi } from '@/api/types';
import App from '@/app/App';
import LanguageProvider from '@/i18n/LanguageProvider';

/** 10:00 on 23 December 2026 in India. */
export const NOW = Date.parse('2026-12-23T10:00:00+05:30');

/** A mock API that answers at once and never fails, unless a test says otherwise. */
export const createTestApi = (overrides: Partial<MockApiConfig> = {}) =>
  createMockApi({ delayMs: () => 0, failureRate: () => 0, ...overrides });

/** Renders the whole app. Automatic retries are off, so each failure is visible. */
export const renderApp = (api: ParkingApi = createTestApi()) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <ApiContext.Provider value={api}>
        <LanguageProvider>
          <App />
        </LanguageProvider>
      </ApiContext.Provider>
    </QueryClientProvider>
  );
};
