import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import Cart from '@/lib/db/models/Cart'
import connectDB from '@/lib/db/mongoose'

// Оновлення кількості товару
export async function PUT(
  request: Request,
  { params }: { params: { itemId: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Необхідна авторизація' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { quantity } = body

    if (!quantity || quantity < 1) {
      return NextResponse.json(
        { success: false, message: 'Невірна кількість' },
        { status: 400 }
      )
    }

    await connectDB()

    const cart = await Cart.findOne({ userId: session.user.id })

    if (!cart) {
      return NextResponse.json(
        { success: false, message: 'Кошик не знайдено' },
        { status: 404 }
      )
    }

    const item = cart.items.find((i: any) => String(i._id) === params.itemId)
    if (!item) {
      return NextResponse.json(
        { success: false, message: 'Товар не знайдено в кошику' },
        { status: 404 }
      )
    }

    item.quantity = quantity
    cart.total = cart.items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0)
    cart.itemCount = cart.items.reduce((sum: number, item: any) => sum + item.quantity, 0)
    await cart.save()

    return NextResponse.json(
      {
        success: true,
        data: {
          items: cart.items,
          total: cart.total,
          itemCount: cart.itemCount,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Cart item update error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при оновленні товару',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Видалення товару з кошика
export async function DELETE(
  request: Request,
  { params }: { params: { itemId: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Необхідна авторизація' },
        { status: 401 }
      )
    }

    await connectDB()

    const cart = await Cart.findOne({ userId: session.user.id })

    if (!cart) {
      return NextResponse.json(
        { success: false, message: 'Кошик не знайдено' },
        { status: 404 }
      )
    }

    cart.items = cart.items.filter((item: any) => String(item._id) !== params.itemId)
    cart.total = cart.items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0)
    cart.itemCount = cart.items.reduce((sum: number, item: any) => sum + item.quantity, 0)
    await cart.save()

    return NextResponse.json(
      {
        success: true,
        data: {
          items: cart.items,
          total: cart.total,
          itemCount: cart.itemCount,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Cart item delete error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при видаленні товару',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

