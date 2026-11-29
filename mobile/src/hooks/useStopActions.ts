import { useDeliveryRoute } from '@/contexts/DeliveryRouteContext';
import { useFeedback } from '@/contexts/FeedbackContext';
import { contactService } from '@/services';
import type { NavigationApp } from '@/services/ContactService';
import type { Stop } from '@/types/domain';
import { useAsyncAction } from './useAsyncAction';

export function useStopActions() {
  const { currentRoute, updateStop, startTracking, setPendingTrackingLink } = useDeliveryRoute();
  const { notify } = useFeedback();
  const { loading, run } = useAsyncAction();
  const readOnly = currentRoute?.status !== 'active';

  const requirePhone = (stop: Stop): string | null => {
    if (!stop.phone) notify('Esta parada não tem telefone do cliente no arquivo da rota.', 'info');
    return stop.phone ?? null;
  };

  return {
    loading,
    readOnly,
    notifyOnTheWay: (stop: Stop) =>
      run(async () => {
        const trackingUrl = await startTracking(stop.id);
        const phone = requirePhone(stop);
        if (!phone) return;
        await contactService.sendWhatsApp(phone, contactService.onTheWayMessage(stop));
        setPendingTrackingLink({ phone, url: trackingUrl, recipientName: stop.recipientName });
      }),
    call: (stop: Stop) => {
      const phone = requirePhone(stop);
      if (phone) void run(() => contactService.call(phone));
    },
    navigate: (stop: Stop, app: NavigationApp) => run(() => contactService.openNavigation(stop.location, app)),
    markDelivered: (stop: Stop) => run(() => updateStop(stop.id, { status: 'delivered' }), 'Entrega registrada.'),
    markFailed: (stop: Stop, reason: string) =>
      run(() => updateStop(stop.id, { status: 'failed', failureReason: reason }), 'Não entrega registrada.'),
  };
}
