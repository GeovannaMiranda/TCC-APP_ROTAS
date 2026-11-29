import { useState } from 'react';
import { Button, Dialog, Portal, RadioButton, TextInput } from 'react-native-paper';
import { FAILURE_REASONS } from '@/domain/stopStatus';

interface FailureReasonDialogProps {
  visible: boolean;
  onDismiss(): void;
  onConfirm(reason: string): void;
}

export function FailureReasonDialog({ visible, onDismiss, onConfirm }: FailureReasonDialogProps) {
  const [type, setType] = useState<string>(FAILURE_REASONS[0]);
  const [detail, setDetail] = useState('');

  const confirm = () => {
    onConfirm(detail.trim() ? `${type}: ${detail.trim()}` : type);
    setDetail('');
    onDismiss();
  };

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss}>
        <Dialog.Title>Registrar não entrega</Dialog.Title>
        <Dialog.Content>
          <RadioButton.Group value={type} onValueChange={setType}>
            {FAILURE_REASONS.map((reason) => (
              <RadioButton.Item key={reason} label={reason} value={reason} />
            ))}
          </RadioButton.Group>
          <TextInput
            mode="outlined"
            label="Detalhe (opcional)"
            placeholder="Ex.: cliente ausente, endereço não localizado"
            value={detail}
            onChangeText={setDetail}
            multiline
          />
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={onDismiss}>Cancelar</Button>
          <Button onPress={confirm}>Registrar</Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
