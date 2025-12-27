import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import Order from '@/lib/db/models/Order'
import connectDB from '@/lib/db/mongoose'
import { updateOrderStatusSchema } from '@/lib/validations/order'
import type { UpdateOrderStatusInput } from '@/lib/validations/order'

// Отримання одного замовлення
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    await connectDB()

    const order = await Order.findById(params.id).lean()

    if (!order) {
      return NextResponse.json(
        { success: false, message: 'Замовлення не знайдено' },
        { status: 404 }
      )
    }

    // Перевірка доступу
    if (
      session?.user?.role !== 'admin' &&
      session?.user?.role !== 'moderator' &&
      order.userId &&
      order.userId.toString() !== session?.user?.id
    ) {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    return NextResponse.json(
      { success: true, data: order },
      { status: 200 }
    )
  } catch (error) {
    console.error('Order fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при отриманні замовлення',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Оновлення статусу замовлення (адмін та модератор)
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || (session.user.role !== 'admin' && session.user.role !== 'moderator')) {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validationResult = updateOrderStatusSchema.safeParse(body)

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

    const updateData: UpdateOrderStatusInput = validationResult.data
    const order = await Order.findByIdAndUpdate(
      params.id,
      {
        orderStatus: updateData.orderStatus,
        ...(updateData.trackingNumber && { trackingNumber: updateData.trackingNumber }),
      },
      { new: true }
    )

    if (!order) {
      return NextResponse.json(
        { success: false, message: 'Замовлення не знайдено' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Статус замовлення оновлено',
        data: order,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Order update error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при оновленні замовлення',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

