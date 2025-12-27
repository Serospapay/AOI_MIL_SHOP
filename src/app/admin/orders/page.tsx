'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePermissions } from '@/hooks/usePermissions'
import ClientPrice from '@/components/ui/ClientPrice'
import Button from '@/components/ui/Button'
import type { Order } from '@/types/order'

export default function AdminOrdersPage() {
  const { hasPermission } = usePermissions()
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/orders')
      const data = await response.json()
      if (data.success) {
        setOrders(data.data)
      }
    } catch (error) {
      console.error('Failed to load orders:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    if (!hasPermission('orders', 'update')) {
      alert('У вас немає прав на оновлення замовлень')
      return
    }

    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderStatus: newStatus,
        }),
      })

      const data = await response.json()

      if (data.success) {
        loadOrders()
      } else {
        alert(data.message || 'Помилка при оновленні статусу')
      }
    } catch (error) {
      console.error('Failed to update order:', error)
      alert('Помилка при оновленні статусу')
    }
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: 'Очікує',
      processing: 'В обробці',
      shipped: 'Відправлено',
      delivered: 'Доставлено',
      cancelled: 'Скасовано',
    }
    return labels[status] || status
  }

  if (isLoading) {
    return <div className="text-center py-12 text-gray-400">Завантаження...</div>
  }

  return (
    <div className="min-w-0 max-w-full overflow-hidden">
      <h1 className="text-3xl md:text-4xl font-black text-gray-100 mb-6 md:mb-8 tracking-tactical-wide uppercase font-display">
        Управління замовленнями
      </h1>

      {orders.length === 0 ? (
        <div className="glass-smoked rounded-sm text-center py-12 border border-stealth-olive/30">
          <p className="text-gray-400 text-base leading-relaxed">Замовлень не знайдено</p>
        </div>
      ) : (
        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30 overflow-x-auto">
          <table className="w-full min-w-0">
            <thead>
              <tr className="border-b border-stealth-olive/30">
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Номер
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Дата
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Клієнт
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Сума
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Статус
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Оплата
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Дії
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="border-b border-stealth-olive/20 last:border-b-0">
                  <td className="py-3 px-2">
                    <Link
                      href={`/admin/orders/${order._id}`}
                      className="font-bold text-gray-100 hover:text-stealth-olive transition-colors text-sm font-mono"
                    >
                      #{order.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3 px-2 text-gray-400 text-xs">
                    {new Date(order.createdAt).toLocaleDateString('uk-UA')}
                  </td>
                  <td className="py-3 px-2 text-gray-300 text-xs">
                    {order.customerInfo.name}
                  </td>
                  <td className="py-3 px-2">
                    <ClientPrice
                      price={order.total}
                      className="font-black text-stealth-olive font-mono text-xs"
                    />
                  </td>
                  <td className="py-3 px-2">
                    {hasPermission('orders', 'update') ? (
                      <select
                        value={order.orderStatus}
                        onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                        className="px-3 py-1.5 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30 text-gray-100 text-xs focus:outline-none focus:border-stealth-olive focus:ring-0 transition-all duration-300 hover:border-stealth-olive/50"
                      >
                        <option value="pending">Очікує</option>
                        <option value="processing">В обробці</option>
                        <option value="shipped">Відправлено</option>
                        <option value="delivered">Доставлено</option>
                        <option value="cancelled">Скасовано</option>
                      </select>
                    ) : (
                      <span className="px-2 py-1 bg-stealth-gunmetal border border-stealth-olive/30 rounded-sm font-bold text-xs uppercase tracking-wider text-gray-300">
                        {getStatusLabel(order.orderStatus)}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-2">
                    <span
                      className={`px-2 py-1 rounded-sm font-bold text-xs uppercase tracking-wider border ${
                        order.paymentStatus === 'paid'
                          ? 'bg-stealth-olive/20 text-stealth-olive border-stealth-olive/30'
                          : 'bg-stealth-signal/20 text-stealth-signal border-stealth-signal/30'
                      }`}
                    >
                      {order.paymentStatus === 'paid' ? 'Оплачено' : 'Не оплачено'}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    <Link href={`/admin/orders/${order._id}`}>
                      <Button variant="secondary" className="text-xs py-2 px-3">
                        Деталі
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

