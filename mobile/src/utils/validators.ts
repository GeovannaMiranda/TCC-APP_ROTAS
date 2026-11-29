export type Validator = (value: string) => string | null;
export type Rules<K extends string> = Partial<Record<K, Validator[]>>;
export type FieldErrors<K extends string> = Partial<Record<K, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const Validators = {
  required:
    (message = 'Campo obrigatório.'): Validator =>
    (value) =>
      value.trim() ? null : message,
  email:
    (message = 'E-mail inválido.'): Validator =>
    (value) =>
      !value || EMAIL_PATTERN.test(value.trim()) ? null : message,
  minLength:
    (length: number, message: string): Validator =>
    (value) =>
      !value || value.length >= length ? null : message,
};

export function validateFields<K extends string>(values: Record<K, string>, rules: Rules<K>): FieldErrors<K> {
  const errors: FieldErrors<K> = {};
  (Object.keys(rules) as K[]).forEach((field) => {
    const message = rules[field]?.map((rule) => rule(values[field])).find(Boolean);
    if (message) errors[field] = message;
  });
  return errors;
}

export function compact<T extends Record<string, string>>(values: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value.trim()),
  ) as Partial<T>;
}
