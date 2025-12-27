'use client'

import { useEffect, useState } from 'react'
import { useCartStore } from '@/store/cartStore'
import { useSession } from 'next-auth/react'
import CartItem from './CartItem'
import CartSummaryCompact from './CartSummaryCompact'
import Button from '@/components/ui/Button'
import Link from 'next/link'

interface CartDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, syncWithServer } = useCartStore()
  const { data: session } = useSession()
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (session?.user && isOpen) {
      setIsLoading(true)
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
          console.error('[CartDrawer] Error loading cart:', error)
        })
        .finally(() => setIsLoading(false))
    }
  }, [session, isOpen, syncWithServer])

  // Гарантуємо, що overflow відновлюється при закритті
  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = ''
      document.body.style.pointerEvents = ''
    } else {
      // Блокуємо scroll при відкритті drawer
      document.body.style.overflow = 'hidden'
    }
    
    return () => {
      // Cleanup при unmount
      document.body.style.overflow = ''
      document.body.style.pointerEvents = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  const safeItems = Array.isArray(items) ? items : []

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        style={{ pointerEvents: 'auto' }}
      />

      {/* Drawer */}
      <div 
        className="fixed right-0 top-0 max-h-screen w-full max-w-md glass-smoked shadow-2xl z-50 flex flex-col transform transition-transform duration-300 border-l border-stealth-olive/30 overflow-hidden"
        data-cart-drawer
        style={{ 
          willChange: 'transform',
          contain: 'layout style paint',
        }}
      >
        <div className="bg-stealth-olive text-white p-3 flex items-center justify-between border-b border-stealth-olive-dark flex-shrink-0">
          <h2 className="text-lg sm:text-xl font-black uppercase tracking-wider font-display">Кошик</h2>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/20 rounded-sm transition-all duration-300 hover:scale-110"
            aria-label="Закрити"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex flex-col bg-stealth-black overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center text-gray-400 py-12">Завантаження...</div>
          ) : safeItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-6 py-12">
              <p className="text-gray-400 mb-4 text-sm leading-relaxed text-center">Кошик порожній</p>
              <Link href="/products" onClick={onClose}>
                <Button className="text-xs px-4 py-2">Перейти до каталогу</Button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col overflow-hidden">
              <div className="p-2 sm:p-3 overflow-y-auto overflow-x-hidden max-h-[60vh]">
                <div className="flex flex-col gap-2">
                  {safeItems.slice(0, 3).map((item, index) => {
                    if (!item || !item.productId) return null
                    return (
                      <div key={`${item.productId}-${index}`} className="flex-shrink-0">
                        <CartItem item={item} />
                      </div>
                    )
                  })}
                  {safeItems.length > 3 && (
                    <div className="text-center text-gray-400 text-xs py-1 flex-shrink-0">
                      +{safeItems.length - 3} інших товарів
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {safeItems.length > 0 && (
          <div className="border-t border-stealth-olive/30 p-2.5 glass-smoked flex-shrink-0 overflow-hidden">
            <CartSummaryCompact onCheckout={() => {
              onClose()
              window.location.href = '/checkout'
            }} />
          </div>
        )}
      </div>
    </>
  )
}
