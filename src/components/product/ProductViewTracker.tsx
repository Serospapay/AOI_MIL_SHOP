'use client'

import { useEffect, useRef } from 'react'
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed'
import type { Product } from '@/types/product'

interface ProductViewTrackerProps {
  product: Product
}

export default function ProductViewTracker({ product }: ProductViewTrackerProps) {
  const { addProduct } = useRecentlyViewed()
  const trackedProductId = useRef<string | null>(null)

  useEffect(() => {
    // Перевіряємо, чи це новий товар (не той самий, який вже відстежувався)
    if (product && product._id && trackedProductId.current !== product._id) {
      trackedProductId.current = product._id
      addProduct(product)
    }
  }, [product?._id, addProduct])

  return null
}

