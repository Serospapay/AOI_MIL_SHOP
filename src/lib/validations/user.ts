import { z } from 'zod'

export const registerSchema = z.object({
  email: z
    .string()
    .email('Невірний формат email')
    .min(5, 'Email має бути мінімум 5 символів')
    .max(100, 'Email має бути максимум 100 символів'),
  password: z
    .string()
    .min(6, 'Пароль має бути мінімум 6 символів')
    .max(100, 'Пароль має бути максимум 100 символів')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Пароль має містити принаймні одну велику літеру, одну малу літеру та одну цифру'
    ),
  name: z
    .string()
    .min(2, 'Ім\'я має бути мінімум 2 символи')
    .max(50, 'Ім\'я має бути максимум 50 символів')
    .optional(),
})

export const loginSchema = z.object({
  email: z.string().email('Невірний формат email'),
  password: z.string().min(1, 'Пароль обов\'язковий'),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>

