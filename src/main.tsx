import { QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from '@/app/App';
import ErrorBoundary from '@/app/ErrorBoundary';
import '@/app/index.css';
import { createQueryClient } from '@/app/queryClient';
import LanguageProvider from '@/i18n/LanguageProvider';

const container = document.getElementById('root');
if (!container) throw new Error('Missing #root element');

const queryClient = createQueryClient();

createRoot(container).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </LanguageProvider>
    </QueryClientProvider>
  </StrictMode>
);
