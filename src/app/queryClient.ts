import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/api/errors';

const MAX_READ_RETRIES = 1;

export const createQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      // Reads are safe to repeat, but only a network failure can turn out differently.
      retry: (failureCount, error) =>
        failureCount < MAX_READ_RETRIES && error instanceof ApiError && error.code === 'NETWORK',
      retryDelay: 500
    }
  }
});
