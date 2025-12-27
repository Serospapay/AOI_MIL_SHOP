import { NextResponse } from 'next/server'
import { novaPoshtaClient } from '@/lib/nova-poshta/client'
import { z } from 'zod'

const calculateShippingSchema = z.object({
  citySender: z.string().min(1, 'Необхідно вказати місто відправника'),
  cityRecipient: z.string().min(1, 'Необхідно вказати місто отримувача'),
  weight: z.coerce.number().min(0.1, 'Вага має бути мінімум 0.1 кг'),
  cost: z.coerce.number().min(0, 'Вартість не може бути від\'ємною'),
  serviceType: z.string().optional(),
  cargoType: z.string().optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validationResult = calculateShippingSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }

    const shippingCost = await novaPoshtaClient.calculateShippingCost(
      validationResult.data
    )

    return NextResponse.json(
      {
        success: true,
        data: shippingCost,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Shipping cost calculation error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при розрахунку вартості доставки',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

