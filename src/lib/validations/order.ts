import { z } from 'zod'

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        name: z.string().min(1),
        price: z.number().min(0),
        quantity: z.number().int().min(1),
        image: z.string().url(),
        variant: z
          .object({
            size: z.string().optional(),
            color: z.string().optional(),
            camouflage: z.string().optional(),
          })
          .optional(),
      })
    )
    .min(1, 'Кошик порожній'),
  subtotal: z.number().min(0),
  discount: z.number().min(0).optional(),
  promoCode: z.string().optional(),
  delivery: z.object({
    city: z.string().min(1, 'Оберіть місто'),
    cityRef: z.string().min(1),
    warehouse: z.string().min(1, 'Оберіть відділення'),
    warehouseRef: z.string().min(1),
    warehouseAddress: z.string().min(1),
    shippingCost: z.number().min(0),
  }),
  customerInfo: z.object({
    name: z.string().min(2, 'Ім\'я має бути мінімум 2 символи'),
    email: z.string().email('Невірний формат email'),
    phone: z
      .string()
      .regex(/^[\d\s\-\+\(\)]+$/, 'Невірний формат телефону')
      .min(10, 'Телефон має бути мінімум 10 символів'),
  }),
  notes: z.string().max(500).optional(),
})

export const updateOrderStatusSchema = z.object({
  orderStatus: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
  trackingNumber: z.string().optional(),
})

export type CreateOrderInput = z.infer<typeof createOrderSchema>
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>

