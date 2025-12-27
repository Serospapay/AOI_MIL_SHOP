import { NextResponse } from 'next/server'
import Product from '@/lib/db/models/Product'
import connectDB from '@/lib/db/mongoose'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    const { id } = await params

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Product ID is required' },
        { status: 400 }
      )
    }

    // Отримуємо поточний товар
    const currentProduct = await Product.findById(id).lean()
    
    if (!currentProduct) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      )
    }

    // Знаходимо схожі товари за категорією та камуфляжем
    const similarFilters: Record<string, unknown> = {
      _id: { $ne: id }, // Виключаємо поточний товар
      isActive: true,
    }

    // Пріоритет: спочатку за категорією та камуфляжем, потім тільки за категорією
    const similarProducts = await Product.find({
      ...similarFilters,
      $or: [
        {
          category: currentProduct.category,
          camouflage: currentProduct.camouflage,
        },
        {
          category: currentProduct.category,
        },
      ],
    })
      .sort({ averageRating: -1, createdAt: -1 })
      .limit(6)
      .lean()

    const serializedProducts = similarProducts.map((product: any) => ({
      _id: String(product._id),
      name: product.name || '',
      description: product.description || '',
      price: product.price || 0,
      category: product.category,
      images: Array.isArray(product.images) ? product.images : [],
      variants: Array.isArray(product.variants) ? product.variants.map((v: any) => ({
        size: v.size,
        color: v.color,
        camouflage: v.camouflage,
        stock: v.stock || 0,
      })) : [],
      stock: product.stock || 0,
      camouflage: product.camouflage,
      specifications: product.specifications || {},
      averageRating: product.averageRating || 0,
      reviewCount: product.reviewCount || 0,
      isActive: product.isActive !== false,
      createdAt: product.createdAt ? new Date(product.createdAt) : new Date(),
      updatedAt: product.updatedAt ? new Date(product.updatedAt) : new Date(),
    }))

    return NextResponse.json({
      success: true,
      data: serializedProducts,
    })
  } catch (error) {
    console.error('Error fetching similar products:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch similar products',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

