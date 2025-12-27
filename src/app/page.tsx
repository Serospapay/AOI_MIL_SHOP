import Link from 'next/link'
import Header from '@/components/layout/Header'
import ProductCard from '@/components/product/ProductCard'
import RecentlyViewed from '@/components/product/RecentlyViewed'
import Button from '@/components/ui/Button'
import { CATEGORY_LABELS, PRODUCT_CATEGORIES } from '@/lib/constants/categories'
import Product from '@/lib/db/models/Product'
import connectDB from '@/lib/db/mongoose'
import type { Product as ProductType } from '@/types/product'

async function getFeaturedProducts(): Promise<ProductType[]> {
  try {
    await connectDB()
    
    const products = await Product.find({ isActive: true })
      .sort({ averageRating: -1, createdAt: -1 })
      .limit(6)
      .lean()
    
    if (!products || products.length === 0) {
      console.log('[Home] No products found in database')
      return []
    }
    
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
    
    console.log('[Home] Serialized products count:', serializedProducts.length)
    return serializedProducts
  } catch (error) {
    console.error('[Home] Error fetching featured products:', error)
    return []
  }
}

export default async function Home() {
  const featuredProducts = await getFeaturedProducts()

  const categories = [
    {
      key: 'clothing',
      label: CATEGORY_LABELS[PRODUCT_CATEGORIES.CLOTHING],
      description: 'Тактичний одяг для польових умов',
    },
    {
      key: 'armor',
      label: CATEGORY_LABELS[PRODUCT_CATEGORIES.ARMOR],
      description: 'Захисне спорядження',
    },
    {
      key: 'accessories',
      label: CATEGORY_LABELS[PRODUCT_CATEGORIES.ACCESSORIES],
      description: 'Аксесуари та обладнання',
    },
  ]

  return (
    <>
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-stealth-black text-white overflow-hidden border-b border-stealth-olive/30">
          <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}></div>
          <div className="container-tactical relative py-12 md:py-16 lg:py-20">
            <div className="max-w-2xl lg:max-w-3xl">
              <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-black mb-4 md:mb-6 text-white tracking-tactical-wide leading-tight uppercase font-display">
                MIL-SPEC<span className="text-stealth-olive">_</span>SHOP
              </h1>
              <p className="text-base md:text-lg lg:text-xl mb-3 md:mb-4 text-gray-300 font-medium max-w-2xl leading-relaxed">
                Військовий одяг та тактичне спорядження найвищої якості
              </p>
              <p className="text-sm md:text-base lg:text-lg mb-6 md:mb-8 text-gray-400 max-w-2xl leading-relaxed">
                Надійне обладнання для професіоналів. Тактичний одяг, захисне спорядження та аксесуари від перевірених виробників.
              </p>
              <div className="flex flex-wrap gap-3 md:gap-4">
                <Link href="/products">
                  <Button className="bg-stealth-olive text-white hover:bg-stealth-olive-light text-sm md:text-base px-6 md:px-8 py-3 md:py-4 shadow-glow-olive">
                    Перейти до каталогу
                  </Button>
                </Link>
                <Link href="/products?category=clothing">
                  <Button variant="secondary" className="text-sm md:text-base px-6 md:px-8 py-3 md:py-4">
                    Тактичний одяг
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Popular Products */}
        {Array.isArray(featuredProducts) && featuredProducts.length > 0 && (
          <section className="py-12 md:py-16">
            <div className="container-tactical">
              <div className="text-center mb-8">
                <h2 className="text-3xl md:text-4xl font-black text-gray-100 mb-3 tracking-tactical-wide uppercase font-display">
                  Популярні товари
                </h2>
                <p className="text-base text-gray-400 max-w-2xl mx-auto leading-relaxed">
                  Найкращі пропозиції від наших партнерів
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
                {featuredProducts.map((product) => {
                  if (!product || !product._id) {
                    return null
                  }
                  return (
                    <ProductCard key={product._id} product={product} />
                  )
                })}
              </div>
              <div className="text-center mt-8">
                <Link href="/products">
                  <Button variant="secondary" className="px-6 py-3 text-sm">
                    Переглянути весь каталог
                  </Button>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Categories - Bento Grid Style */}
        <section className="py-12 md:py-16 border-t border-stealth-olive/30">
          <div className="container-tactical">
            <div className="text-center mb-8">
              <h2 className="text-3xl md:text-4xl font-black text-gray-100 mb-3 tracking-tactical-wide uppercase font-display">
                Категорії товарів
              </h2>
              <p className="text-base text-gray-400 max-w-2xl mx-auto leading-relaxed">
                Оберіть категорію для перегляду товарів
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {categories.map((category) => (
                <Link
                  key={category.key}
                  href={`/products?category=${category.key}`}
                  className="group block"
                >
                  <div className="bg-stealth-black rounded-sm p-6 border border-stealth-olive/30 hover:border-stealth-olive/50 hover:shadow-glass transition-all duration-500 h-full">
                    <h3 className="text-xl font-black text-gray-100 mb-2 group-hover:text-stealth-olive transition-colors duration-300 uppercase tracking-tight font-display">
                      {category.label}
                    </h3>
                    <p className="text-sm text-gray-400 leading-relaxed mb-4">
                      {category.description}
                    </p>
                    <div className="text-stealth-olive font-bold uppercase tracking-wider text-xs group-hover:translate-x-2 transition-transform duration-300">
                      Переглянути →
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Нещодавно переглянуті */}
        <RecentlyViewed />
      </main>
    </>
  )
}
