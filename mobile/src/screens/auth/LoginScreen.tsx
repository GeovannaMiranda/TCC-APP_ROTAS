import { useNavigation } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';
import { Button } from 'react-native-paper';
import { FormTextInput } from '@/components/forms/FormTextInput';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { useForm } from '@/hooks/useForm';
import { globalStyles } from '@/theme';
import { Validators } from '@/utils/validators';

export function LoginScreen() {
  const navigation = useNavigation();
  const { signIn } = useAuth();
  const { loading, run } = useAsyncAction();
  const { values, errors, setField, validate } = useForm(
    { email: '', password: '' },
    {
      email: [Validators.required('Informe o e-mail.'), Validators.email()],
      password: [Validators.required('Informe a senha.')],
    },
  );

  const submit = () => {
    if (validate()) void run(() => signIn(values.email.trim(), values.password));
  };

  return (
    <AuthLayout title="Entrar" subtitle="Acesse para importar e acompanhar suas rotas.">
      <View style={globalStyles.gapSm}>
        <FormTextInput
          label="E-mail"
          icon="email-outline"
          keyboardType="email-address"
          autoCapitalize="none"
          value={values.email}
          onChangeText={(text) => setField('email', text)}
          error={errors.email}
        />
        <FormTextInput
          label="Senha"
          icon="lock-outline"
          secureTextEntry
          value={values.password}
          onChangeText={(text) => setField('password', text)}
          error={errors.password}
          onSubmitEditing={submit}
        />
        <Button
          mode="text"
          compact
          style={styles.forgot}
          onPress={() => navigation.navigate('ForgotPassword', { email: values.email.trim() || undefined })}
        >
          Esqueci minha senha
        </Button>
        <Button mode="contained" onPress={submit} loading={loading} disabled={loading}>
          Entrar
        </Button>
        <Button mode="text" onPress={() => navigation.navigate('Register')}>
          Criar conta
        </Button>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  forgot: { alignSelf: 'flex-end' },
});
