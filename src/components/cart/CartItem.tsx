'use client'

import SafeImage from '@/components/ui/SafeImage'
import Link from 'next/link'
import { useCartStore } from '@/store/cartStore'
import ClientPrice from '@/components/ui/ClientPrice'
import type { CartItem as CartItemType } from '@/types/cart'

interface CartItemProps {
  item: CartItemType & { id?: string }
}

export default function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeItem } = useCartStore()

  if (!item || !item.productId) {
    return null
  }

  const safeItem = {
    productId: String(item.productId || ''),
    name: item.name || 'Товар',
    price: typeof item.price === 'number' ? item.price : 0,
    quantity: typeof item.quantity === 'number' ? item.quantity : 1,
    image: item.image || '/placeholder-product.jpg',
    variant: item.variant || undefined,
  }

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(safeItem.productId, safeItem.variant)
    } else {
      updateQuantity(safeItem.productId, newQuantity, safeItem.variant)
    }
  }

  return (
    <div className="glass-smoked rounded-sm p-2 sm:p-3 border border-stealth-olive/30 hover:border-stealth-olive/50 hover:shadow-glass transition-all duration-300 flex flex-col sm:flex-row gap-2 sm:gap-3 items-stretch sm:items-center w-full max-w-full overflow-hidden flex-shrink-0">
      <Link 
        href={`/products/${safeItem.productId}`} 
        className="relative w-full sm:w-16 h-24 sm:h-16 flex-shrink-0 bg-stealth-black rounded-sm overflow-hidden group border border-stealth-olive/30"
      >
        <SafeImage
          src={safeItem.image}
          alt={safeItem.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 640px) 100vw, 112px"
        />
      </Link>

      <div className="flex-1 min-w-0 max-w-full flex flex-col justify-between overflow-hidden">
        <div className="min-w-0 max-w-full">
          <Link href={`/products/${safeItem.productId}`}>
            <h3 className="font-bold text-gray-100 mb-1 hover:text-stealth-olive transition-colors duration-300 text-xs sm:text-sm uppercase tracking-tight font-display line-clamp-1 break-words">
              {safeItem.name}
            </h3>
          </Link>
          {safeItem.variant && (
            <div className="flex flex-wrap gap-1 mb-1">
              {safeItem.variant.size && (
                <span className="px-1.5 py-0.5 glass-smoked-light text-gray-300 text-[9px] font-semibold rounded-sm border border-stealth-olive/30 uppercase tracking-wider whitespace-nowrap">
                  {safeItem.variant.size}
                </span>
              )}
              {safeItem.variant.color && (
                <span className="px-1.5 py-0.5 glass-smoked-light text-gray-300 text-[9px] font-semibold rounded-sm border border-stealth-olive/30 uppercase tracking-wider whitespace-nowrap">
                  {safeItem.variant.color}
                </span>
              )}
              {safeItem.variant.camouflage && (
                <span className="px-1.5 py-0.5 glass-smoked-light text-gray-300 text-[9px] font-semibold rounded-sm border border-stealth-olive/30 uppercase tracking-wider whitespace-nowrap">
                  {safeItem.variant.camouflage}
                </span>
              )}
            </div>
          )}
          <ClientPrice 
            price={safeItem.price} 
            className="text-xs sm:text-sm font-black text-stealth-olive font-mono mb-0 whitespace-nowrap"
          />
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2 flex-shrink-0 w-full sm:w-auto mt-1 sm:mt-0">
        <div className="flex items-center glass-smoked-light rounded-sm overflow-hidden border border-stealth-olive/30">
          <button
            onClick={() => handleQuantityChange(safeItem.quantity - 1)}
            className="px-1.5 sm:px-2 py-1 font-bold text-gray-200 hover:text-white hover:bg-stealth-olive/30 transition-all duration-300 text-xs"
            aria-label="Зменшити кількість"
          >
            −
          </button>
          <span className="px-2 py-1 font-black min-w-[1.25rem] sm:min-w-[1.5rem] text-center bg-stealth-gunmetal text-white border-x border-stealth-border text-xs">
            {safeItem.quantity}
          </span>
          <button
            onClick={() => handleQuantityChange(safeItem.quantity + 1)}
            className="px-1.5 sm:px-2 py-1 font-bold text-gray-200 hover:text-white hover:bg-stealth-olive/30 transition-all duration-300 text-xs"
            aria-label="Збільшити кількість"
          >
            +
          </button>
        </div>

        <ClientPrice 
          price={safeItem.price * safeItem.quantity} 
          className="text-sm sm:text-base font-black text-gray-100 text-right font-mono whitespace-nowrap"
        />

        <button
          onClick={() => removeItem(safeItem.productId, safeItem.variant)}
          className="p-1 text-gray-400 hover:text-red-400 hover:bg-red-950/20 rounded-sm border border-transparent hover:border-red-900/50 transition-all duration-300 flex-shrink-0"
          aria-label="Видалити товар"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  )
}
