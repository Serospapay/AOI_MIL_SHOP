import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import Cart from '@/lib/db/models/Cart'
import connectDB from '@/lib/db/mongoose'
import type { CartItem } from '@/types/cart'

// Отримання кошика користувача
export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Необхідна авторизація' },
        { status: 401 }
      )
    }

    await connectDB()

    let cart = await Cart.findOne({ userId: session.user.id })

    if (!cart) {
      cart = await Cart.create({
        userId: session.user.id,
        items: [],
        total: 0,
        itemCount: 0,
      })
    }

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
    console.error('Cart fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при отриманні кошика',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Додавання товару в кошик
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Необхідна авторизація' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { productId, name, price, image, quantity = 1, variant } = body as CartItem & {
      productId: string
    }

    if (!productId || !name || !price || !image) {
      return NextResponse.json(
        { success: false, message: 'Недостатньо даних' },
        { status: 400 }
      )
    }

    await connectDB()

    let cart = await Cart.findOne({ userId: session.user.id })

    if (!cart) {
      cart = await Cart.create({
        userId: session.user.id,
        items: [],
        total: 0,
        itemCount: 0,
      })
    }

    // Перевірка чи товар вже є в кошику
    const existingItemIndex = cart.items.findIndex((item) => {
      if (item.productId.toString() !== productId) return false
      if (!variant && !item.variant) return true
      if (!variant || !item.variant) return false
      return (
        item.variant?.size === variant?.size &&
        item.variant?.color === variant?.color &&
        item.variant?.camouflage === variant?.camouflage
      )
    })

    if (existingItemIndex >= 0) {
      cart.items[existingItemIndex].quantity += quantity
    } else {
      cart.items.push({
        productId: productId as any,
        name,
        price,
        image,
        quantity,
        variant,
      })
    }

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
    console.error('Cart add item error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при додаванні товару',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Оновлення кошика (синхронізація)
export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Необхідна авторизація' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { items } = body as { items: CartItem[] }

    await connectDB()

    let cart = await Cart.findOne({ userId: session.user.id })

    if (!cart) {
      cart = await Cart.create({
        userId: session.user.id,
        items: [],
        total: 0,
        itemCount: 0,
      })
    }

    cart.items = items.map((item) => ({
      productId: item.productId as any,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: item.quantity,
      variant: item.variant,
    }))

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
    console.error('Cart update error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при оновленні кошика',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Очищення кошика
export async function DELETE() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Необхідна авторизація' },
        { status: 401 }
      )
    }

    await connectDB()

    const cart = await Cart.findOneAndUpdate(
      { userId: session.user.id },
      { items: [], total: 0, itemCount: 0 },
      { new: true }
    )

    if (!cart) {
      return NextResponse.json(
        { success: false, message: 'Кошик не знайдено' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Кошик очищено',
        data: {
          items: cart.items,
          total: cart.total,
          itemCount: cart.itemCount,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Cart clear error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при очищенні кошика',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

