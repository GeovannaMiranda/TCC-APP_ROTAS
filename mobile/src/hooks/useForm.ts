import { useCallback, useState } from 'react';
import { validateFields, type FieldErrors, type Rules } from '@/utils/validators';

export function useForm<K extends string>(initialValues: Record<K, string>, rules: Rules<K>) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FieldErrors<K>>({});

  const setField = useCallback((field: K, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }, []);

  const validate = (): boolean => {
    const found = validateFields(values, rules);
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  return { values, errors, setField, validate };
}
