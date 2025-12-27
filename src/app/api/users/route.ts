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

// Отримання всіх користувачів (тільки адмін)
export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    await connectDB()

    const users = await User.find()
      .select('-password') // Не повертаємо паролі
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json(
      {
        success: true,
        data: users,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Users fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при отриманні користувачів',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Створення користувача (тільки адмін)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validationResult = z
      .object({
        email: z.string().email(),
        password: z.string().min(6),
        name: z.string().min(1).max(200).optional(),
        role: z.enum(['admin', 'moderator', 'user']).default('user'),
      })
      .safeParse(body)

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

    // Перевірка чи користувач вже існує
    const existingUser = await User.findOne({
      email: validationResult.data.email.toLowerCase(),
    })

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: 'Користувач з таким email вже існує' },
        { status: 400 }
      )
    }

    // Хешування пароля
    const hashedPassword = await bcrypt.hash(validationResult.data.password, 12)

    // Створення користувача
    const user = await User.create({
      email: validationResult.data.email.toLowerCase(),
      password: hashedPassword,
      name: validationResult.data.name,
      role: validationResult.data.role,
    })

    const userResponse = user.toObject()
    const { password, ...userWithoutPassword } = userResponse

    return NextResponse.json(
      {
        success: true,
        message: 'Користувача успішно створено',
        data: userWithoutPassword,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('User creation error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при створенні користувача',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

