import { useCallback, useState } from 'react';
import { getErrorMessage } from '@/core/http/ApiError';
import { useFeedback } from '@/contexts/FeedbackContext';

export function useAsyncAction() {
  const { notify } = useFeedback();
  const [loading, setLoading] = useState(false);

  const run = useCallback(
    async <T>(action: () => Promise<T>, successMessage?: string): Promise<T | undefined> => {
      setLoading(true);
      try {
        const result = await action();
        if (successMessage) notify(successMessage, 'success');
        return result;
      } catch (error) {
        notify(getErrorMessage(error), 'error');
        return undefined;
      } finally {
        setLoading(false);
      }
    },
    [notify],
  );

  return { loading, run };
}
