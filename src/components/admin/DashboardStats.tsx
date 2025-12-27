'use client'

import { useState, useEffect } from 'react'
import DashboardCharts from './DashboardCharts'

interface StatisticsData {
  overview: {
    totalOrders: number
    totalRevenue: number
    totalProducts: number
    totalUsers: number
  }
  ordersByStatus: Array<{ status: string; count: number }>
  revenueByDay: Array<{ date: string; revenue: number }>
  ordersByDay: Array<{ date: string; count: number }>
  topProducts: Array<{ productName: string; totalSold: number; revenue: number }>
  categoryStats: Array<{ category: string; count: number; totalStock: number }>
}

export default function DashboardStats() {
  const [stats, setStats] = useState<StatisticsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/admin/statistics')
        const data = await response.json()
        
        if (data.success && data.data) {
          setStats(data.data)
        }
      } catch (error) {
        console.error('Failed to fetch statistics:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (isLoading) {
    return (
      <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
        <div className="text-gray-400 text-sm">Завантаження статистики...</div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
        <div className="text-gray-400 text-sm">Не вдалося завантажити статистику</div>
      </div>
    )
  }

  return (
    <DashboardCharts
      revenueByDay={stats.revenueByDay}
      ordersByDay={stats.ordersByDay}
      ordersByStatus={stats.ordersByStatus}
      topProducts={stats.topProducts}
    />
  )
}

