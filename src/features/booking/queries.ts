import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/api/ApiContext';
import type { Booking, BookingStatus } from '@/api/types';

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

const bookingsKey = (phone: string) => ['bookings', phone];
const CANCEL_KEY = ['cancelBooking'];

export const useBookings = (phone: string) => {
  const api = useApi();
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: bookingsKey(phone),
    queryFn: () => api.getBookings(phone),
    // A refresh while a cancellation is being sent would bring the old status back.
    refetchOnWindowFocus: () => queryClient.isMutating({ mutationKey: CANCEL_KEY }) === 0
  });
};

/** Shows a booking as cancelled at once, and puts it back if the server doesn't confirm. */
export const useCancelBooking = (phone: string) => {
  const api = useApi();
  const queryClient = useQueryClient();
  const queryKey = bookingsKey(phone);

  const setStatus = (id: string, status: BookingStatus) =>
    queryClient.setQueryData<Booking[]>(queryKey, (bookings) =>
      bookings?.map((booking) => (booking.id === id ? { ...booking, status } : booking)));

  return useMutation({
    mutationKey: CANCEL_KEY,
    mutationFn: ({ id }: Booking) => api.cancelBooking(id),
    onMutate: async ({ id }) => {
      // A refetch already on its way would bring the old status back.
      await queryClient.cancelQueries({ queryKey });
      setStatus(id, 'cancelled');
    },
    // Only this booking goes back. Others may have changed in the meantime.
    onError: (_error, { id, status }) => setStatus(id, status),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['windows'] });
      // After a failure too, because the cancellation may have reached the server. The last
      // of several cancellations refetches, so that it doesn't undo one still being sent.
      if (queryClient.isMutating({ mutationKey: CANCEL_KEY }) === 1) {
        void queryClient.invalidateQueries({ queryKey });
      }
    }
  });
};
