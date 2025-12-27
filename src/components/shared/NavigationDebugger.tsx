'use client'

import { useEffect } from 'react'

/**
 * Діагностичний компонент для виявлення проблем з навігацією
 * Використовується тільки в режимі розробки
 */
export default function NavigationDebugger() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') return

    const checkNavigationBlockers = () => {
      // Перевіряємо наявність overlay елементів
      const lightbox = document.querySelector('[data-lightbox]')
      const cartDrawer = document.querySelector('[data-cart-drawer]')
      
      // Перевіряємо body стилі
      const bodyOverflow = document.body.style.overflow
      const bodyPointerEvents = document.body.style.pointerEvents
      
      // Перевіряємо елементи з високим z-index
      const highZIndexElements = Array.from(document.querySelectorAll('*')).filter((el) => {
        const zIndex = window.getComputedStyle(el).zIndex
        return zIndex && parseInt(zIndex) > 50
      })

      // Перевіряємо елементи з pointer-events: none на батьківських елементах
      const links = Array.from(document.querySelectorAll('a[href]'))
      const blockedLinks = links.filter((link) => {
        let element: HTMLElement | null = link
        while (element) {
          const pointerEvents = window.getComputedStyle(element).pointerEvents
          if (pointerEvents === 'none') {
            return true
          }
          element = element.parentElement
        }
        return false
      })

      if (lightbox || cartDrawer || bodyOverflow === 'hidden' || bodyPointerEvents === 'none' || blockedLinks.length > 0 || highZIndexElements.length > 5) {
        console.warn('[NavigationDebugger] Потенційні блокувальники навігації:', {
          lightbox: !!lightbox,
          cartDrawer: !!cartDrawer,
          bodyOverflow,
          bodyPointerEvents,
          highZIndexElements: highZIndexElements.length,
          blockedLinks: blockedLinks.length,
        })
      }
    }

    // Перевіряємо при завантаженні
    checkNavigationBlockers()

    // Перевіряємо при кліку
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement
      const link = target.closest('a[href]')
      
      if (link) {
        const href = link.getAttribute('href')
        const pointerEvents = window.getComputedStyle(link).pointerEvents
        
        if (pointerEvents === 'none') {
          console.warn('[NavigationDebugger] Клік на заблоковане посилання:', href)
        }
      }
    }, true)

    // Перевіряємо періодично
    const interval = setInterval(checkNavigationBlockers, 2000)

    return () => {
      clearInterval(interval)
    }
  }, [])

  return null
}

