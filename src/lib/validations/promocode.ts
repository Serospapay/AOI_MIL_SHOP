import { z } from 'zod'

export const createPromoCodeSchema = z.object({
  code: z
    .string()
    .min(3, 'Код має бути мінімум 3 символи')
    .max(50, 'Код має бути максимум 50 символів')
    .regex(/^[A-Z0-9]+$/, 'Код може містити тільки великі літери та цифри'),
  discountType: z.enum(['percentage', 'fixed'], {
    errorMap: () => ({ message: 'Невірний тип знижки' }),
  }),
  value: z
    .number()
    .min(0, 'Значення не може бути від\'ємним')
    .max(100, 'Відсоток не може перевищувати 100'),
  minPurchaseAmount: z.number().min(0).optional(),
  maxDiscountAmount: z.number().min(0).optional(),
  expiryDate: z.coerce.date().optional(),
  usageLimit: z.number().int().min(0).optional(),
  isActive: z.boolean().optional().default(true),
})

export const validatePromoCodeSchema = z.object({
  code: z.string().min(1, 'Введіть промокод'),
  purchaseAmount: z.number().min(0, 'Сума покупки не може бути від\'ємною'),
})

export const updatePromoCodeSchema = createPromoCodeSchema.partial()

export type CreatePromoCodeInput = z.infer<typeof createPromoCodeSchema>
export type ValidatePromoCodeInput = z.infer<typeof validatePromoCodeSchema>
export type UpdatePromoCodeInput = z.infer<typeof updatePromoCodeSchema>

