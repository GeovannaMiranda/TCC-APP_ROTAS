import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { FormTextInput } from '@/components/forms/FormTextInput';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { useFeedback } from '@/contexts/FeedbackContext';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { useForm } from '@/hooks/useForm';
import type { AuthStackParamList } from '@/navigation/types';
import { authService } from '@/services';
import { globalStyles } from '@/theme';
import { Validators } from '@/utils/validators';

type Step = 'request' | 'reset';

export function ForgotPasswordScreen() {
  const navigation = useNavigation();
  const { params } = useRoute<RouteProp<AuthStackParamList, 'ForgotPassword'>>();
  const { notify } = useFeedback();
  const { loading, run } = useAsyncAction();
  const [step, setStep] = useState<Step>('request');

  const emailForm = useForm(
    { email: params?.email ?? '' },
    { email: [Validators.required('Informe o e-mail.'), Validators.email()] },
  );
  const resetForm = useForm(
    { code: '', password: '', confirm: '' },
    {
      code: [Validators.required('Informe o código recebido.')],
      password: [Validators.required('Informe a nova senha.'), Validators.minLength(6, 'A senha deve ter ao menos 6 caracteres.')],
      confirm: [Validators.required('Confirme a nova senha.')],
    },
  );
  const email = emailForm.values.email.trim();

  const requestCode = async () => {
    if (!emailForm.validate()) return;
    const sent = await run(async () => {
      await authService.requestPasswordReset(email);
      return true;
    }, 'Se o e-mail estiver cadastrado, você receberá um código.');
    if (sent) setStep('reset');
  };

  const resetPassword = async () => {
    if (!resetForm.validate()) return;
    const { code, password, confirm } = resetForm.values;
    if (password !== confirm) {
      notify('As senhas não conferem.', 'error');
      return;
    }
    const done = await run(async () => {
      await authService.resetPassword(email, code.trim(), password);
      return true;
    }, 'Senha redefinida. Entre com a nova senha.');
    if (done) navigation.navigate('Login');
  };

  if (step === 'request') {
    return (
      <AuthLayout title="Esqueci minha senha" subtitle="Informe seu e-mail para receber um código de redefinição.">
        <View style={globalStyles.gapSm}>
          <FormTextInput
            label="E-mail"
            icon="email-outline"
            keyboardType="email-address"
            autoCapitalize="none"
            value={emailForm.values.email}
            onChangeText={(text) => emailForm.setField('email', text)}
            error={emailForm.errors.email}
            onSubmitEditing={requestCode}
          />
          <Button mode="contained" onPress={requestCode} loading={loading} disabled={loading}>
            Enviar código
          </Button>
          <Button mode="text" onPress={() => navigation.goBack()}>
            Voltar ao login
          </Button>
        </View>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Redefinir senha" subtitle={`Digite o código enviado para ${email} e escolha uma nova senha.`}>
      <View style={globalStyles.gapSm}>
        <FormTextInput
          label="Código"
          icon="numeric"
          keyboardType="number-pad"
          maxLength={6}
          value={resetForm.values.code}
          onChangeText={(text) => resetForm.setField('code', text.replace(/\D/g, ''))}
          error={resetForm.errors.code}
        />
        <FormTextInput
          label="Nova senha"
          icon="lock-outline"
          secureTextEntry
          value={resetForm.values.password}
          onChangeText={(text) => resetForm.setField('password', text)}
          error={resetForm.errors.password}
        />
        <FormTextInput
          label="Confirmar nova senha"
          icon="lock-check-outline"
          secureTextEntry
          value={resetForm.values.confirm}
          onChangeText={(text) => resetForm.setField('confirm', text)}
          error={resetForm.errors.confirm}
          onSubmitEditing={resetPassword}
        />
        <Button mode="contained" onPress={resetPassword} loading={loading} disabled={loading}>
          Redefinir senha
        </Button>
        <Button mode="text" onPress={requestCode} disabled={loading}>
          Reenviar código
        </Button>
        <Text variant="bodySmall" style={globalStyles.muted} onPress={() => setStep('request')}>
          Usar outro e-mail
        </Text>
      </View>
    </AuthLayout>
  );
}
