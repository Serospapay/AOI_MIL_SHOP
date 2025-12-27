'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Header from '@/components/layout/Header'

export default function ProductError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Product page error:', error)
  }, [error])

  return (
    <>
      <Header />
      <main className="min-h-screen bg-tactical-white py-12">
        <div className="container-tactical">
          <div className="card-tactical max-w-2xl mx-auto text-center py-16">
            <h2 className="text-2xl font-bold text-matte-black mb-4 uppercase tracking-tactical-wide">Помилка завантаження товару</h2>
            <p className="text-charcoal/70 mb-8 text-lg leading-relaxed">
              Не вдалося завантажити інформацію про товар. Спробуйте оновити сторінку або повернутися до каталогу.
            </p>
            <div className="flex gap-4 justify-center">
              <Button onClick={reset}>Спробувати знову</Button>
              <Link href="/products">
                <Button variant="secondary">До каталогу</Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
