import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/api/ApiContext';
import type { Booking } from '@/api/types';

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

export const useCreateBooking = (onBooked: (booking: Booking) => void) => {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createBooking,
    onSuccess: onBooked,
    // After a failure too: the window may have filled up, or the booking may have been saved.
    onSettled: () => { void queryClient.invalidateQueries({ queryKey: ['windows'] }); }
  });
};
