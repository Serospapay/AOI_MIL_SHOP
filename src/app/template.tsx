'use client'

import { useEffect } from 'react'
import Footer from '@/components/layout/Footer'

/**
 * Template для стабілізації рендерингу між переходами
 * Запобігає layout shift при навігації між сторінками
 */
export default function Template({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Запобігання scroll jump при переході між сторінками
    const scrollPosition = window.scrollY
    
    return () => {
      // Зберігаємо позицію скролу при unmount
      requestAnimationFrame(() => {
        window.scrollTo(0, scrollPosition)
      })
    }
  }, [])

  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1">
        {children}
      </div>
      <Footer />
    </div>
  )
}

