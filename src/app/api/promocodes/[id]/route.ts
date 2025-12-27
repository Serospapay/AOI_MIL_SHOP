import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import PromoCode from '@/lib/db/models/PromoCode'
import connectDB from '@/lib/db/mongoose'
import { updatePromoCodeSchema } from '@/lib/validations/promocode'
import type { UpdatePromoCodeInput } from '@/lib/validations/promocode'

// Отримання одного промокоду
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    await connectDB()

    const promoCode = await PromoCode.findById(params.id).lean()

    if (!promoCode) {
      return NextResponse.json(
        { success: false, message: 'Промокод не знайдено' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { success: true, data: promoCode },
      { status: 200 }
    )
  } catch (error) {
    console.error('Promo code fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при отриманні промокоду',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Оновлення промокоду
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validationResult = updatePromoCodeSchema.safeParse(body)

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

    const updateData: any = { ...validationResult.data }
    if (updateData.code) {
      updateData.code = updateData.code.toUpperCase().trim()
    }

    const promoCode = await PromoCode.findByIdAndUpdate(
      params.id,
      updateData,
      { new: true, runValidators: true }
    )

    if (!promoCode) {
      return NextResponse.json(
        { success: false, message: 'Промокод не знайдено' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Промокод успішно оновлено',
        data: promoCode,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Promo code update error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при оновленні промокоду',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Видалення промокоду
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    await connectDB()

    const promoCode = await PromoCode.findByIdAndDelete(params.id)

    if (!promoCode) {
      return NextResponse.json(
        { success: false, message: 'Промокод не знайдено' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Промокод успішно видалено',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Promo code delete error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при видаленні промокоду',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

