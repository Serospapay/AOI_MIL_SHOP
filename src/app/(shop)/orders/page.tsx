'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Header from '@/components/layout/Header'
import { formatPrice } from '@/lib/utils/helpers'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import type { Order } from '@/types/order'

export default function OrdersPage() {
  const { data: session } = useSession()
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (session?.user) {
      fetch('/api/orders')
        .then((res) => {
          if (!res.ok) throw new Error('Failed to fetch orders')
          return res.json()
        })
        .then((data) => {
          if (data.success) {
            setOrders(data.data || [])
          }
        })
        .catch((error) => {
          console.error('[OrdersPage] Error loading orders:', error)
        })
        .finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [session])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('uk-UA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: 'Очікує обробки',
      processing: 'В обробці',
      shipped: 'Відправлено',
      delivered: 'Доставлено',
      cancelled: 'Скасовано',
    }
    return labels[status] || status
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
      processing: 'bg-blue-50 text-blue-700 border-blue-200',
      shipped: 'bg-purple-50 text-purple-700 border-purple-200',
      delivered: 'bg-green-50 text-green-700 border-green-200',
      cancelled: 'bg-red-50 text-red-700 border-red-200',
    }
    return colors[status] || 'bg-gray-50 text-gray-700 border-gray-200'
  }

  if (!session) {
    return (
      <>
        <Header />
        <main className="min-h-screen py-16">
          <div className="container-tactical">
            <div className="glass-smoked rounded-sm p-20 text-center border border-stealth-olive/30">
              <p className="text-gray-400 mb-10 text-lg leading-relaxed">Для перегляду замовлень необхідно увійти</p>
              <Link href="/login">
                <Button>Увійти</Button>
              </Link>
            </div>
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <Header />
      <main className="min-h-screen py-8 md:py-12">
        <div className="container-tactical">
          <div className="mb-6 md:mb-8">
            <h1 className="text-3xl md:text-4xl font-black text-gray-100 mb-3 tracking-tactical-wide uppercase font-display">
              Мої замовлення
            </h1>
            <p className="text-base text-gray-400 max-w-2xl leading-relaxed">
              Перегляньте історію ваших замовлень
            </p>
          </div>

          {isLoading ? (
            <div className="text-center py-12 text-gray-400">Завантаження...</div>
          ) : orders.length === 0 ? (
            <div className="glass-smoked rounded-sm p-12 text-center border border-stealth-olive/30">
              <p className="text-gray-400 mb-6 text-base leading-relaxed">У вас поки що немає замовлень</p>
              <Link href="/products">
                <Button className="text-sm py-2.5">Перейти до каталогу</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order._id} className="glass-smoked rounded-sm p-4 sm:p-5 border border-stealth-olive/30 hover:border-stealth-olive/50 hover:shadow-glass transition-all duration-500">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3 mb-4">
                        <h3 className="text-lg md:text-xl font-black text-gray-100 uppercase tracking-tight font-display">
                          Замовлення #{order.orderNumber}
                        </h3>
                        <span
                          className={`px-3 py-1.5 rounded-sm font-bold text-xs border uppercase tracking-wider ${
                            order.orderStatus === 'delivered' 
                              ? 'bg-stealth-olive/20 text-stealth-olive border-stealth-olive/50'
                              : order.orderStatus === 'cancelled'
                              ? 'bg-red-950/30 text-red-400 border-red-900/50'
                              : 'glass-smoked-light text-gray-300 border-stealth-olive/30'
                          }`}
                        >
                          {getStatusLabel(order.orderStatus)}
                        </span>
                      </div>
                      <div className="space-y-2 text-gray-400 text-xs">
                        <p>
                          <span className="font-bold uppercase tracking-wider">Дата:</span> <span className="text-gray-300">{formatDate(order.createdAt)}</span>
                        </p>
                        <p>
                          <span className="font-bold uppercase tracking-wider">Товарів:</span> <span className="text-gray-300">{order.items.length}</span> • <span className="font-bold uppercase tracking-wider">Сума:</span> <span className="text-stealth-olive font-mono font-bold">{formatPrice(order.total)}</span>
                        </p>
                        {order.trackingNumber && (
                          <p>
                            <span className="font-bold uppercase tracking-wider">Трекінг:</span> <span className="text-gray-300 font-mono">{order.trackingNumber}</span>
                          </p>
                        )}
                      </div>
                    </div>
                    <div>
                      <Link href={`/orders/${order._id}`}>
                        <Button variant="secondary" className="text-xs py-2 px-4">Деталі</Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  )
}
