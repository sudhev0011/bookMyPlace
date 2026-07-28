import { z } from 'zod';

const LocationValidation = z.object({
  address: z.string().min(1, 'Address is required'),
  district: z.string().min(1, 'District is required'),
  municipality: z.string().min(1, 'Municipality is required'),
  pincode: z.string().min(4, 'Pincode is required'),
});

const AvailabilityValidation = z.object({
  from: z.coerce.date({ message: 'From date is required' }),
  to: z.coerce.date({ message: 'To date is required' }),
});

const ContactDetailsValidation = z.object({
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  email: z.string().email('Invalid contact email'),
});

export const CreateServiceSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    categoryId: z.string().min(1, 'Category ID is required'),
    pricePerDay: z.number().positive('Price must be greater than 0'),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    location: LocationValidation,
    availability: z.array(AvailabilityValidation).min(1, 'At least one availability date window is required'),
    contactDetails: ContactDetailsValidation,
  }),
});

export const FilterServiceSchema = z.object({
  query: z.object({
    search: z.string().optional(),
    categoryId: z.string().optional(),
    district: z.string().optional(),
    minPrice: z.coerce.number().optional(),
    maxPrice: z.coerce.number().optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    page: z.coerce.number().positive().optional(),
    limit: z.coerce.number().positive().optional(),
  }),
});