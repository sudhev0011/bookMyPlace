import { z } from 'zod';

const LocationValidation = z.object({
  addressLine: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  district: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().min(4, 'Pincode is required'),
});

const AvailabilityValidation = z.object({
  isAlwaysAvailable: z.boolean(),
  operatingDays: z.array(z.string()).default([]),
  blackoutDates: z.array(z.coerce.date()).default([]),
});

export const CreateServiceSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    categoryId: z.string().min(1, 'Category ID is required'),
    pricePerDay: z.number().positive('Price must be greater than 0'),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    location: LocationValidation,
    availability: AvailabilityValidation.optional(),
    contactInfo: z.string().min(1, 'Contact info is required'),
  }),
});

export const FilterServiceSchema = z.object({
  query: z.object({
    search: z.string().optional(),
    categoryId: z.string().optional(),
    city: z.string().optional(),
    district: z.string().optional(),
    minPrice: z.coerce.number().optional(),
    maxPrice: z.coerce.number().optional(),
    availableOn: z.coerce.date().optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    page: z.coerce.number().positive().optional(),
    limit: z.coerce.number().positive().optional(),
    as: z.string().optional(),
  }),
});