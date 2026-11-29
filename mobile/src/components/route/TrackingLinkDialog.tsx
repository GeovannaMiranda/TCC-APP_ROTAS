import { Button, Dialog, Portal, Text } from 'react-native-paper';
import { useDeliveryRoute } from '@/contexts/DeliveryRouteContext';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { contactService } from '@/services';

export function TrackingLinkDialog() {
  const { pendingTrackingLink, setPendingTrackingLink } = useDeliveryRoute();
  const { loading, run } = useAsyncAction();
  const firstName = pendingTrackingLink?.recipientName?.split(' ')[0];

  const send = () => {
    if (!pendingTrackingLink) return;
    const { phone, url } = pendingTrackingLink;
    setPendingTrackingLink(null);
    void run(() => contactService.sendWhatsApp(phone, url));
  };

  return (
    <Portal>
      <Dialog visible={pendingTrackingLink !== null} onDismiss={() => setPendingTrackingLink(null)}>
        <Dialog.Title>Enviar link de acompanhamento</Dialog.Title>
        <Dialog.Content>
          <Text variant="bodyMedium">
            Agora envie o link para {firstName ?? 'o cliente'} acompanhar a entrega e avisar se não estiver em casa.
          </Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={() => setPendingTrackingLink(null)}>Agora não</Button>
          <Button mode="contained" icon="whatsapp" onPress={send} loading={loading} disabled={loading}>
            Enviar link
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
