'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useCartStore } from '@/store/cartStore'
import Button from '@/components/ui/Button'
import type { Product } from '@/types/product'

interface AddToCartButtonProps {
  product: Product | null | undefined
  selectedVariant?: {
    size?: string
    color?: string
    camouflage?: string
  }
}

export default function AddToCartButton({ product, selectedVariant }: AddToCartButtonProps) {
  const { addItem } = useCartStore()
  const { data: session } = useSession()
  const [isLoading, setIsLoading] = useState(false)
  const [isAdded, setIsAdded] = useState(false)

  // Захист від undefined
  if (!product || !product._id) {
    return (
      <Button disabled className="w-full">
        Помилка завантаження товару
      </Button>
    )
  }

  const productId = String(product._id || '')
  const productName = product.name || 'Товар'
  const productPrice = typeof product.price === 'number' ? product.price : 0
  const productImages = Array.isArray(product.images) ? product.images : []
  const productVariants = Array.isArray(product.variants) ? product.variants : []
  const productStock = typeof product.stock === 'number' ? product.stock : 0

  const isInStock = productStock > 0 || productVariants.some((v: any) => {
    return v && typeof v.stock === 'number' && v.stock > 0
  })

  const handleAddToCart = async () => {
    if (!isInStock || isLoading) return

    setIsLoading(true)

    try {
      const cartItem = {
        productId,
        name: productName,
        price: productPrice,
        image: productImages.length > 0 ? productImages[0] : '/placeholder-product.jpg',
        variant: selectedVariant,
      }

      // Додаємо в локальний store
      addItem(cartItem)

      // Синхронізуємо з сервером для авторизованих користувачів
      if (session?.user) {
        try {
          await fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...cartItem, quantity: 1 }),
          })
        } catch (error) {
          console.error('[AddToCartButton] Failed to sync cart with server:', error)
        }
      }

      setIsAdded(true)
      setTimeout(() => setIsAdded(false), 2000)
    } catch (error) {
      console.error('[AddToCartButton] Failed to add to cart:', error)
      alert('Помилка при додаванні товару в кошик')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button
      onClick={handleAddToCart}
      disabled={!isInStock || isLoading}
      isLoading={isLoading}
      className="w-full"
    >
      {isAdded ? 'Додано в кошик' : isInStock ? 'Додати в кошик' : 'Немає в наявності'}
    </Button>
  )
}
