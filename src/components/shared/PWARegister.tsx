'use client'

import { useEffect } from 'react'

export default function PWARegister() {
  useEffect(() => {
    if (typeof window === 'undefined') return
    
    const isDev = process.env.NODE_ENV === 'development'
    
    // В режимі розробки - вимикаємо Service Worker та очищаємо кеш
    if (isDev) {
      if ('serviceWorker' in navigator) {
        // Спочатку видаляємо всі зареєстровані Service Workers
        navigator.serviceWorker.getRegistrations().then((registrations) => {
          registrations.forEach((registration) => {
            registration.unregister().then((success) => {
              if (success) {
                console.log('🧹 Service Worker unregistered in dev mode')
              }
            })
          })
        })
        
        // Очищаємо всі кеші
        if ('caches' in window) {
          caches.keys().then((cacheNames) => {
            return Promise.all(
              cacheNames.map((cacheName) => {
                console.log('🧹 Deleting cache:', cacheName)
                return caches.delete(cacheName)
              })
            )
          }).then(() => {
            console.log('🧹 All caches cleared in dev mode')
          })
        }
      }
      return // Не реєструємо Service Worker в dev режимі
    }
    
    // В production - реєструємо Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('✅ Service Worker registered:', registration)
          
          // Перевіряємо оновлення кожні 60 секунд
          setInterval(() => {
            registration.update()
          }, 60000)
        })
        .catch((error) => {
          console.error('❌ Service Worker registration failed:', error)
        })
    }
  }, [])

  return null
}

