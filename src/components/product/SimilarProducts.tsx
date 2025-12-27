'use client'

import { useState, useEffect } from 'react'
import ProductCard from './ProductCard'
import type { Product } from '@/types/product'

interface SimilarProductsProps {
  productId: string
}

export default function SimilarProducts({ productId }: SimilarProductsProps) {
  const [similarProducts, setSimilarProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchSimilarProducts = async () => {
      try {
        const response = await fetch(`/api/products/${productId}/similar`)
        const data = await response.json()
        
        if (data.success && Array.isArray(data.data)) {
          setSimilarProducts(data.data)
        }
      } catch (error) {
        console.error('Failed to fetch similar products:', error)
      } finally {
        setIsLoading(false)
      }
    }

    if (productId) {
      fetchSimilarProducts()
    }
  }, [productId])

  if (isLoading) {
    return (
      <div className="py-8 md:py-12 border-t border-stealth-olive/30">
        <div className="container-tactical">
          <h2 className="text-2xl md:text-3xl font-black text-gray-100 mb-6 tracking-tactical-wide uppercase font-display">
            Схожі товари
          </h2>
          <div className="text-gray-400 text-sm">Завантаження...</div>
        </div>
      </div>
    )
  }

  if (!similarProducts || similarProducts.length === 0) {
    return null
  }

  return (
    <div className="py-8 md:py-12 border-t border-stealth-olive/30">
      <div className="container-tactical">
        <h2 className="text-2xl md:text-3xl font-black text-gray-100 mb-6 tracking-tactical-wide uppercase font-display">
          Схожі товари
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
          {similarProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </div>
  )
}

