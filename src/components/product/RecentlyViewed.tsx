'use client'

import { useEffect } from 'react'
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed'
import ProductCard from './ProductCard'
import Link from 'next/link'
import Button from '@/components/ui/Button'

interface RecentlyViewedProps {
  currentProductId?: string
}

export default function RecentlyViewed({ currentProductId }: RecentlyViewedProps) {
  const { recentlyViewed, addProduct, clearRecentlyViewed } = useRecentlyViewed()

  // Фільтруємо поточний товар зі списку
  const filteredProducts = currentProductId
    ? recentlyViewed.filter((p) => p._id !== currentProductId)
    : recentlyViewed

  if (!filteredProducts || filteredProducts.length === 0) {
    return null
  }

  // Показуємо максимум 4 товари
  const displayProducts = filteredProducts.slice(0, 4)

  return (
    <div className="py-8 md:py-12 border-t border-stealth-olive/30">
      <div className="container-tactical">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-black text-gray-100 tracking-tactical-wide uppercase font-display">
            Нещодавно переглянуті
          </h2>
          {filteredProducts.length > 0 && (
            <button
              onClick={clearRecentlyViewed}
              className="text-xs text-gray-500 hover:text-stealth-olive transition-colors duration-300 font-mono uppercase"
            >
              Очистити
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {displayProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </div>
  )
}

