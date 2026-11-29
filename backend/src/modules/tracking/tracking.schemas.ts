import { z } from 'zod';

export const trackingTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{16,64}$/, 'Link de acompanhamento inválido.');

export const customerResponseSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('leave_with_neighbor'),
    neighbor: z.string().trim().min(2, 'Informe com qual vizinho deixar.').max(120, 'Texto muito longo.'),
  }),
  z.object({ type: z.literal('return_package') }),
]);

export type CustomerResponseInput = z.infer<typeof customerResponseSchema>;
