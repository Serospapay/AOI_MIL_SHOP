import { NextResponse } from 'next/server'
import PromoCode from '@/lib/db/models/PromoCode'
import connectDB from '@/lib/db/mongoose'
import { validatePromoCodeSchema } from '@/lib/validations/promocode'
import type { ValidatePromoCodeInput } from '@/lib/validations/promocode'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validationResult = validatePromoCodeSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }

    const { code, purchaseAmount } = validationResult.data

    await connectDB()

    const promoCode = await PromoCode.findOne({
      code: code.toUpperCase().trim(),
    })

    if (!promoCode) {
      return NextResponse.json(
        {
          success: false,
          valid: false,
          message: 'Промокод не знайдено',
        },
        { status: 200 }
      )
    }

    // Перевірка валідності
    const validation = (promoCode as any).isValid(purchaseAmount)

    if (!validation.valid) {
      return NextResponse.json(
        {
          success: true,
          valid: false,
          message: validation.message,
        },
        { status: 200 }
      )
    }

    // Розрахунок знижки
    const discount = (promoCode as any).calculateDiscount(purchaseAmount)
    const finalAmount = purchaseAmount - discount

    return NextResponse.json(
      {
        success: true,
        valid: true,
        discount,
        finalAmount,
        promoCode: {
          _id: promoCode._id.toString(),
          code: promoCode.code,
          discountType: promoCode.discountType,
          value: promoCode.value,
          minPurchaseAmount: promoCode.minPurchaseAmount,
          maxDiscountAmount: promoCode.maxDiscountAmount,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Promo code validation error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при валідації промокоду',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

