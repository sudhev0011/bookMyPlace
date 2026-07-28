import { z } from 'zod';

export const RegisterSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    email: z.string().trim().email('Invalid email address'),
    password: z.string().trim().min(6, 'Password must be at least 6 characters'),
  }),
});

export const LoginSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Invalid email address'),
    password: z.string().trim().min(1, 'Password is required'),
  }),
});