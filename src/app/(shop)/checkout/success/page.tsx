'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Button from '@/components/ui/Button'

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams()
  const orderNumber = searchParams.get('orderNumber')

  return (
    <>
      <Header />
      <main className="min-h-screen bg-tactical-white py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <div className="card-tactical text-center">
              <div className="mb-6">
                <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white text-3xl font-bold">✓</span>
                </div>
                <h1 className="heading-tactical text-3xl mb-4">Замовлення прийнято!</h1>
                {orderNumber && (
                  <p className="text-charcoal-grey text-lg mb-2">
                    Номер замовлення: <span className="font-bold text-matte-black">{orderNumber}</span>
                  </p>
                )}
                <p className="text-charcoal-grey">
                  Ми надішлемо вам підтвердження на email та оновимо статус замовлення.
                </p>
              </div>

              <div className="space-y-4">
                <Link href="/products">
                  <Button className="w-full">Продовжити покупки</Button>
                </Link>
                {orderNumber && (
                  <Link href={`/orders/track?orderNumber=${orderNumber}`}>
                    <Button variant="secondary" className="w-full">
                      Відстежити замовлення
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

