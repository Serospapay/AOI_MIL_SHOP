'use client'

import { useEffect } from 'react'

/**
 * Компонент для автоматичного очищення кешу браузера в режимі розробки
 * Видаляє localStorage та sessionStorage при оновленні сторінки
 */
export default function DevCacheClear() {
  useEffect(() => {
    // Перевіряємо чи ми в режимі розробки
    if (process.env.NODE_ENV !== 'development') {
      return
    }

    // Виконуємо очищення тільки після повного монтування компонента
    // Використовуємо setTimeout для запобігання блокування рендерингу
    const timeoutId = setTimeout(() => {
      try {
        // Очищаємо Service Worker кеші
        if ('serviceWorker' in navigator && 'caches' in window) {
          caches.keys().then((cacheNames) => {
            return Promise.all(
              cacheNames.map((cacheName) => {
                console.log('🧹 [Dev] Deleting cache:', cacheName)
                return caches.delete(cacheName)
              })
            )
          }).then(() => {
            console.log('🧹 [Dev] All Service Worker caches cleared')
          })
        }

        // Вимикаємо Service Worker в dev режимі
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.getRegistrations().then((registrations) => {
            registrations.forEach((registration) => {
              registration.unregister().then((success) => {
                if (success) {
                  console.log('🧹 [Dev] Service Worker unregistered')
                }
              })
            })
          })
        }

        // Створюємо унікальний ключ для відстеження оновлень
        const CACHE_VERSION_KEY = 'dev-cache-version'
        const currentVersion = Date.now().toString()
        const storedVersion = localStorage.getItem(CACHE_VERSION_KEY)

        // Якщо версія змінилась або це перший запуск - очищаємо кеш
        if (!storedVersion || storedVersion !== currentVersion) {
          // Очищаємо localStorage (крім важливих даних)
          const importantKeys = ['dev-cache-version', 'mil-spec-cart', 'mil-spec-wishlist']
          const keysToRemove: string[] = []
          
          for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i)
            if (key && !importantKeys.includes(key)) {
              keysToRemove.push(key)
            }
          }
          
          keysToRemove.forEach(key => localStorage.removeItem(key))
          
          // Очищаємо sessionStorage
          sessionStorage.clear()
          
          // Зберігаємо нову версію
          localStorage.setItem(CACHE_VERSION_KEY, currentVersion)
          
          console.log('🧹 [Dev] LocalStorage cache cleared')
        }
      } catch (error) {
        console.error('Error clearing dev cache:', error)
      }
    }, 100) // Невелика затримка для запобігання блокування рендерингу

    return () => {
      clearTimeout(timeoutId)
    }
  }, [])

  return null
}

