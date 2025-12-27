import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

// Максимальний розмір файлу: 5MB
const MAX_FILE_SIZE = 5 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    // Тільки адмін та модератор можуть завантажувати зображення
    if (!session || (session.user.role !== 'admin' && session.user.role !== 'moderator')) {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json(
        { success: false, message: 'Файл не знайдено' },
        { status: 400 }
      )
    }

    // Перевірка типу файлу
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { success: false, message: 'Невірний тип файлу. Дозволені: JPEG, PNG, WebP' },
        { status: 400 }
      )
    }

    // Перевірка розміру файлу
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, message: 'Файл занадто великий. Максимум 5MB' },
        { status: 400 }
      )
    }

    // Створюємо папку для зображень, якщо її немає
    const uploadsDir = join(process.cwd(), 'public', 'uploads', 'products')
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true })
    }

    // Генеруємо унікальне ім'я файлу
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 15)
    const fileExtension = file.name.split('.').pop()
    const fileName = `${timestamp}-${randomString}.${fileExtension}`

    // Зберігаємо файл
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const filePath = join(uploadsDir, fileName)

    await writeFile(filePath, buffer)

    // Повертаємо URL зображення
    const imageUrl = `/uploads/products/${fileName}`

    return NextResponse.json(
      {
        success: true,
        message: 'Зображення успішно завантажено',
        data: {
          url: imageUrl,
          fileName: fileName,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Image upload error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при завантаженні зображення',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

