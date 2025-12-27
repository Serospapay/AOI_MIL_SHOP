const CACHE_NAME = 'mil-spec-shop-v1'
const STATIC_CACHE = 'mil-spec-static-v1'
const DYNAMIC_CACHE = 'mil-spec-dynamic-v1'

// Версія кешу - змінюємо при оновленні
const CACHE_VERSION = 'v1.0.1'

const STATIC_ASSETS = [
  '/',
  '/products',
  '/cart',
  '/login',
  '/register',
]

// Install event - кешування статичних ресурсів
self.addEventListener('install', (event) => {
  console.log('[SW] Installing Service Worker version:', CACHE_VERSION)
  
  event.waitUntil(
    caches.open(`${STATIC_CACHE}-${CACHE_VERSION}`).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((error) => {
        console.error('[SW] Cache addAll failed:', error)
      })
    })
  )
  self.skipWaiting()
})

// Activate event - очищення старих кешів
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating Service Worker version:', CACHE_VERSION)
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => {
            // Видаляємо всі старі версії кешів
            return !name.includes(`${STATIC_CACHE}-${CACHE_VERSION}`) && 
                   !name.includes(`${DYNAMIC_CACHE}-${CACHE_VERSION}`)
          })
          .map((name) => {
            console.log('[SW] Deleting old cache:', name)
            return caches.delete(name)
          })
      )
    }).then(() => {
      console.log('[SW] Old caches cleared')
      return self.clients.claim()
    })
  )
})

// Fetch event - стратегія кешування
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Пропускаємо запити до API та зовнішніх ресурсів
  if (url.pathname.startsWith('/api/') || url.origin !== self.location.origin) {
    return
  }

  // НЕ кешуємо _next/static файли - вони мають хеші і кешуються браузером
  if (url.pathname.startsWith('/_next/static/')) {
    return
  }

  // НЕ кешуємо файли з хешами (CSS, JS з build)
  if (url.pathname.match(/\.(js|css|woff|woff2|ttf|eot)$/)) {
    return
  }

  // Стратегія: Network First для динамічного контенту
  if (url.pathname.startsWith('/products/') || url.pathname.startsWith('/admin/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Кешуємо тільки успішні відповіді
          if (response.status === 200 && response.type === 'basic') {
            const responseClone = response.clone()
            caches.open(`${DYNAMIC_CACHE}-${CACHE_VERSION}`).then((cache) => {
              cache.put(request, responseClone)
            })
          }
          return response
        })
        .catch(() => {
          return caches.match(request)
        })
    )
    return
  }

  // Стратегія: Network First для всіх інших запитів (не Cache First!)
  event.respondWith(
    fetch(request)
      .then((response) => {
        // Кешуємо тільки успішні відповіді
        if (response.status === 200 && response.type === 'basic') {
          const responseClone = response.clone()
          caches.open(`${STATIC_CACHE}-${CACHE_VERSION}`).then((cache) => {
            cache.put(request, responseClone)
          })
        }
        return response
      })
      .catch(() => {
        // Тільки якщо мережа недоступна - використовуємо кеш
        return caches.match(request)
      })
  )
})

