'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Header from '@/components/layout/Header'
import CartItem from '@/components/cart/CartItem'
import CartSummary from '@/components/cart/CartSummary'
import { useCartStore } from '@/store/cartStore'
import Button from '@/components/ui/Button'
import Link from 'next/link'

export default function CartPage() {
  const { items, syncWithServer, clearCart } = useCartStore()
  const { data: session } = useSession()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (session?.user) {
      fetch('/api/cart')
        .then((res) => {
          if (!res.ok) throw new Error('Failed to fetch cart')
          return res.json()
        })
        .then((data) => {
          if (data.success && data.data) {
            syncWithServer(data.data)
          }
        })
        .catch((error) => {
          console.error('[CartPage] Error loading cart:', error)
        })
        .finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [session, syncWithServer])

  const safeItems = Array.isArray(items) ? items : []

  if (isLoading) {
    return (
      <>
        <Header />
      <main className="flex-1 py-16">
        <div className="container-tactical">
          <div className="text-center py-20 text-gray-400">Завантаження кошика...</div>
        </div>
      </main>
      </>
    )
  }

  return (
    <>
      <Header />
      <main className="min-h-screen py-8 md:py-12">
        <div className="container-tactical">
          <h1 className="text-3xl md:text-4xl font-black text-gray-100 mb-6 md:mb-8 tracking-tactical-wide uppercase font-display">
            Кошик
          </h1>

          {safeItems.length === 0 ? (
            <div className="glass-smoked rounded-sm text-center py-12 border border-stealth-olive/30">
              <p className="text-gray-400 text-base mb-6 leading-relaxed">Ваш кошик порожній</p>
              <Link href="/products">
                <Button className="text-sm py-2.5">Перейти до каталогу</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 w-full max-w-full overflow-hidden">
              {/* Товари */}
              <div className="lg:col-span-2 space-y-3 md:space-y-4 min-w-0 max-w-full overflow-hidden">
                {safeItems.map((item, index) => {
                  if (!item || !item.productId) return null
                  return (
                    <CartItem key={`${item.productId}-${index}`} item={item} />
                  )
                })}
                <div className="glass-smoked rounded-sm p-4 border border-stealth-olive/30 w-full max-w-full overflow-hidden">
                  <Button
                    variant="secondary"
                    onClick={clearCart}
                    className="w-full text-sm py-2.5"
                  >
                    Очистити кошик
                  </Button>
                </div>
              </div>

              {/* Підсумок */}
              <div className="lg:col-span-1 min-w-0 max-w-full overflow-hidden">
                <CartSummary />
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  )
}
