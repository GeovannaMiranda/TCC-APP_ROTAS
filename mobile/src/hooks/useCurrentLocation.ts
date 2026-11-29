import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/core/http/ApiError';
import { locationService } from '@/services';
import type { GeoPoint } from '@/types/domain';

export function useCurrentLocation() {
  const [location, setLocation] = useState<GeoPoint | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (): Promise<GeoPoint | null> => {
    try {
      const position = await locationService.getCurrent();
      setLocation(position);
      setError(null);
      return position;
    } catch (failure) {
      setError(getErrorMessage(failure));
      return null;
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { location, error, refresh };
}
