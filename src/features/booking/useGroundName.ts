import { useGrounds } from '@/features/booking/queries';
import { useText } from '@/i18n/language';

/**
 * Finds a ground's name by its id: translated if we know the ground, otherwise as the server
 * sends it. Falls back to the id, because the rest of a booking is useful without the name.
 */
export const useGroundName = () => {
  const text = useText();
  const { data: grounds } = useGrounds();

  return (groundId: string): string =>
    text.groundNames[groundId] ?? grounds?.find(({ id }) => id === groundId)?.name ?? groundId;
};
