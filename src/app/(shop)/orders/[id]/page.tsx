'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useParams } from 'next/navigation'
import Header from '@/components/layout/Header'
import ClientPrice from '@/components/ui/ClientPrice'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import SafeImage from '@/components/ui/SafeImage'
import type { Order } from '@/types/order'

export default function OrderDetailPage() {
  const { id } = useParams()
  const { data: session } = useSession()
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (id && session) {
      fetch(`/api/orders/${id}`)
        .then((res) => {
          if (!res.ok) throw new Error('Failed to fetch order')
          return res.json()
        })
        .then((data) => {
          if (data.success) {
            setOrder(data.data)
          }
        })
        .catch((error) => {
          console.error('[OrderDetailPage] Error loading order:', error)
        })
        .finally(() => setIsLoading(false))
    }
  }, [id, session])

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

  if (isLoading) {
    return (
      <>
        <Header />
        <main className="min-h-screen py-8 md:py-12">
          <div className="container-tactical">
            <div className="text-center py-12 text-gray-400">Завантаження...</div>
          </div>
        </main>
      </>
    )
  }

  if (!order) {
    return (
      <>
        <Header />
        <main className="min-h-screen py-8 md:py-12">
          <div className="container-tactical">
            <div className="glass-smoked rounded-sm p-12 text-center border border-stealth-olive/30">
              <p className="text-gray-400 mb-6 text-base leading-relaxed">Замовлення не знайдено</p>
              <Link href="/orders">
                <Button className="text-sm py-2.5">Повернутися до замовлень</Button>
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
      <main className="min-h-screen bg-stealth-black py-8 md:py-12">
        <div className="container-tactical max-w-5xl">
          <div className="mb-4">
            <Link href="/orders">
              <Button variant="secondary" className="text-xs py-2 px-4">← Назад до замовлень</Button>
            </Link>
          </div>

          <div className="mb-6 md:mb-8">
            <h1 className="text-3xl md:text-4xl font-black text-gray-100 tracking-tactical-wide uppercase font-display">
              Замовлення #{order.orderNumber}
            </h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Товари */}
            <div className="lg:col-span-2 space-y-4">
              <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
                <h2 className="text-xl font-black text-gray-100 mb-4 uppercase tracking-wider font-display">
                  Товари
                </h2>
                <div className="space-y-4">
                  {order.items.map((item, index) => (
                    <div key={index} className="flex gap-4 pb-4 border-b border-stealth-olive/30 last:border-b-0 last:pb-0">
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 bg-stealth-black rounded-sm overflow-hidden flex-shrink-0 border border-stealth-olive/30">
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="96px"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-black text-gray-100 mb-2 text-sm sm:text-base uppercase tracking-tight font-display line-clamp-2">{item.name}</h3>
                        {item.variant && (
                          <div className="flex flex-wrap gap-2 mb-2">
                            {item.variant.size && (
                              <span className="px-2 py-1 glass-smoked-light text-gray-300 text-[10px] font-semibold rounded-sm border border-stealth-olive/30 uppercase tracking-wider">
                                {item.variant.size}
                              </span>
                            )}
                            {item.variant.color && (
                              <span className="px-2 py-1 glass-smoked-light text-gray-300 text-[10px] font-semibold rounded-sm border border-stealth-olive/30 uppercase tracking-wider">
                                {item.variant.color}
                              </span>
                            )}
                            {item.variant.camouflage && (
                              <span className="px-2 py-1 glass-smoked-light text-gray-300 text-[10px] font-semibold rounded-sm border border-stealth-olive/30 uppercase tracking-wider">
                                {item.variant.camouflage}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-gray-400 uppercase tracking-wider">
                            {item.quantity} × <ClientPrice price={item.price} className="text-gray-300 font-mono text-xs" />
                          </p>
                          <ClientPrice 
                            price={item.price * item.quantity} 
                            className="text-base sm:text-lg font-black text-stealth-olive font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Інформація про замовлення */}
            <div className="space-y-4">
              <div className="glass-smoked rounded-sm p-4 sm:p-5 border border-stealth-border">
                <h2 className="text-base font-black text-gray-100 mb-3 uppercase tracking-wider font-display">
                  Статус
                </h2>
                <div className="space-y-3">
                  <div>
                    <span className="text-xs text-gray-400 uppercase tracking-wider">Статус замовлення:</span>
                    <div className="mt-1.5">
                      <span className="px-3 py-1.5 bg-stealth-gunmetal/20 text-gray-300 border border-stealth-olive/30 rounded-sm font-semibold text-xs">
                        {getStatusLabel(order.orderStatus)}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-400 uppercase tracking-wider">Оплата:</span>
                    <div className="mt-1.5">
                      <span className={`px-3 py-1.5 rounded-sm font-semibold text-xs ${
                        order.paymentStatus === 'paid' 
                          ? 'bg-stealth-olive/20 text-stealth-olive border border-stealth-olive/30'
                          : 'bg-stealth-signal/20 text-stealth-signal border border-stealth-signal/30'
                      }`}>
                        {order.paymentStatus === 'paid' ? 'Оплачено' : 'Не оплачено'}
                      </span>
                    </div>
                  </div>
                  {order.trackingNumber && (
                    <div>
                      <span className="text-xs text-gray-400 uppercase tracking-wider">Трекінг:</span>
                      <div className="mt-1.5">
                        <span className="font-mono font-bold text-gray-100 text-xs">{order.trackingNumber}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="glass-smoked rounded-sm p-4 sm:p-5 border border-stealth-border">
                <h2 className="text-base font-black text-gray-100 mb-3 uppercase tracking-wider font-display">
                  Доставка
                </h2>
                <div className="space-y-2 text-gray-300 text-xs">
                  <p>
                    <span className="font-bold uppercase tracking-wider">Місто:</span> <span className="text-gray-300 ml-2">{order.delivery.city}</span>
                  </p>
                  <p>
                    <span className="font-bold uppercase tracking-wider">Відділення:</span> <span className="text-gray-300 ml-2">{order.delivery.warehouse}</span>
                  </p>
                  <p>
                    <span className="font-bold uppercase tracking-wider">Адреса:</span> <span className="text-gray-300 ml-2">{order.delivery.warehouseAddress}</span>
                  </p>
                </div>
              </div>

              <div className="glass-smoked rounded-sm p-4 sm:p-5 border border-stealth-border">
                <h2 className="text-base font-black text-gray-100 mb-3 uppercase tracking-wider font-display">
                  Контакти
                </h2>
                <div className="space-y-2 text-gray-300 text-xs">
                  <p>
                    <span className="font-bold uppercase tracking-wider">Ім&apos;я:</span> <span className="text-gray-300 ml-2">{order.customerInfo.name}</span>
                  </p>
                  <p>
                    <span className="font-bold uppercase tracking-wider">Email:</span> <span className="text-gray-300 ml-2">{order.customerInfo.email}</span>
                  </p>
                  <p>
                    <span className="font-bold uppercase tracking-wider">Телефон:</span> <span className="text-gray-300 ml-2 font-mono">{order.customerInfo.phone}</span>
                  </p>
                </div>
              </div>

              <div className="glass-smoked rounded-sm p-4 sm:p-5 border border-stealth-border">
                <h2 className="text-base font-black text-gray-100 mb-3 uppercase tracking-wider font-display">
                  Підсумок
                </h2>
                <div className="space-y-2">
                  <div className="flex justify-between text-gray-400 text-xs">
                    <span className="uppercase tracking-wider">Підсумок:</span>
                    <ClientPrice price={order.subtotal} className="font-bold text-gray-100 font-mono text-xs" />
                  </div>
                  {order.discount && (
                    <div className="flex justify-between text-stealth-signal items-center text-xs">
                      <span className="uppercase tracking-wider">Знижка:</span>
                      <div className="flex items-center">
                        <span className="font-bold font-mono mr-1">-</span>
                        <ClientPrice price={order.discount} className="font-bold font-mono text-xs" />
                      </div>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-400 text-xs">
                    <span className="uppercase tracking-wider">Доставка:</span>
                    <ClientPrice price={order.delivery.shippingCost} className="font-bold text-gray-100 font-mono text-xs" />
                  </div>
                  <div className="border-t-2 border-stealth-olive/30 pt-3 mt-3">
                    <div className="flex justify-between items-center">
                      <span className="font-black text-base text-gray-100 uppercase tracking-wider">Всього:</span>
                      <ClientPrice price={order.total} className="font-black text-xl text-stealth-olive font-mono" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-xs text-gray-500 uppercase tracking-wider">
                Дата створення: <span className="text-gray-400">{formatDate(order.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
