import { NextResponse } from 'next/server'
import Order from '@/lib/db/models/Order'
import connectDB from '@/lib/db/mongoose'

export async function GET(
  request: Request,
  { params }: { params: { orderNumber: string } }
) {
  try {
    await connectDB()

    const order = await Order.findOne({ orderNumber: params.orderNumber }).lean()

    if (!order) {
      return NextResponse.json(
        { success: false, message: 'Замовлення не знайдено' },
        { status: 404 }
      )
    }

    // Повертаємо тільки публічну інформацію
    return NextResponse.json(
      {
        success: true,
        data: {
          orderNumber: order.orderNumber,
          orderStatus: order.orderStatus,
          trackingNumber: order.trackingNumber,
          createdAt: order.createdAt,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Order tracking error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при відстеженні замовлення',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

