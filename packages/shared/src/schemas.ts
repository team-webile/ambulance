import { z } from 'zod';

// Client-side form rules. They mirror the API's rules so users see errors before submitting;
// the API stays the final judge.

const password = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .regex(/[A-Za-z]/, 'Include at least one letter.')
  .regex(/\d/, 'Include at least one number.');

const email = z.string().trim().toLowerCase().email('Enter a valid email address.');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.'),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, 'Enter your name.').max(255),
    email,
    phone: z.string().trim().min(1, 'Enter your phone number.').max(32),
    password,
    password_confirmation: z.string(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'Passwords do not match.',
    path: ['password_confirmation'],
  });

export const forgotPasswordSchema = z.object({ email });

export const profileSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(255),
  email,
  phone: z.string().trim().min(1, 'Enter your phone number.').max(32),
});

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, 'Enter your current password.'),
    password,
    password_confirmation: z.string(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'Passwords do not match.',
    path: ['password_confirmation'],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
