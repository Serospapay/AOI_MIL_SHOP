'use client'

import { useEffect } from 'react'
import Header from '@/components/layout/Header'
import Button from '@/components/ui/Button'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <>
      <Header />
      <main className="min-h-screen flex items-center justify-center bg-tactical-white py-16 px-4">
        <div className="card-tactical max-w-md text-center py-16">
          <h2 className="text-2xl font-bold text-matte-black mb-4 uppercase tracking-tactical-wide">Помилка</h2>
          <p className="text-charcoal/70 mb-8 text-lg leading-relaxed">
            Щось пішло не так. Спробуйте оновити сторінку.
          </p>
          <Button onClick={reset}>
            Спробувати знову
          </Button>
        </div>
      </main>
    </>
  )
}
