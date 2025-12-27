import { z } from 'zod'
import { PRODUCT_CATEGORIES } from '@/lib/constants/categories'
import { CAMOUFLAGE_TYPES } from '@/lib/constants/colors'

const productVariantSchema = z.object({
  size: z.string().optional(),
  color: z.string().optional(),
  camouflage: z.enum(Object.values(CAMOUFLAGE_TYPES) as [string, ...string[]]).optional(),
  stock: z.number().int().min(0, 'Кількість не може бути від\'ємною'),
  price: z.number().min(0, 'Ціна не може бути від\'ємною').optional(),
})

export const createProductSchema = z.object({
  name: z
    .string()
    .min(3, 'Назва має бути мінімум 3 символи')
    .max(200, 'Назва має бути максимум 200 символів'),
  description: z
    .string()
    .min(10, 'Опис має бути мінімум 10 символів')
    .max(5000, 'Опис має бути максимум 5000 символів'),
  price: z
    .number()
    .min(0, 'Ціна не може бути від\'ємною')
    .max(1000000, 'Ціна занадто велика'),
  category: z.enum(Object.values(PRODUCT_CATEGORIES) as [string, ...string[]], {
    errorMap: () => ({ message: 'Невірна категорія' }),
  }),
  images: z
    .array(
      z.string().refine(
        (val) => {
          // Дозволяємо URL або локальні шляхи (починаються з /)
          return val.startsWith('/') || z.string().url().safeParse(val).success
        },
        { message: 'Невірний URL або шлях до зображення' }
      )
    )
    .min(1, 'Додайте принаймні одне зображення')
    .max(10, 'Максимум 10 зображень'),
  variants: z.array(productVariantSchema).optional(),
  stock: z.number().int().min(0, 'Кількість не може бути від\'ємною'),
  camouflage: z.enum(Object.values(CAMOUFLAGE_TYPES) as [string, ...string[]]).optional(),
  specifications: z.record(z.string()).optional(),
  isActive: z.boolean().optional().default(true),
})

export const updateProductSchema = createProductSchema.partial()

export const productQuerySchema = z.object({
  category: z.enum(Object.values(PRODUCT_CATEGORIES) as [string, ...string[]]).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  camouflage: z.enum(Object.values(CAMOUFLAGE_TYPES) as [string, ...string[]]).optional(),
  inStock: z.coerce.boolean().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(12),
  sortBy: z.enum(['price-asc', 'price-desc', 'newest', 'rating']).optional(),
})

export type CreateProductInput = z.infer<typeof createProductSchema>
export type UpdateProductInput = z.infer<typeof updateProductSchema>
export type ProductQueryInput = z.infer<typeof productQuerySchema>

