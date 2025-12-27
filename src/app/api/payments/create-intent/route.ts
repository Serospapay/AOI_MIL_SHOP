import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { stripe, isStripeEnabled } from '@/lib/stripe/client'
import { z } from 'zod'

const createPaymentIntentSchema = z.object({
  amount: z.number().min(1, 'Сума має бути більше 0'),
  orderId: z.string().min(1, 'Необхідно вказати ID замовлення'),
  currency: z.string().default('uah'),
})

export async function POST(request: Request) {
  try {
    if (!isStripeEnabled() || !stripe) {
      return NextResponse.json(
        {
          success: false,
          message: 'Stripe не налаштовано. Перевірте змінні оточення STRIPE_SECRET_KEY та NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY',
        },
        { status: 503 }
      )
    }

    const session = await getServerSession(authOptions)
    const body = await request.json()
    const validationResult = createPaymentIntentSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }

    const { amount, orderId, currency } = validationResult.data

    // Створюємо Payment Intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Конвертуємо в копійки
      currency: currency.toLowerCase(),
      metadata: {
        orderId,
        userId: session?.user?.id || 'guest',
      },
      automatic_payment_methods: {
        enabled: true,
      },
    })

    return NextResponse.json(
      {
        success: true,
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Payment intent creation error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при створенні платежу',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

