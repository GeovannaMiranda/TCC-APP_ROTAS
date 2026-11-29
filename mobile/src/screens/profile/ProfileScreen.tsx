import { UserForm } from '@/components/forms/UserForm';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { useAuth } from '@/contexts/AuthContext';
import { useAsyncAction } from '@/hooks/useAsyncAction';

export function ProfileScreen() {
  const { user, updateProfile } = useAuth();
  const { loading, run } = useAsyncAction();

  return (
    <ScreenContainer scroll>
      <UserForm
        key={user?.id}
        mode="edit"
        initialUser={user}
        submitLabel="Salvar cadastro"
        loading={loading}
        onSubmit={(payload) => run(() => updateProfile(payload), 'Cadastro salvo.')}
      />
    </ScreenContainer>
  );
}
