import { View } from 'react-native';
import { Button, type TextInputProps } from 'react-native-paper';
import { useForm } from '@/hooks/useForm';
import { globalStyles } from '@/theme';
import type { User, UserPayload } from '@/types/domain';
import { Validators, compact, type Rules } from '@/utils/validators';
import { FormTextInput } from './FormTextInput';

type Field = 'name' | 'email' | 'phone' | 'vehicle' | 'password';

interface FieldConfig {
  name: Field;
  label: string;
  icon: string;
  inputProps?: Partial<Omit<TextInputProps, 'error' | 'label' | 'value' | 'onChangeText'>>;
}

const FIELDS: FieldConfig[] = [
  { name: 'name', label: 'Nome completo', icon: 'account-outline', inputProps: { autoCapitalize: 'words' } },
  { name: 'email', label: 'E-mail', icon: 'email-outline', inputProps: { keyboardType: 'email-address', autoCapitalize: 'none' } },
  { name: 'phone', label: 'Telefone (opcional)', icon: 'phone-outline', inputProps: { keyboardType: 'phone-pad' } },
  { name: 'vehicle', label: 'Veículo (opcional)', icon: 'car-outline' },
  { name: 'password', label: 'Senha', icon: 'lock-outline', inputProps: { secureTextEntry: true, autoCapitalize: 'none' } },
];

const passwordLength = Validators.minLength(6, 'A senha deve ter ao menos 6 caracteres.');

const RULES: Record<'create' | 'edit', Rules<Field>> = {
  create: {
    name: [Validators.required('Informe seu nome.'), Validators.minLength(3, 'Informe o nome completo.')],
    email: [Validators.required('Informe o e-mail.'), Validators.email()],
    password: [Validators.required('Crie uma senha.'), passwordLength],
  },
  edit: {
    name: [Validators.required('Informe seu nome.'), Validators.minLength(3, 'Informe o nome completo.')],
    email: [Validators.required('Informe o e-mail.'), Validators.email()],
    password: [passwordLength],
  },
};

interface UserFormProps {
  mode: 'create' | 'edit';
  initialUser?: User | null;
  submitLabel: string;
  loading?: boolean;
  onSubmit(payload: UserPayload): void;
}

export function UserForm({ mode, initialUser, submitLabel, loading, onSubmit }: UserFormProps) {
  const { values, errors, setField, validate } = useForm<Field>(
    {
      name: initialUser?.name ?? '',
      email: initialUser?.email ?? '',
      phone: initialUser?.phone ?? '',
      vehicle: initialUser?.vehicle ?? '',
      password: '',
    },
    RULES[mode],
  );

  const submit = () => {
    if (validate()) onSubmit(compact(values) as UserPayload);
  };

  return (
    <View style={globalStyles.gapSm}>
      {FIELDS.map(({ name, label, icon, inputProps }) => (
        <FormTextInput
          key={name}
          {...inputProps}
          label={mode === 'edit' && name === 'password' ? 'Nova senha (deixe em branco para manter)' : label}
          icon={icon}
          value={values[name]}
          onChangeText={(text) => setField(name, text)}
          error={errors[name]}
        />
      ))}
      <Button mode="contained" onPress={submit} loading={loading} disabled={loading}>
        {submitLabel}
      </Button>
    </View>
  );
}
