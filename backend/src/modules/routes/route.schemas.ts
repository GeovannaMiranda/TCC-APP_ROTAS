import { z } from 'zod';
import { STOP_STATUSES } from './domain/DeliveryRoute';

const latitude = z.coerce.number({ message: 'Latitude inválida.' }).min(-90).max(90);
const longitude = z.coerce.number({ message: 'Longitude inválida.' }).min(-180).max(180);

export const positionSchema = z.object({ lat: latitude, lng: longitude });

export const importRouteSchema = z.object({
  fileBase64: z.string().min(1).optional(),
  fileName: z.string().trim().max(200).optional(),
  originLat: latitude,
  originLng: longitude,
  criterion: z.enum(['distance', 'duration']).default('distance'),
  name: z.string().trim().max(80).optional(),
});

export const listRoutesSchema = z.object({
  status: z.enum(['active', 'finished']).optional(),
});

export const updateStopSchema = z
  .object({
    status: z.enum(STOP_STATUSES),
    failureReason: z.string().trim().max(200).optional(),
  })
  .refine((data) => data.status !== 'failed' || Boolean(data.failureReason), {
    message: 'Informe o motivo da não entrega.',
    path: ['failureReason'],
  });

export type UpdateStopInput = z.infer<typeof updateStopSchema>;
