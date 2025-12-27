/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Вимикаємо оптимізацію повністю - використовуємо звичайні img теги
    unoptimized: true,
    // Додаємо remotePatterns на всяк випадок
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'https',
        hostname: '**', // Дозволяємо всі HTTPS домени
      },
    ],
  },
  experimental: {
    optimizePackageImports: ['@/components', '@/lib'],
    // Запобігання layout shift
    // optimizeCss: true, // Вимикаємо через проблеми з critters
  },
  // PWA налаштування та запобігання кешуванню в режимі розробки
  async headers() {
    const isDev = process.env.NODE_ENV === 'development'
    
    const headers = [
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, must-revalidate',
          },
          {
            key: 'Service-Worker-Allowed',
            value: '/',
          },
        ],
      },
    ]

    // В режимі розробки додаємо headers для запобігання кешування
    if (isDev) {
      headers.push({
        source: '/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
          },
          {
            key: 'Pragma',
            value: 'no-cache',
          },
          {
            key: 'Expires',
            value: '0',
          },
        ],
      })
    }

    return headers
  },
  // Вимикаємо webpack cache для стабільності
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      }
    }
    return config
  },
}

module.exports = nextConfig
