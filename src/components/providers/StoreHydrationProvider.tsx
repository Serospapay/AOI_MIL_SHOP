'use client'

import { useEffect } from 'react'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'

/**
 * Провайдер для гідратації Zustand stores після монтування на клієнті
 * Запобігає hydration errors при використанні persist middleware з skipHydration: true
 * НЕ блокує рендеринг - гідратація відбувається асинхронно
 */
export default function StoreHydrationProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Гідратуємо stores після монтування асинхронно
    if (typeof window !== 'undefined') {
      // Використовуємо requestIdleCallback для неблокуючої гідратації
      const hydrateStores = () => {
        try {
          const cartStore = useCartStore.persist
          const wishlistStore = useWishlistStore.persist

          if (cartStore?.rehydrate) {
            cartStore.rehydrate()
          }

          if (wishlistStore?.rehydrate) {
            wishlistStore.rehydrate()
          }
        } catch (error) {
          console.error('Store hydration error:', error)
        }
      }

      // Виконуємо гідратацію після наступного кадру для запобігання блокуванню
      if (typeof requestIdleCallback !== 'undefined') {
        requestIdleCallback(hydrateStores, { timeout: 1000 })
      } else {
        setTimeout(hydrateStores, 0)
      }
    }
  }, [])

  // Завжди рендеримо children - не блокуємо рендеринг
  return <>{children}</>
}

