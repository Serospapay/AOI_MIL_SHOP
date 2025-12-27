import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import Wishlist from '@/lib/db/models/Wishlist'
import connectDB from '@/lib/db/mongoose'

// Отримання wishlist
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

    let wishlist = await Wishlist.findOne({ userId: session.user.id })

    if (!wishlist) {
      wishlist = await Wishlist.create({
        userId: session.user.id,
        items: [],
      })
    }

    return NextResponse.json(
      {
        success: true,
        data: wishlist.items,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Wishlist fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при отриманні wishlist',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Додавання товару в wishlist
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
    const { productId, name, price, image } = body

    if (!productId || !name || !price || !image) {
      return NextResponse.json(
        { success: false, message: 'Недостатньо даних' },
        { status: 400 }
      )
    }

    await connectDB()

    let wishlist = await Wishlist.findOne({ userId: session.user.id })

    if (!wishlist) {
      wishlist = await Wishlist.create({
        userId: session.user.id,
        items: [],
      })
    }

    // Перевірка чи товар вже є в wishlist
    const existingItem = wishlist.items.find(
      (item) => item.productId.toString() === productId
    )

    if (existingItem) {
      return NextResponse.json(
        { success: false, message: 'Товар вже в wishlist' },
        { status: 400 }
      )
    }

    wishlist.items.push({
      productId: productId as any,
      name,
      price,
      image,
    })

    await wishlist.save()

    return NextResponse.json(
      {
        success: true,
        data: wishlist.items,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Wishlist add item error:', error)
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

// Видалення товару з wishlist
export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Необхідна авторизація' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { productId } = body

    if (!productId) {
      return NextResponse.json(
        { success: false, message: 'Не вказано productId' },
        { status: 400 }
      )
    }

    await connectDB()

    const wishlist = await Wishlist.findOne({ userId: session.user.id })

    if (!wishlist) {
      return NextResponse.json(
        { success: false, message: 'Wishlist не знайдено' },
        { status: 404 }
      )
    }

    wishlist.items = wishlist.items.filter(
      (item) => item.productId.toString() !== productId
    )

    await wishlist.save()

    return NextResponse.json(
      {
        success: true,
        data: wishlist.items,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Wishlist remove item error:', error)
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

