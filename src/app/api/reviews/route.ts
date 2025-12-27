import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import Review from '@/lib/db/models/Review'
import connectDB from '@/lib/db/mongoose'
import { createReviewSchema } from '@/lib/validations/review'
import type { CreateReviewInput } from '@/lib/validations/review'

// Отримання відгуків для товару
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId')

    if (!productId) {
      return NextResponse.json(
        { success: false, message: 'Необхідно вказати productId' },
        { status: 400 }
      )
    }

    await connectDB()

    const reviews = await Review.find({ productId })
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json(
      {
        success: true,
        data: reviews,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Reviews fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при отриманні відгуків',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Створення відгуку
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
    const validationResult = createReviewSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }

    const { productId, rating, comment } = validationResult.data

    await connectDB()

    // Перевірка чи користувач вже залишив відгук для цього товару
    const existingReview = await Review.findOne({
      productId,
      userId: session.user.id,
    })

    if (existingReview) {
      return NextResponse.json(
        { success: false, message: 'Ви вже залишили відгук для цього товару' },
        { status: 400 }
      )
    }

    // Створення відгуку
    const review = await Review.create({
      productId,
      userId: session.user.id,
      userName: session.user.name || session.user.email || 'Користувач',
      userEmail: session.user.email,
      rating,
      comment,
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Відгук успішно додано',
        data: review,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Review creation error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при створенні відгуку',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

