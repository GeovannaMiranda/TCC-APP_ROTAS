import { useNavigation } from '@react-navigation/native';
import { Button } from 'react-native-paper';
import { UserForm } from '@/components/forms/UserForm';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAsyncAction } from '@/hooks/useAsyncAction';

export function RegisterScreen() {
  const navigation = useNavigation();
  const { signUp } = useAuth();
  const { loading, run } = useAsyncAction();

  return (
    <AuthLayout title="Criar conta" subtitle="Seus dados aparecem no menu e na saudação do app.">
      <UserForm mode="create" submitLabel="Criar conta" loading={loading} onSubmit={(payload) => run(() => signUp(payload))} />
      <Button mode="text" onPress={() => navigation.goBack()}>
        Já tenho conta
      </Button>
    </AuthLayout>
  );
}
