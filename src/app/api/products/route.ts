import { NextResponse } from 'next/server'
import Product from '@/lib/db/models/Product'
import connectDB from '@/lib/db/mongoose'
import { productQuerySchema } from '@/lib/validations/product'
import type { ProductQueryInput } from '@/lib/validations/product'

export async function GET(request: Request) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const queryParams: Record<string, string | undefined> = {}
    
    searchParams.forEach((value, key) => {
      queryParams[key] = value
    })

    // Валідація параметрів
    const validationResult = productQuerySchema.safeParse(queryParams)
    
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }

    const {
      category,
      minPrice,
      maxPrice,
      camouflage,
      inStock,
      search,
      page = 1,
      limit = 12,
      sortBy = 'newest',
    } = validationResult.data

    // Побудова фільтрів
    const filters: Record<string, unknown> = {
      isActive: true,
    }

    if (category) {
      filters.category = category
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {}
      if (minPrice !== undefined) priceFilter.$gte = minPrice
      if (maxPrice !== undefined) priceFilter.$lte = maxPrice
      filters.price = priceFilter
    }

    if (camouflage) {
      filters.camouflage = camouflage
    }

    if (inStock) {
      filters.stock = { $gt: 0 }
    }

    // Текстовий пошук
    if (search) {
      filters.$text = { $search: search }
    }

    // Сортування
    let sort: Record<string, 1 | -1> = { createdAt: -1 }
    switch (sortBy) {
      case 'price-asc':
        sort = { price: 1 }
        break
      case 'price-desc':
        sort = { price: -1 }
        break
      case 'newest':
        sort = { createdAt: -1 }
        break
      case 'rating':
        sort = { averageRating: -1, createdAt: -1 }
        break
    }

    // Підрахунок загальної кількості
    const total = await Product.countDocuments(filters)

    // Отримання товарів
    const products = await Product.find(filters)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()

    return NextResponse.json(
      {
        success: true,
        data: products,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Products fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при отриманні товарів',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

