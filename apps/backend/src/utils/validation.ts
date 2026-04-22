import { z } from 'zod';

// Schema untuk Google Auth
export const GoogleAuthSchema = z.object({
  idToken: z.string().min(10, 'ID token tidak valid'),
});

// Schema untuk Register
export const RegisterSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string()
    .min(8, 'Password minimal 8 karakter')
    .regex(/[A-Z]/, 'Password harus mengandung huruf besar')
    .regex(/[a-z]/, 'Password harus mengandung huruf kecil')
    .regex(/[0-9]/, 'Password harus mengandung angka'),
  name: z.string().min(2, 'Nama minimal 2 karakter').max(100),
  campus_domain: z.string().min(3, 'Domain kampus tidak valid'),
});

// Schema untuk Login
export const LoginSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(1, 'Password diperlukan'),
});

// Helper untuk validasi
export function validate<T>(schema: z.ZodSchema<T>, data: unknown): T {
  return schema.parse(data);
}