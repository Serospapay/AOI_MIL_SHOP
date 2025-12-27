import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import User from '@/lib/db/models/User'
import connectDB from '@/lib/db/mongoose'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const updateUserSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  email: z.string().email().optional(),
  role: z.enum(['admin', 'moderator', 'user']).optional(),
  password: z.string().min(6).optional(),
})

// Отримання одного користувача (тільки адмін)
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    await connectDB()

    const user = await User.findById(params.id).select('-password').lean()

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Користувача не знайдено' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { success: true, data: user },
      { status: 200 }
    )
  } catch (error) {
    console.error('User fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при отриманні користувача',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Оновлення користувача (тільки адмін)
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validationResult = updateUserSchema.safeParse(body)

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

    const updateData: any = { ...validationResult.data }

    // Якщо оновлюється email, перевіряємо чи він не зайнятий
    if (updateData.email) {
      const existingUser = await User.findOne({
        email: updateData.email.toLowerCase(),
        _id: { $ne: params.id },
      })

      if (existingUser) {
        return NextResponse.json(
          { success: false, message: 'Користувач з таким email вже існує' },
          { status: 400 }
        )
      }

      updateData.email = updateData.email.toLowerCase()
    }

    // Якщо оновлюється пароль, хешуємо його
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 12)
    }

    const user = await User.findByIdAndUpdate(params.id, updateData, {
      new: true,
      runValidators: true,
    }).select('-password')

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Користувача не знайдено' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Користувача успішно оновлено',
        data: user,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('User update error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при оновленні користувача',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Видалення користувача (тільки адмін)
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    await connectDB()

    // Не дозволяємо видаляти самого себе
    if (params.id === session.user.id) {
      return NextResponse.json(
        { success: false, message: 'Не можна видалити самого себе' },
        { status: 400 }
      )
    }

    const user = await User.findByIdAndDelete(params.id)

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Користувача не знайдено' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Користувача успішно видалено',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('User delete error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при видаленні користувача',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

