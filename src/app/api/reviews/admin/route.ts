import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import Review from '@/lib/db/models/Review'
import connectDB from '@/lib/db/mongoose'
import { checkPermission } from '@/lib/auth/checkPermission'

// Отримання всіх відгуків для адміна/модератора
export async function GET() {
  try {
    const permission = await checkPermission('reviews', 'read')
    
    if (!permission.allowed) {
      return NextResponse.json(
        { success: false, message: 'Доступ заборонено' },
        { status: 403 }
      )
    }

    await connectDB()

    const reviews = await Review.find()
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
    console.error('Admin reviews fetch error:', error)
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

