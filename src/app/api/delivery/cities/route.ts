import { NextResponse } from 'next/server'
import { novaPoshtaClient } from '@/lib/nova-poshta/client'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')

    if (!search || search.length < 2) {
      return NextResponse.json(
        {
          success: true,
          data: [],
          message: 'Мінімум 2 символи для пошуку',
        },
        { status: 200 }
      )
    }

    const cities = await novaPoshtaClient.getCities(search)

    // Логування для діагностики
    if (process.env.NODE_ENV === 'development') {
      console.log('[API /delivery/cities] Search:', search)
      console.log('[API /delivery/cities] Found cities:', cities.length)
    }

    return NextResponse.json(
      {
        success: true,
        data: cities,
        count: cities.length,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Cities fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при отриманні міст',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

