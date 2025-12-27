'use client'

import { useEffect } from 'react'

/**
 * Компонент для виправлення проблем з body overflow
 * Гарантує, що overflow завжди відновлюється після закриття модальних вікон
 */
export default function OverflowFixer() {
  useEffect(() => {
    // Відновлюємо overflow та pointer-events одразу при монтуванні
    const clearStyles = () => {
      document.body.style.overflow = ''
      document.body.style.pointerEvents = ''
    }

    clearStyles()

    // Перевіряємо та відновлюємо overflow при монтуванні
    const checkOverflow = () => {
      // Якщо немає відкритих модальних вікон або драверів, відновлюємо overflow
      const lightbox = document.querySelector('[data-lightbox]')
      const cartDrawer = document.querySelector('[data-cart-drawer]')
      const mobileMenu = document.querySelector('[data-mobile-menu]')

      if (!lightbox && !cartDrawer && !mobileMenu) {
        clearStyles()
      }
    }

    // Перевіряємо при монтуванні
    checkOverflow()

    // Перевіряємо при зміні DOM
    const observer = new MutationObserver((mutations) => {
      checkOverflow()
    })

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true
    })

    // Перевіряємо періодично про всяк випадок
    const interval = setInterval(checkOverflow, 500)

    // Перевіряємо при фокусі та кліку, але не блокуємо події
    const handleFocus = () => {
      setTimeout(checkOverflow, 50)
    }
    
    const handleClick = (e: MouseEvent) => {
      // Не блокуємо кліки, тільки перевіряємо
      setTimeout(checkOverflow, 50)
    }

    window.addEventListener('focus', handleFocus)
    document.addEventListener('click', handleClick, true)

    return () => {
      observer.disconnect()
      clearInterval(interval)
      window.removeEventListener('focus', handleFocus)
      document.removeEventListener('click', handleClick, true)
      clearStyles()
    }
  }, [])

  return null
}

