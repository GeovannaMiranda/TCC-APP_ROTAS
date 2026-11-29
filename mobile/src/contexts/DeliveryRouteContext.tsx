import { useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { createSafeContext } from '@/core/context/createSafeContext';
import { useRouteLiveSync } from '@/hooks/useRouteLiveSync';
import { routeService, type PickedFile } from '@/services';
import type { DeliveryRoute, GeoPoint, OptimizationCriterion, UpdateStopPayload } from '@/types/domain';

export interface PendingTrackingLink {
  phone: string;
  url: string;
  recipientName?: string;
}

interface DeliveryRouteContextValue {
  currentRoute: DeliveryRoute | null;
  select(routeId: string): Promise<void>;
  importFile(file: PickedFile, origin: GeoPoint, criterion: OptimizationCriterion): Promise<void>;
  updateStop(stopId: string, payload: UpdateStopPayload): Promise<void>;
  startTracking(stopId: string): Promise<string>;
  pendingTrackingLink: PendingTrackingLink | null;
  setPendingTrackingLink(link: PendingTrackingLink | null): void;
  reoptimize(position: GeoPoint): Promise<void>;
  finish(): Promise<void>;
}

const [Provider, useDeliveryRoute] = createSafeContext<DeliveryRouteContextValue>('DeliveryRoute');

export function DeliveryRouteProvider({ children }: PropsWithChildren) {
  const [currentRoute, setCurrentRoute] = useState<DeliveryRoute | null>(null);
  const [pendingTrackingLink, setPendingTrackingLink] = useState<PendingTrackingLink | null>(null);

  useEffect(() => {
    routeService
      .list('active')
      .then(([latest]) => setCurrentRoute(latest ?? null))
      .catch(() => setCurrentRoute(null));
  }, []);

  useRouteLiveSync(currentRoute, setCurrentRoute);

  const withCurrentRoute = useCallback(
    async (command: (routeId: string) => Promise<DeliveryRoute>) => {
      if (!currentRoute) throw new Error('Nenhuma rota selecionada.');
      setCurrentRoute(await command(currentRoute.id));
    },
    [currentRoute],
  );

  const value = useMemo<DeliveryRouteContextValue>(
    () => ({
      currentRoute,
      pendingTrackingLink,
      setPendingTrackingLink,
      select: async (routeId) => setCurrentRoute(await routeService.getById(routeId)),
      importFile: async (file, origin, criterion) =>
        setCurrentRoute(await routeService.import({ file, origin, criterion })),
      updateStop: (stopId, payload) => withCurrentRoute((id) => routeService.updateStop(id, stopId, payload)),
      startTracking: async (stopId) => {
        if (!currentRoute) throw new Error('Nenhuma rota selecionada.');
        const { route, trackingUrl } = await routeService.startTracking(currentRoute.id, stopId);
        setCurrentRoute(route);
        return trackingUrl;
      },
      reoptimize: (position) => withCurrentRoute((id) => routeService.reoptimize(id, position)),
      finish: () => withCurrentRoute((id) => routeService.finish(id)),
    }),
    [currentRoute, withCurrentRoute, pendingTrackingLink],
  );

  return <Provider value={value}>{children}</Provider>;
}

export { useDeliveryRoute };
