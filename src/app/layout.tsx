import type { Metadata } from 'next'
import { Inter, Rajdhani, Orbitron } from 'next/font/google'
import './globals.css'
import SessionProvider from '@/components/providers/SessionProvider'
import StripeProvider from '@/components/providers/StripeProvider'
import StoreHydrationProvider from '@/components/providers/StoreHydrationProvider'
import PWARegister from '@/components/shared/PWARegister'
import DevCacheClear from '@/components/shared/DevCacheClear'

const inter = Inter({ 
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
  display: 'block', // Змінюємо на block для запобігання FOUT
  preload: true,
})

const rajdhani = Rajdhani({ 
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-rajdhani',
  display: 'block', // Змінюємо на block для запобігання FOUT
  preload: true,
})

const orbitron = Orbitron({ 
  weight: ['400', '500', '600', '700', '900'],
  subsets: ['latin'],
  variable: '--font-orbitron',
  display: 'block', // Змінюємо на block для запобігання FOUT
  preload: true,
})

export const metadata: Metadata = {
  title: 'Mil-Spec Shop | Військовий одяг та тактичне спорядження',
  description: 'Надійний магазин військового одягу та тактичного спорядження',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Mil-Spec Shop',
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#556B2F',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const isDev = process.env.NODE_ENV === 'development'

  return (
    <html lang="uk">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        {isDev && (
          <>
            <meta httpEquiv="Cache-Control" content="no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0" />
            <meta httpEquiv="Pragma" content="no-cache" />
            <meta httpEquiv="Expires" content="0" />
          </>
        )}
      </head>
      <body className={`${inter.variable} ${rajdhani.variable} ${orbitron.variable} font-sans`}>
        <DevCacheClear />
        <PWARegister />
        <StoreHydrationProvider>
          <SessionProvider>
            <StripeProvider>{children}</StripeProvider>
          </SessionProvider>
        </StoreHydrationProvider>
      </body>
    </html>
  )
}
