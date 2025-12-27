'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useWishlistStore } from '@/store/wishlistStore'
import type { Product } from '@/types/product'

interface WishlistButtonProps {
  product: Product | null | undefined
}

export default function WishlistButton({ product }: WishlistButtonProps) {
  const { isInWishlist, addItem, removeItem, syncWithServer } = useWishlistStore()
  const { data: session } = useSession()
  const [isLoading, setIsLoading] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const [inWishlist, setInWishlist] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (session?.user && product?._id) {
      fetch('/api/wishlist')
        .then((res) => {
          if (!res.ok) throw new Error('Failed to fetch wishlist')
          return res.json()
        })
        .then((data) => {
          if (data.success && data.data) {
            syncWithServer(data.data)
          }
        })
        .catch((error) => {
          console.error('[WishlistButton] Error loading wishlist:', error)
        })
    }
  }, [session, product?._id, syncWithServer])

  // Оновлюємо стан після змін в store (без залежності від inWishlist, щоб уникнути циклу)
  useEffect(() => {
    if (isMounted && product?._id) {
      const productId = String(product._id || '')
      const currentState = isInWishlist(productId)
      setInWishlist(currentState)
    }
  }, [isMounted, product?._id, isInWishlist])

  // Захист від undefined - після всіх хуків
  if (!product || !product._id) {
    return null
  }

  const productId = String(product._id || '')

  const handleToggle = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.stopPropagation()

    if (isLoading || !isMounted) return

    setIsLoading(true)

    try {
      const item = {
        productId,
        name: product.name || 'Товар',
        price: typeof product.price === 'number' ? product.price : 0,
        image: (Array.isArray(product.images) && product.images.length > 0)
          ? product.images[0]
          : '/placeholder-product.jpg',
      }

      if (inWishlist) {
        // Спочатку видаляємо локально
        removeItem(productId)
        const newState = false
        setInWishlist(newState)

        // Потім синхронізуємо з сервером (асинхронно, не блокуємо UI)
        if (session?.user) {
          fetch('/api/wishlist', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId }),
          })
            .then((response) => response.json())
            .then((data) => {
              if (data.success && data.data) {
                syncWithServer(data.data)
              }
            })
            .catch((error) => {
              console.error('[WishlistButton] Failed to remove from wishlist:', error)
              // Відновлюємо стан при помилці
              addItem(item)
              setInWishlist(true)
            })
        }
      } else {
        // Спочатку додаємо локально
        addItem(item)
        const newState = true
        setInWishlist(newState)

        // Потім синхронізуємо з сервером (асинхронно, не блокуємо UI)
        if (session?.user) {
          fetch('/api/wishlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item),
          })
            .then((response) => response.json())
            .then((data) => {
              if (data.success && data.data) {
                syncWithServer(data.data)
              } else {
                // Якщо помилка, видаляємо з локального стану
                removeItem(productId)
                setInWishlist(false)
              }
            })
            .catch((error) => {
              console.error('[WishlistButton] Failed to add to wishlist:', error)
              // Відновлюємо стан при помилці
              removeItem(productId)
              setInWishlist(false)
            })
        }
      }
    } catch (error) {
      console.error('[WishlistButton] Error:', error)
    } finally {
      // Завжди скидаємо loading стан
      setTimeout(() => {
        setIsLoading(false)
      }, 100)
    }
  }

  // Завжди рендеримо стабільну кнопку з однаковими розмірами
  return (
    <button
      onClick={handleToggle}
      disabled={isLoading || !isMounted}
      className={`w-full px-6 py-4 rounded-sm font-bold uppercase tracking-wider transition-all duration-300 ${inWishlist && isMounted
          ? 'bg-stealth-olive text-white hover:bg-stealth-olive-light border border-stealth-olive shadow-glow-olive'
          : 'bg-stealth-black text-stealth-olive border border-stealth-olive/40 hover:bg-stealth-gunmetal hover:border-stealth-olive/60'
        } ${isLoading || !isMounted ? 'opacity-50 cursor-not-allowed' : ''}`}
      aria-label={inWishlist ? 'Видалити з wishlist' : 'Додати в wishlist'}
      style={{ minHeight: '48px' }} // Стабільна висота
    >
      {isLoading ? 'Завантаження...' : (inWishlist && isMounted ? 'В wishlist' : 'Додати в wishlist')}
    </button>
  )
}
