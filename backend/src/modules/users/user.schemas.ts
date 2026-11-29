import { z } from 'zod';

const fields = {
  name: z.string().trim().min(3, 'Informe o nome completo.'),
  email: z.string().trim().toLowerCase().email('E-mail inválido.'),
  password: z.string().min(6, 'A senha deve ter ao menos 6 caracteres.'),
  phone: z.string().trim().max(20, 'Telefone muito longo.').optional(),
  vehicle: z.string().trim().max(60, 'Descrição do veículo muito longa.').optional(),
};

export const registerSchema = z.object(fields);
export const updateProfileSchema = z.object(fields).partial();
export const loginSchema = z.object({
  email: fields.email,
  password: z.string().min(1, 'Informe a senha.'),
});

export const forgotPasswordSchema = z.object({ email: fields.email });
export const resetPasswordSchema = z.object({
  email: fields.email,
  code: z.string().trim().regex(/^\d{6}$/, 'O código deve ter 6 dígitos.'),
  password: fields.password,
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
