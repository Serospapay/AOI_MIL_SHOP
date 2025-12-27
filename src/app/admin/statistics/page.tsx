'use client'

import { useState, useEffect } from 'react'
import ClientPrice from '@/components/ui/ClientPrice'
import type { Order } from '@/types/order'

interface Statistics {
  totalRevenue: number
  totalOrders: number
  averageOrderValue: number
  ordersByStatus: Record<string, number>
  revenueByMonth: Array<{ month: string; revenue: number }>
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

export default function AdminStatisticsPage() {
  const [stats, setStats] = useState<Statistics | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadStatistics()
  }, [])

  const loadStatistics = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/orders')
      const data = await response.json()
      if (data.success) {
        const orders: Order[] = data.data

        // Розрахунок статистики
        const paidOrders = orders.filter((o) => o.paymentStatus === 'paid')
        const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0)
        const totalOrders = orders.length
        const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

        // Статистика за статусами
        const ordersByStatus: Record<string, number> = {}
        orders.forEach((order) => {
          ordersByStatus[order.orderStatus] = (ordersByStatus[order.orderStatus] || 0) + 1
        })

        // Статистика за місяцями
        const revenueByMonth: Record<string, number> = {}
        paidOrders.forEach((order) => {
          const month = new Date(order.createdAt).toLocaleDateString('uk-UA', {
            year: 'numeric',
            month: 'long',
          })
          revenueByMonth[month] = (revenueByMonth[month] || 0) + order.total
        })

        setStats({
          totalRevenue,
          totalOrders,
          averageOrderValue,
          ordersByStatus,
          revenueByMonth: Object.entries(revenueByMonth).map(([month, revenue]) => ({
            month,
            revenue,
          })),
        })
      }
    } catch (error) {
      console.error('Failed to load statistics:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return <div className="text-center py-12 text-gray-400">Завантаження...</div>
  }

  if (!stats) {
    return (
      <div className="glass-smoked rounded-sm text-center py-12 border border-stealth-olive/30">
        <p className="text-gray-400 text-base leading-relaxed">Немає даних</p>
      </div>
    )
  }

  return (
    <div className="min-w-0 max-w-full overflow-hidden">
      <h1 className="text-3xl md:text-4xl font-black text-gray-100 mb-6 md:mb-8 tracking-tactical-wide uppercase font-display">
        Статистика
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
          <h3 className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">
            Загальний дохід
          </h3>
          <ClientPrice
            price={stats.totalRevenue}
            className="text-3xl md:text-4xl font-black text-stealth-olive font-mono"
          />
        </div>

        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
          <h3 className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">
            Всього замовлень
          </h3>
          <p className="text-3xl md:text-4xl font-black text-stealth-olive font-mono">
            {stats.totalOrders}
          </p>
        </div>

        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
          <h3 className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">
            Середній чек
          </h3>
          <ClientPrice
            price={stats.averageOrderValue}
            className="text-3xl md:text-4xl font-black text-stealth-olive font-mono"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
          <h2 className="text-xl font-black text-gray-100 mb-4 uppercase tracking-wider font-display">
            Замовлення за статусами
          </h2>
          <div className="space-y-3">
            {Object.entries(stats.ordersByStatus).map(([status, count]) => (
              <div key={status} className="flex justify-between items-center py-2 border-b border-stealth-olive/20 last:border-b-0">
                <span className="text-gray-300 text-sm uppercase tracking-wider">
                  {getStatusLabel(status)}:
                </span>
                <span className="font-black text-gray-100 font-mono text-sm">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
          <h2 className="text-xl font-black text-gray-100 mb-4 uppercase tracking-wider font-display">
            Дохід за місяцями
          </h2>
          <div className="space-y-3">
            {stats.revenueByMonth.map(({ month, revenue }) => (
              <div key={month} className="flex justify-between items-center py-2 border-b border-stealth-olive/20 last:border-b-0">
                <span className="text-gray-300 text-sm">{month}:</span>
                <ClientPrice
                  price={revenue}
                  className="font-black text-stealth-olive font-mono text-sm"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

