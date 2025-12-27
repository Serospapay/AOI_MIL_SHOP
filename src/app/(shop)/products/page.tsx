import { Suspense } from 'react'
import Header from '@/components/layout/Header'
import ProductCard from '@/components/product/ProductCard'
import ProductFilters from '@/components/product/ProductFilters'
import Product from '@/lib/db/models/Product'
import connectDB from '@/lib/db/mongoose'
import type { Product as ProductType } from '@/types/product'

async function getProducts(searchParams: Record<string, string | undefined>): Promise<{
  success: boolean
  data: ProductType[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  } | null
}> {
  try {
    await connectDB()

    const page = parseInt(searchParams.page || '1', 10)
    const limit = parseInt(searchParams.limit || '12', 10)
    const category = searchParams.category
    const minPrice = searchParams.minPrice ? parseFloat(searchParams.minPrice) : undefined
    const maxPrice = searchParams.maxPrice ? parseFloat(searchParams.maxPrice) : undefined
    const camouflage = searchParams.camouflage
    const inStock = searchParams.inStock === 'true'
    const search = searchParams.search
    const sortBy = searchParams.sortBy || 'newest'

    const filters: Record<string, unknown> = {
      isActive: true,
    }

    if (category) filters.category = category
    if (camouflage) filters.camouflage = camouflage
    if (inStock) filters.stock = { $gt: 0 }

    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {}
      if (minPrice !== undefined) priceFilter.$gte = minPrice
      if (maxPrice !== undefined) priceFilter.$lte = maxPrice
      filters.price = priceFilter
    }

    if (search) {
      filters.$text = { $search: search }
    }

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

    const total = await Product.countDocuments(filters)
    const pageNum = Math.max(1, page)
    const limitNum = Math.max(1, Math.min(100, limit))
    const skip = (pageNum - 1) * limitNum

    const products = await Product.find(filters)
      .sort(sort)
      .skip(skip)
      .limit(limitNum)
      .lean()

    const serializedProducts = products.map((product: any) => ({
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
    })) as ProductType[]

    return {
      success: true,
      data: serializedProducts,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    }
  } catch (error) {
    console.error('Error fetching products:', error)
    return { success: false, data: [], pagination: null }
  }
}

interface ProductsPageProps {
  searchParams: Promise<Record<string, string | undefined>>
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams
  const result = await getProducts(params)
  const products: ProductType[] = result.data || []
  const pagination = result.pagination

  return (
    <>
      <Header />
            <main className="flex-1 py-8 md:py-12">
        <div className="container-tactical">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-black text-gray-100 mb-3 tracking-tactical-wide uppercase font-display">
              Каталог товарів
            </h1>
            <p className="text-base text-gray-400 max-w-2xl leading-relaxed">
              Знайдіть ідеальне тактичне спорядження для ваших потреб
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 min-w-0 max-w-full overflow-hidden">
            {/* Фільтри */}
            <div className="lg:col-span-1 min-w-0 max-w-full overflow-hidden">
              <Suspense fallback={
                <div className="glass-smoked rounded-sm p-4 border border-stealth-olive/30 min-w-0 max-w-full overflow-hidden">
                  <div className="text-gray-400 text-sm break-words">Завантаження фільтрів...</div>
                </div>
              }>
                <ProductFilters />
              </Suspense>
            </div>

            {/* Товари */}
            <div className="lg:col-span-3 min-w-0 max-w-full overflow-hidden">
              {Array.isArray(products) && products.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5 mb-8 min-w-0 max-w-full overflow-hidden">
                    {products.map((product) => {
                      if (!product || !product._id) return null
                      return (
                        <ProductCard key={String(product._id)} product={product} />
                      )
                    })}
                  </div>

                  {/* Пагінація */}
                  {pagination && pagination.totalPages > 1 && (
                    <div className="flex justify-center items-center gap-2 mt-8">
                      {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
                        (pageNum) => {
                          const urlParams = new URLSearchParams()
                          Object.entries(params).forEach(([key, value]) => {
                            if (value && key !== 'page') urlParams.set(key, value)
                          })
                          urlParams.set('page', pageNum.toString())
                          return (
                            <a
                              key={pageNum}
                              href={`/products?${urlParams.toString()}`}
                              className={`px-4 py-2 rounded-sm font-bold text-xs uppercase tracking-wider transition-all duration-300 ${
                                pageNum === pagination.page
                                  ? 'bg-stealth-olive text-white border border-stealth-olive shadow-glow-olive'
                                  : 'glass-smoked-light text-gray-300 hover:text-white hover:border-stealth-olive/50 border border-stealth-olive/30'
                              }`}
                            >
                              {pageNum}
                            </a>
                          )
                        }
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="glass-smoked rounded-sm p-12 text-center border border-stealth-olive/30">
                  <p className="text-gray-400 text-base mb-4 leading-relaxed">
                    Товари не знайдено. Спробуйте змінити фільтри.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
