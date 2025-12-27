import { NextResponse } from 'next/server'
import { novaPoshtaClient } from '@/lib/nova-poshta/client'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const cityRef = searchParams.get('cityRef')
    const cityName = searchParams.get('cityName')
    const warehouseType = searchParams.get('warehouseType')

    if (!cityRef && !cityName) {
      return NextResponse.json(
        {
          success: false,
          message: 'Необхідно вказати cityRef або cityName',
        },
        { status: 400 }
      )
    }

    const warehouses = await novaPoshtaClient.getWarehouses(
      cityRef || undefined,
      cityName || undefined,
      warehouseType || undefined
    )

    return NextResponse.json(
      {
        success: true,
        data: warehouses,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Warehouses fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при отриманні відділень',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

