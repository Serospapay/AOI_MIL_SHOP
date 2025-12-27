import { notFound } from 'next/navigation'
import Header from '@/components/layout/Header'
import ProductModel from '@/lib/db/models/Product'
import connectDB from '@/lib/db/mongoose'
import ClientPrice from '@/components/ui/ClientPrice'
import { CATEGORY_LABELS } from '@/lib/constants/categories'
import { CAMOUFLAGE_LABELS } from '@/lib/constants/colors'
import ProductImageGallery from '@/components/product/ProductImageGallery'
import AddToCartButton from '@/components/product/AddToCartButton'
import WishlistButton from '@/components/product/WishlistButton'
import ProductReviews from '@/components/product/ProductReviews'
import SimilarProducts from '@/components/product/SimilarProducts'
import ProductViewTracker from '@/components/product/ProductViewTracker'
import OverflowFixer from '@/components/product/OverflowFixer'
import NavigationDebugger from '@/components/shared/NavigationDebugger'
import NavigationGuard from '@/components/shared/NavigationGuard'
import type { Product } from '@/types/product'

async function getProduct(id: string): Promise<Product | null> {
  try {
    await connectDB()
    const product = await ProductModel.findById(id).lean()
    
    if (!product) {
      return null
    }

    return {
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
    } as Product
  } catch (error) {
    console.error('Error fetching product:', error)
    return null
  }
}

interface ProductPageProps {
  params: Promise<{ id: string }>
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params
  
  if (!id || typeof id !== 'string') {
    notFound()
  }

  const product = await getProduct(id)

  if (!product) {
    notFound()
  }

  const isInStock = product.stock > 0 || (product.variants && product.variants.some(v => v.stock > 0))

  return (
    <>
      <Header />
      <NavigationDebugger />
      <NavigationGuard />
      <ProductViewTracker product={product} />
      <OverflowFixer />
      <main className="flex-1 py-8 md:py-12" style={{ position: 'relative', zIndex: 1, pointerEvents: 'auto' }}>
        <div className="container-tactical">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 mb-8 md:mb-12">
            {/* Галерея зображень та розширена інформація */}
            <div className="flex flex-col gap-4">
              <ProductImageGallery
                images={product.images || []}
                productName={product.name}
              />
              
              {/* Розширена інформація про товар */}
              <div className="glass-smoked rounded-sm p-4 sm:p-5 border border-stealth-olive/30">
                <h3 className="text-lg font-black text-gray-100 mb-4 uppercase tracking-tactical-wide font-display">
                  Детальна інформація
                </h3>
                
                <div className="space-y-4">
                  {/* Доставка */}
                  <div className="border-b border-stealth-olive/20 pb-3">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        <svg className="w-5 h-5 text-stealth-olive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-gray-200 uppercase tracking-wider mb-1">
                          Доставка
                        </h4>
                        <p className="text-xs text-gray-400 leading-relaxed">
                          Доставка по всій Україні через Нову Пошту. Відправка в день замовлення при оплаті до 14:00. Безкоштовна доставка при замовленні від 2000₴.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Гарантія */}
                  <div className="border-b border-stealth-olive/20 pb-3">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        <svg className="w-5 h-5 text-stealth-olive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-gray-200 uppercase tracking-wider mb-1">
                          Гарантія якості
                        </h4>
                        <p className="text-xs text-gray-400 leading-relaxed">
                          Офіційна гарантія від виробника. Обмін та повернення протягом 14 днів з моменту покупки. Оригінальна продукція з сертифікатами якості.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Матеріали та догляд */}
                  <div className="border-b border-stealth-olive/20 pb-3">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        <svg className="w-5 h-5 text-stealth-olive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-gray-200 uppercase tracking-wider mb-1">
                          Догляд
                        </h4>
                        <p className="text-xs text-gray-400 leading-relaxed">
                          Рекомендована температура прання 30-40°C. Не використовувати відбілювач. Прасування на середній температурі. Зберігати в сухому місці.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Переваги */}
                  <div>
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        <svg className="w-5 h-5 text-stealth-olive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-gray-200 uppercase tracking-wider mb-2">
                          Переваги
                        </h4>
                        <ul className="space-y-1.5">
                          <li className="flex items-center gap-2 text-xs text-gray-400">
                            <span className="text-stealth-olive">▸</span>
                            <span>Висока міцність та довговічність</span>
                          </li>
                          <li className="flex items-center gap-2 text-xs text-gray-400">
                            <span className="text-stealth-olive">▸</span>
                            <span>Зручний крій для активного використання</span>
                          </li>
                          <li className="flex items-center gap-2 text-xs text-gray-400">
                            <span className="text-stealth-olive">▸</span>
                            <span>Функціональні кишені та елементи</span>
                          </li>
                          <li className="flex items-center gap-2 text-xs text-gray-400">
                            <span className="text-stealth-olive">▸</span>
                            <span>Адаптивний камуфляж для різних умов</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Інформація про товар */}
            <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
              <div className="mb-4">
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="px-3 py-1.5 glass-smoked-light text-gray-300 text-xs font-semibold rounded-sm border border-stealth-olive/30 uppercase tracking-wider">
                    {CATEGORY_LABELS[product.category]}
                  </span>
                  {product.camouflage && (
                    <span className="px-3 py-1.5 bg-stealth-olive/20 text-stealth-olive text-xs font-semibold rounded-sm border border-stealth-olive/30 uppercase tracking-wider">
                      {CAMOUFLAGE_LABELS[product.camouflage]}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl md:text-3xl lg:text-4xl font-black text-gray-100 mb-4 tracking-tactical-wide leading-tight uppercase font-display">
                  {product.name}
                </h1>

                <div className="flex items-center gap-4 md:gap-6 mb-4">
                  <ClientPrice 
                    price={product.price} 
                    className="text-3xl md:text-4xl font-black text-stealth-olive font-mono"
                  />
                  {product.averageRating && product.averageRating > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-stealth-signal text-lg">●</span>
                      <span className="text-base md:text-lg font-bold text-gray-100 font-mono">
                        {product.averageRating.toFixed(1)}
                      </span>
                      {product.reviewCount && (
                        <span className="text-xs text-gray-400">
                          ({product.reviewCount})
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="mb-6">
                  <p className="text-gray-400 leading-relaxed text-sm md:text-base">{product.description}</p>
                </div>
              </div>

              {/* Варіанти товару */}
              {product.variants && product.variants.length > 0 && (
                <div className="mb-6 pb-6 border-b border-stealth-olive/30">
                  <h3 className="font-black text-gray-100 mb-4 text-base uppercase tracking-wider font-display">
                    Варіанти
                  </h3>
                  <div className="space-y-2">
                    {product.variants.map((variant, index) => (
                      <div
                        key={index}
                        className="glass-smoked-light rounded-sm p-3 flex justify-between items-center border border-stealth-olive/30"
                      >
                        <div className="flex flex-wrap gap-2">
                          {variant.size && (
                            <span className="px-2 py-1 glass-smoked text-gray-300 text-xs font-semibold rounded-sm border border-stealth-border uppercase tracking-wider">
                              Розмір: {variant.size}
                            </span>
                          )}
                          {variant.color && (
                            <span className="px-2 py-1 glass-smoked text-gray-300 text-xs font-semibold rounded-sm border border-stealth-border uppercase tracking-wider">
                              Колір: {variant.color}
                            </span>
                          )}
                          {variant.camouflage && (
                            <span className="px-2 py-1 glass-smoked text-gray-300 text-xs font-semibold rounded-sm border border-stealth-border uppercase tracking-wider">
                              {CAMOUFLAGE_LABELS[variant.camouflage]}
                            </span>
                          )}
                        </div>
                        <div className="font-bold">
                          {variant.stock > 0 ? (
                            <span className="text-stealth-olive text-xs uppercase tracking-wider">В наявності ({variant.stock})</span>
                          ) : (
                            <span className="text-red-400 text-xs uppercase tracking-wider">Немає</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Статус наявності */}
              <div className="mb-6 pb-6 border-b border-stealth-border">
                {isInStock ? (
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-stealth-olive/20 border border-stealth-olive/30 rounded-sm text-stealth-olive font-bold uppercase tracking-wider text-xs">
                    <span className="w-1.5 h-1.5 bg-stealth-olive rounded-full"></span>
                    В наявності ({product.stock} шт.)
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-950/20 border border-red-900/50 rounded-sm text-red-400 font-bold uppercase tracking-wider text-xs">
                    <span className="w-1.5 h-1.5 bg-red-400 rounded-full"></span>
                    Немає в наявності
                  </div>
                )}
              </div>

              {/* Кнопки дій */}
              <div className="space-y-3 mb-6">
                <AddToCartButton product={product} />
                <WishlistButton product={product} />
              </div>

              {/* Характеристики */}
              {product.specifications && Object.keys(product.specifications).length > 0 && (
                <div className="pt-6 border-t border-stealth-border">
                  <h3 className="font-black text-gray-100 mb-4 text-base uppercase tracking-wider font-display">
                    Характеристики
                  </h3>
                  <div className="space-y-2">
                    {Object.entries(product.specifications).map(([key, value]) => (
                      <div key={key} className="flex justify-between items-center py-2 border-b border-stealth-border last:border-b-0">
                        <span className="font-semibold text-gray-300 uppercase tracking-wider text-xs">{key}</span>
                        <span className="text-gray-400 font-mono text-xs">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Відгуки */}
          <div className="mt-8 md:mt-12">
            <ProductReviews
              productId={String(product._id)}
              averageRating={product.averageRating}
              reviewCount={product.reviewCount}
            />
          </div>
        </div>

        {/* Схожі товари */}
        <SimilarProducts productId={String(product._id)} />
      </main>
    </>
  )
}
