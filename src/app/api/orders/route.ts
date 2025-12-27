import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import Order from '@/lib/db/models/Order'
import connectDB from '@/lib/db/mongoose'
import { createOrderSchema } from '@/lib/validations/order'
import type { CreateOrderInput } from '@/lib/validations/order'

// Отримання замовлень користувача або всіх (для адміна)
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    await connectDB()

    let orders

    if (session?.user?.role === 'admin' || session?.user?.role === 'moderator') {
      // Адмін та модератор бачать всі замовлення
      orders = await Order.find()
        .sort({ createdAt: -1 })
        .limit(100)
        .lean()
    } else if (session?.user?.id) {
      // Користувач бачить тільки свої замовлення
      orders = await Order.find({ userId: session.user.id })
        .sort({ createdAt: -1 })
        .lean()
    } else if (userId) {
      // Для неавторизованих користувачів (за номером замовлення)
      orders = await Order.find({ orderNumber: userId }).lean()
    } else {
      return NextResponse.json(
        { success: false, message: 'Необхідна авторизація' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        data: orders,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Orders fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при отриманні замовлень',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Створення замовлення
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    const body = await request.json()
    const validationResult = createOrderSchema.safeParse(body)

    if (!validationResult.success) {
      console.error('Order validation errors:', validationResult.error.flatten().fieldErrors)
      console.error('Order data received:', JSON.stringify(body, null, 2))
      
      return NextResponse.json(
        {
          success: false,
          message: 'Помилка валідації даних замовлення',
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }

    await connectDB()

    const orderData: CreateOrderInput = validationResult.data
    const total = orderData.subtotal - (orderData.discount || 0) + orderData.delivery.shippingCost

    // Генеруємо номер замовлення
    const count = await Order.countDocuments()
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const orderNumber = `MS-${date}-${String(count + 1).padStart(6, '0')}`

    const order = await Order.create({
      ...orderData,
      orderNumber, // Додаємо згенерований номер замовлення
      userId: session?.user?.id || undefined,
      total,
      items: orderData.items.map((item) => ({
        ...item,
        productId: item.productId as any,
      })),
    })

    // Якщо використано промокод, збільшуємо лічильник використань
    if (orderData.promoCode) {
      const PromoCode = (await import('@/lib/db/models/PromoCode')).default
      const promoCode = await PromoCode.findOne({ code: orderData.promoCode.toUpperCase() })
      if (promoCode) {
        promoCode.usedCount = (promoCode.usedCount || 0) + 1
        await promoCode.save()
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Замовлення успішно створено',
        data: order,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Order creation error:', error)
    
    // Детальне логування помилки
    if (error instanceof Error) {
      console.error('Error name:', error.name)
      console.error('Error message:', error.message)
      console.error('Error stack:', error.stack)
    }
    
    // Якщо це помилка валідації MongoDB
    if (error && typeof error === 'object' && 'errors' in error) {
      const mongooseError = error as any
      const fieldErrors: Record<string, string[]> = {}
      
      if (mongooseError.errors) {
        Object.keys(mongooseError.errors).forEach((key) => {
          fieldErrors[key] = [mongooseError.errors[key].message]
        })
      }
      
      return NextResponse.json(
        {
          success: false,
          message: 'Помилка валідації даних замовлення',
          error: mongooseError.message || 'Validation error',
          errors: fieldErrors,
        },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при створенні замовлення',
        error: error instanceof Error ? error.message : 'Unknown error',
        details: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.stack : String(error)) : undefined,
      },
      { status: 500 }
    )
  }
}

