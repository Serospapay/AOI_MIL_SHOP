'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Компонент для гарантії роботи навігації
 * Виправляє проблеми з блокуванням кліків на посилання
 */
export default function NavigationGuard() {
  const pathname = usePathname()

  useEffect(() => {
    // Функція для виправлення проблем з навігацією
    const fixNavigation = () => {
      // Знаходимо всі посилання
      const links = document.querySelectorAll('a[href]')
      
      links.forEach((link) => {
        const htmlLink = link as HTMLElement
        
        // Гарантуємо, що pointer-events завжди auto
        if (window.getComputedStyle(htmlLink).pointerEvents === 'none') {
          htmlLink.style.pointerEvents = 'auto'
        }
        
        // Додаємо обробник для гарантії навігації
        const handleClick = (e: MouseEvent) => {
          const href = htmlLink.getAttribute('href')
          
          // Якщо посилання заблоковане, виправляємо це
          if (href && href.startsWith('/') && !href.startsWith('#')) {
            const computedStyle = window.getComputedStyle(htmlLink)
            if (computedStyle.pointerEvents === 'none') {
              e.preventDefault()
              e.stopPropagation()
              htmlLink.style.pointerEvents = 'auto'
              // Спробуємо клікнути знову
              setTimeout(() => {
                htmlLink.click()
              }, 10)
            }
          }
        }
        
        // Додаємо обробник тільки один раз
        if (!htmlLink.dataset.navGuard) {
          htmlLink.dataset.navGuard = 'true'
          htmlLink.addEventListener('click', handleClick, true)
        }
      })
    }

    // Виправляємо при зміні сторінки
    fixNavigation()

    // Виправляємо періодично
    const interval = setInterval(fixNavigation, 1000)

    // Виправляємо при зміні DOM
    const observer = new MutationObserver(() => {
      setTimeout(fixNavigation, 100)
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    })

    return () => {
      clearInterval(interval)
      observer.disconnect()
      
      // Cleanup обробників
      const links = document.querySelectorAll('a[data-nav-guard]')
      links.forEach((link) => {
        const htmlLink = link as HTMLElement
        delete htmlLink.dataset.navGuard
      })
    }
  }, [pathname])

  return null
}

