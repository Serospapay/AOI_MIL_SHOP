import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import Product from '@/lib/db/models/Product'
import connectDB from '@/lib/db/mongoose'
import { createProductSchema, updateProductSchema } from '@/lib/validations/product'
import type { CreateProductInput, UpdateProductInput } from '@/lib/validations/product'

// Отримання одного товару
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()

    const product = await Product.findById(params.id).lean()

    if (!product) {
      return NextResponse.json(
        { success: false, message: 'Товар не знайдено' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { success: true, data: product },
      { status: 200 }
    )
  } catch (error) {
    console.error('Product fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при отриманні товару',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Оновлення товару (адмін та модератор)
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

    await connectDB()

    const body = await request.json()
    const validationResult = updateProductSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }

    const product = await Product.findByIdAndUpdate(
      params.id,
      validationResult.data,
      { new: true, runValidators: true }
    )

    if (!product) {
      return NextResponse.json(
        { success: false, message: 'Товар не знайдено' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { success: true, data: product },
      { status: 200 }
    )
  } catch (error) {
    console.error('Product update error:', error)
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

// Видалення товару (тільки адмін)
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу. Тільки адміністратор може видаляти товари.' },
        { status: 403 }
      )
    }

    await connectDB()

    const product = await Product.findByIdAndDelete(params.id)

    if (!product) {
      return NextResponse.json(
        { success: false, message: 'Товар не знайдено' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { success: true, message: 'Товар успішно видалено' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Product delete error:', error)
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

