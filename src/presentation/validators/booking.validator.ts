import { z } from 'zod';

export const CreateBookingSchema = z.object({
  body: z.object({
    serviceId: z.string().min(1, 'Service ID is required'),
    fromDate: z.coerce.date().optional(),
    toDate: z.coerce.date().optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
  }).refine(data => (data.fromDate && data.toDate) || (data.startDate && data.endDate), {
    message: 'Either fromDate/toDate or startDate/endDate must be provided',
    path: ['fromDate']
  }),
});