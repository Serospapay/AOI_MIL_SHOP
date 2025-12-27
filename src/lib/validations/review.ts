import { z } from 'zod'

export const createReviewSchema = z.object({
  productId: z.string().min(1, 'Необхідно вказати товар'),
  rating: z
    .number()
    .int('Рейтинг має бути цілим числом')
    .min(1, 'Мінімальний рейтинг - 1')
    .max(5, 'Максимальний рейтинг - 5'),
  comment: z
    .string()
    .min(10, 'Коментар має бути мінімум 10 символів')
    .max(1000, 'Коментар має бути максимум 1000 символів')
    .trim(),
})

export const updateReviewSchema = createReviewSchema.partial().extend({
  rating: z
    .number()
    .int()
    .min(1)
    .max(5)
    .optional(),
  comment: z
    .string()
    .min(10)
    .max(1000)
    .trim()
    .optional(),
})

export type CreateReviewInput = z.infer<typeof createReviewSchema>
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>

