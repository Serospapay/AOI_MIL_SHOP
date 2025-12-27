import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import Product from '@/lib/db/models/Product'
import connectDB from '@/lib/db/mongoose'
import { createProductSchema } from '@/lib/validations/product'
import type { CreateProductInput } from '@/lib/validations/product'

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу. Тільки адміністратор може створювати товари.' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validationResult = createProductSchema.safeParse(body)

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

    const product = await Product.create(validationResult.data)

    return NextResponse.json(
      {
        success: true,
        message: 'Товар успішно створено',
        data: product,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Product creation error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при створенні товару',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

