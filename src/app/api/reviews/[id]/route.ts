import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import Review from '@/lib/db/models/Review'
import connectDB from '@/lib/db/mongoose'
import { updateReviewSchema } from '@/lib/validations/review'
import type { UpdateReviewInput } from '@/lib/validations/review'

// Отримання одного відгуку
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()

    const review = await Review.findById(params.id).lean()

    if (!review) {
      return NextResponse.json(
        { success: false, message: 'Відгук не знайдено' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { success: true, data: review },
      { status: 200 }
    )
  } catch (error) {
    console.error('Review fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при отриманні відгуку',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Оновлення відгуку
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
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
    const validationResult = updateReviewSchema.safeParse(body)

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

    const review = await Review.findById(params.id)

    if (!review) {
      return NextResponse.json(
        { success: false, message: 'Відгук не знайдено' },
        { status: 404 }
      )
    }

    // Перевірка чи користувач має право редагувати цей відгук
    if (
      review.userId.toString() !== session.user.id &&
      session.user.role !== 'admin' &&
      session.user.role !== 'moderator'
    ) {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    // Оновлення відгуку
    if (validationResult.data.rating !== undefined) {
      review.rating = validationResult.data.rating
    }
    if (validationResult.data.comment !== undefined) {
      review.comment = validationResult.data.comment
    }

    await review.save()

    return NextResponse.json(
      {
        success: true,
        message: 'Відгук успішно оновлено',
        data: review,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Review update error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при оновленні відгуку',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Видалення відгуку
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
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

    const review = await Review.findById(params.id)

    if (!review) {
      return NextResponse.json(
        { success: false, message: 'Відгук не знайдено' },
        { status: 404 }
      )
    }

    // Перевірка чи користувач має право видалити цей відгук
    if (
      review.userId.toString() !== session.user.id &&
      session.user.role !== 'admin' &&
      session.user.role !== 'moderator'
    ) {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    await Review.findByIdAndDelete(params.id)

    return NextResponse.json(
      {
        success: true,
        message: 'Відгук успішно видалено',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Review delete error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при видаленні відгуку',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

