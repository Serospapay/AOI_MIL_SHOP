import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { registerSchema } from '@/lib/validations/user'
import User from '@/lib/db/models/User'
import connectDB from '@/lib/db/mongoose'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // Валідація даних
    const validationResult = registerSchema.safeParse(body)
    
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          success: false, 
          errors: validationResult.error.flatten().fieldErrors 
        },
        { status: 400 }
      )
    }

    const { email, password, name } = validationResult.data

    await connectDB()

    // Перевірка чи користувач вже існує
    const existingUser = await User.findOne({ email: email.toLowerCase() })
    
    if (existingUser) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Користувач з таким email вже існує' 
        },
        { status: 400 }
      )
    }

    // Хешування пароля
    const hashedPassword = await bcrypt.hash(password, 12)

    // Створення користувача
    const user = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      name: name || undefined,
      role: 'user',
    })

    return NextResponse.json(
      { 
        success: true, 
        message: 'Користувача успішно створено',
        user: {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
        }
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: 'Помилка при реєстрації',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

