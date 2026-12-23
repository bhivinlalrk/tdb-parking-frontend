import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/api/ApiContext';

export const useGrounds = () => {
  const api = useApi();
  return useQuery({ queryKey: ['grounds'], queryFn: api.getGrounds, staleTime: Infinity });
};

/** Keyed by ground and date, so each selection only ever shows its own windows. */
export const useWindows = (groundId: string, date: string) => {
  const api = useApi();
  return useQuery({
    queryKey: ['windows', groundId, date],
    queryFn: () => api.getWindows(groundId, date)
  });
};
