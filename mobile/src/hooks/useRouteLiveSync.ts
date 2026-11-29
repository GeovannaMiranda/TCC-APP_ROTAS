import * as Location from 'expo-location';
import { useEffect, useRef } from 'react';
import { useFeedback } from '@/contexts/FeedbackContext';
import { describeCustomerResponse } from '@/domain/customerResponse';
import { routeService } from '@/services';
import type { DeliveryRoute } from '@/types/domain';

const POLL_INTERVAL_MS = 20_000;

export function useRouteLiveSync(route: DeliveryRoute | null, setRoute: (route: DeliveryRoute) => void) {
  const { notify } = useFeedback();
  const routeId = route?.id;
  const live = route?.status === 'active' && route.stops.some((stop) => stop.status === 'on_the_way');

  useEffect(() => {
    if (!routeId || !live) return;
    let subscription: Location.LocationSubscription | undefined;
    let cancelled = false;

    void (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted' || cancelled) return;
      subscription = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, timeInterval: 15_000, distanceInterval: 25 },
        ({ coords }) => {
          routeService.reportLocation(routeId, { lat: coords.latitude, lng: coords.longitude }).catch(() => undefined);
        },
      );
      if (cancelled) subscription.remove();
    })();

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [routeId, live]);

  useEffect(() => {
    if (!routeId || !live) return;
    const timer = setInterval(() => {
      routeService.getById(routeId).then(setRoute).catch(() => undefined);
    }, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [routeId, live, setRoute]);

  const seen = useRef<{ routeId?: string; responses: Map<string, string> }>({ responses: new Map() });
  useEffect(() => {
    if (!route) return;
    const sameRoute = seen.current.routeId === route.id;
    route.stops.forEach((stop) => {
      const respondedAt = stop.customerResponse?.respondedAt;
      if (!respondedAt || seen.current.responses.get(stop.id) === respondedAt) return;
      seen.current.responses.set(stop.id, respondedAt);
      if (!sameRoute || !stop.customerResponse) return;
      const { title, text } = describeCustomerResponse(stop.customerResponse);
      notify(`Parada ${stop.originalSequence} · ${title}: ${text}`, 'info');
    });
    if (!sameRoute) seen.current = { routeId: route.id, responses: seen.current.responses };
  }, [route, notify]);
}
