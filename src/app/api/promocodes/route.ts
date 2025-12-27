import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import PromoCode from '@/lib/db/models/PromoCode'
import connectDB from '@/lib/db/mongoose'
import { createPromoCodeSchema } from '@/lib/validations/promocode'
import type { CreatePromoCodeInput } from '@/lib/validations/promocode'

// Отримання всіх промокодів (тільки адмін)
export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    await connectDB()

    const promoCodes = await PromoCode.find().sort({ createdAt: -1 }).lean()

    return NextResponse.json(
      {
        success: true,
        data: promoCodes,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Promo codes fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при отриманні промокодів',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Створення промокоду (тільки адмін)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validationResult = createPromoCodeSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }

    await connectDB()

    // Перевірка чи промокод вже існує
    const existingCode = await PromoCode.findOne({
      code: validationResult.data.code.toUpperCase().trim(),
    })

    if (existingCode) {
      return NextResponse.json(
        { success: false, message: 'Промокод з таким кодом вже існує' },
        { status: 400 }
      )
    }

    const promoCode = await PromoCode.create({
      ...validationResult.data,
      code: validationResult.data.code.toUpperCase().trim(),
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Промокод успішно створено',
        data: promoCode,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Promo code creation error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при створенні промокоду',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

