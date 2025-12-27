'use client'

import Link from 'next/link'
import SafeImage from '@/components/ui/SafeImage'
import ClientPrice from '@/components/ui/ClientPrice'
import { CATEGORY_LABELS } from '@/lib/constants/categories'
import { CAMOUFLAGE_LABELS } from '@/lib/constants/colors'
import type { Product } from '@/types/product'

interface ProductCardProps {
  product: Product | null | undefined
}

export default function ProductCard({ product }: ProductCardProps) {
  if (!product || !product._id) {
    return null
  }

  const productId = String(product._id || '')
  const productName = product.name || 'Товар'
  const productDescription = product.description || ''
  const productPrice = typeof product.price === 'number' ? product.price : 0
  const productCategory = product.category || 'clothing'
  const productImages = Array.isArray(product.images) ? product.images : []
  const productVariants = Array.isArray(product.variants) ? product.variants : []
  const productStock = typeof product.stock === 'number' ? product.stock : 0
  const productRating = typeof product.averageRating === 'number' ? product.averageRating : 0
  const productReviewCount = typeof product.reviewCount === 'number' ? product.reviewCount : 0

  const mainImage = productImages.length > 0 
    ? productImages[0] 
    : '/placeholder-product.jpg'
  
  const isInStock = productStock > 0 || productVariants.some((v: any) => {
    return v && typeof v.stock === 'number' && v.stock > 0
  })

  const categoryLabel = CATEGORY_LABELS[productCategory] || 'Товар'
  const camouflageLabel = product.camouflage && CAMOUFLAGE_LABELS[product.camouflage]
    ? CAMOUFLAGE_LABELS[product.camouflage]
    : null

  return (
    <Link 
      href={`/products/${productId}`} 
      className="group block h-full min-w-0 max-w-full overflow-hidden relative"
      style={{ 
        contain: 'layout style', 
        position: 'relative', 
        zIndex: 1,
        pointerEvents: 'auto'
      }}
    >
      <div 
        className="h-full flex flex-col bg-stealth-black rounded-sm overflow-hidden transition-all duration-300 border border-stealth-olive/30 hover:border-stealth-olive/50 hover:shadow-glass relative min-w-0 max-w-full"
        style={{ 
          contain: 'layout style paint',
          willChange: 'border-color, box-shadow',
          position: 'relative',
        }}
      >
        {/* Image Section - компактніше зображення */}
        <div className="relative w-full aspect-[4/3] overflow-hidden bg-stealth-black min-w-0 max-w-full" style={{ contain: 'layout style paint' }}>
          <SafeImage
            src={mainImage}
            alt={productName}
            fill
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            loading="lazy"
          />
          
          {/* Overlay gradient для контрасту */}
          <div 
            className="absolute inset-0 bg-gradient-to-t from-stealth-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ willChange: 'opacity', pointerEvents: 'none' }}
          />
          
          {/* Badges */}
          <div className="absolute top-2 left-2 right-2 sm:top-4 sm:left-4 sm:right-4 flex items-start justify-between gap-2 min-w-0 max-w-full overflow-hidden pointer-events-none z-10">
            {camouflageLabel && (
              <span className="px-2 py-1 glass-smoked-light text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-wider border border-stealth-olive/30 rounded-sm break-words min-w-0 flex-shrink overflow-hidden pointer-events-none">
                {camouflageLabel}
              </span>
            )}
            {!isInStock && (
              <span className="px-2 py-1 bg-red-950/80 backdrop-blur-sm text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-wider border border-red-900/50 rounded-sm whitespace-nowrap flex-shrink-0 pointer-events-none">
                OUT_OF_STOCK
              </span>
            )}
          </div>
        </div>

        {/* Content Section */}
        <div className="flex-1 flex flex-col p-4 sm:p-5 space-y-2 sm:space-y-3 min-w-0 max-w-full overflow-hidden">
          {/* Category Label */}
          <div className="min-w-0 max-w-full overflow-hidden">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider break-words">
              {categoryLabel.toUpperCase()}
            </span>
          </div>

          {/* Product Name */}
          <h3 className="text-base sm:text-lg font-bold text-gray-100 line-clamp-2 group-hover:text-white transition-colors duration-300 leading-[1.4] uppercase tracking-tight font-display break-words min-w-0 max-w-full">
            {productName}
          </h3>

          {/* Description */}
          {productDescription && (
            <p className="text-xs sm:text-sm text-gray-400 line-clamp-2 flex-1 leading-[1.5] font-sans break-words min-w-0 max-w-full overflow-hidden">
              {productDescription}
            </p>
          )}

          {/* Footer with Price and Rating */}
          <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-stealth-olive/30 min-w-0 max-w-full overflow-hidden gap-2">
            <div className="min-w-0 flex-shrink">
              <ClientPrice 
                price={productPrice} 
                className="text-lg sm:text-xl font-black text-stealth-olive font-mono tracking-tight whitespace-nowrap"
              />
            </div>
            {productRating > 0 && (
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <span className="text-stealth-signal text-xs">●</span>
                <span className="text-xs font-bold text-gray-300 font-mono whitespace-nowrap">
                  {productRating.toFixed(1)}
                </span>
                {productReviewCount > 0 && (
                  <span className="text-[9px] text-gray-500 font-mono whitespace-nowrap">
                    ({productReviewCount})
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
