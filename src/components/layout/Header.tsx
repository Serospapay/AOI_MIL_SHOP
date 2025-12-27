'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useCartStore } from '@/store/cartStore'
import Button from '@/components/ui/Button'
import CartDrawer from '@/components/cart/CartDrawer'

export default function Header() {
  const { data: session, status } = useSession()
  const { itemCount } = useCartStore()
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const handleSignOut = async () => {
    try {
      await signOut({ callbackUrl: '/' })
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  // Завжди використовуємо стабільне значення для запобігання layout shift
  const safeItemCount = isMounted && typeof itemCount === 'number' ? itemCount : 0
  const userName = session?.user?.name || session?.user?.email || ''
  const userRole = session?.user?.role || 'user'

  return (
    <>
      <header 
        className="sticky top-0 z-[60] glass-smoked border-b border-stealth-olive/30 backdrop-blur-md"
        style={{
          contain: 'layout style',
          willChange: 'transform',
          overflow: 'visible', // Дозволяємо бейджам виходити за межі
        }}
      >
        <div className="container-tactical" style={{ overflow: 'visible' }}>
          <div className="flex items-center justify-between h-16 md:h-20" style={{ minHeight: '64px', overflow: 'visible', position: 'relative' }}>
            {/* Logo */}
            <Link 
              href="/" 
              className="text-lg md:text-xl font-black text-white hover:text-stealth-olive transition-colors duration-300 tracking-tactical uppercase font-display relative z-[70]"
              style={{ position: 'relative', zIndex: 70, pointerEvents: 'auto' }}
            >
              MIL-SPEC<span className="text-stealth-olive">_</span>SHOP
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-4 lg:gap-6 relative z-[70]" style={{ overflow: 'visible', position: 'relative', paddingRight: '12px', zIndex: 70, pointerEvents: 'auto' }}>
              <Link
                href="/products"
                className="text-sm font-semibold uppercase tracking-wider text-gray-300 hover:text-white transition-all duration-300 relative group px-2 py-1"
                style={{ overflow: 'visible', position: 'relative', zIndex: 71, pointerEvents: 'auto' }}
                onClick={(e) => {
                  // Гарантуємо, що навігація працює
                  e.stopPropagation()
                }}
              >
                Каталог
                <span className="absolute -bottom-0.5 left-2 w-0 h-[2px] bg-stealth-olive group-hover:w-[calc(100%-1rem)] transition-all duration-300" />
              </Link>

              <Link
                href="/wishlist"
                className="text-sm font-semibold uppercase tracking-wider text-gray-300 hover:text-white transition-all duration-300 relative group px-2 py-1"
                style={{ overflow: 'visible', position: 'relative', zIndex: 71, pointerEvents: 'auto' }}
                onClick={(e) => {
                  // Гарантуємо, що навігація працює
                  e.stopPropagation()
                }}
              >
                Wishlist
                <span className="absolute -bottom-0.5 left-2 w-0 h-[2px] bg-stealth-olive group-hover:w-[calc(100%-1rem)] transition-all duration-300" />
              </Link>

              <div className="relative" style={{ overflow: 'visible', marginRight: '0' }}>
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="relative text-sm font-semibold uppercase tracking-wider text-gray-300 hover:text-white transition-all duration-300 px-2 py-1"
                  aria-label="Кошик"
                  style={{ 
                    overflow: 'visible',
                  }}
                >
                  Кошик
                </button>
                {/* Бейдж позиціонований відносно батьківського div, виходить за межі */}
                {isMounted && safeItemCount > 0 && (
                  <span 
                    className="absolute top-0 right-0 bg-stealth-signal text-white text-[10px] font-black min-w-[20px] h-5 flex items-center justify-center rounded-sm shadow-glow-signal border border-stealth-signal-dark z-50"
                    style={{ 
                      paddingLeft: safeItemCount > 9 ? '4px' : '0',
                      paddingRight: safeItemCount > 9 ? '4px' : '0',
                      transform: 'translate(50%, -50%)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {safeItemCount > 9 ? '9+' : safeItemCount}
                  </span>
                )}
              </div>

              {status === 'loading' ? (
                <div className="text-gray-500 text-xs font-mono">...SCN_USR</div>
              ) : session?.user ? (
                <div className="flex items-center gap-4">
                  {(userRole === 'admin' || userRole === 'moderator') && (
                    <Link
                      href="/admin/dashboard"
                      className="text-xs font-bold uppercase tracking-wider text-stealth-signal hover:text-white transition-colors duration-300 px-3 py-1.5 glass-smoked-light border border-stealth-olive/30 rounded-sm"
                    >
                      {userRole === 'admin' ? 'ADMIN' : 'MODERATOR'}
                    </Link>
                  )}
                  {userName && (
                    <span className="text-xs font-mono text-gray-400 px-4 py-2 glass-smoked-light border border-stealth-olive/30 rounded-sm">
                      {userName.split(' ')[0].toUpperCase()}
                    </span>
                  )}
                  <Button
                    variant="secondary"
                    onClick={handleSignOut}
                    className="text-xs py-2 px-4"
                  >
                    Вийти
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link href="/login">
                    <Button variant="secondary" className="text-xs py-2.5 px-5">
                      УВІЙТИ
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button className="text-xs py-2.5 px-5">РЕЄСТРАЦІЯ</Button>
                  </Link>
                </div>
              )}
            </nav>

            {/* Mobile menu */}
            <button
              className="md:hidden p-3 text-stealth-olive hover:text-white transition-colors border border-stealth-olive/30 rounded-sm glass-smoked-light"
              aria-label="Меню"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  )
}
