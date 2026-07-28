import { z } from 'zod';

export const CreateBookingSchema = z.object({
  body: z.object({
    serviceId: z.string().min(1, 'Service ID is required'),
    startDate: z.coerce.date({ message: 'Start date is required' }),
    endDate: z.coerce.date({ message: 'End date is required' }),
  }),
});