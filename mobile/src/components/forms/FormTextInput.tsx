import { View } from 'react-native';
import { HelperText, TextInput, type TextInputProps } from 'react-native-paper';

type FormTextInputProps = Omit<TextInputProps, 'error' | 'mode'> & {
  error?: string;
  icon?: string;
};

export function FormTextInput({ error, icon, ...props }: FormTextInputProps) {
  return (
    <View>
      <TextInput mode="outlined" error={Boolean(error)} left={icon ? <TextInput.Icon icon={icon} /> : undefined} {...props} />
      {error ? (
        <HelperText type="error" visible padding="none">
          {error}
        </HelperText>
      ) : null}
    </View>
  );
}
