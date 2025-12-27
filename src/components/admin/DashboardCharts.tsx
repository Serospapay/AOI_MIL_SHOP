'use client'

import { useState, useEffect } from 'react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface DashboardChartsProps {
  revenueByDay: Array<{ date: string; revenue: number }>
  ordersByDay: Array<{ date: string; count: number }>
  ordersByStatus: Array<{ status: string; count: number }>
  topProducts: Array<{ productName: string; totalSold: number; revenue: number }>
}

const COLORS = ['#556B2F', '#81613E', '#36454F', '#8B7355', '#6B8E23']

export default function DashboardCharts({
  revenueByDay,
  ordersByDay,
  ordersByStatus,
  topProducts,
}: DashboardChartsProps) {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) {
    return <div className="text-gray-400 text-sm">Завантаження графіків...</div>
  }

  // Форматування дат для відображення
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit' })
  }

  // Об'єднання даних по днях
  const combinedDailyData = revenueByDay.map((rev) => {
    const orders = ordersByDay.find((o) => o.date === rev.date)
    return {
      date: formatDate(rev.date),
      revenue: rev.revenue,
      orders: orders?.count || 0,
    }
  })

  return (
    <div className="space-y-6">
      {/* Графік доходу та замовлень */}
      <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
        <h3 className="text-lg font-black text-gray-100 mb-4 uppercase tracking-wider font-display">
          Дохід та замовлення (останні 7 днів)
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={combinedDailyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#556B2F" opacity={0.3} />
            <XAxis
              dataKey="date"
              stroke="#9CA3AF"
              style={{ fontSize: '12px' }}
            />
            <YAxis
              yAxisId="left"
              stroke="#9CA3AF"
              style={{ fontSize: '12px' }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              stroke="#9CA3AF"
              style={{ fontSize: '12px' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1A1A1A',
                border: '1px solid #556B2F',
                borderRadius: '4px',
                color: '#E5E7EB',
              }}
            />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="revenue"
              stroke="#556B2F"
              strokeWidth={2}
              name="Дохід (₴)"
              dot={{ fill: '#556B2F', r: 4 }}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="orders"
              stroke="#81613E"
              strokeWidth={2}
              name="Замовлення"
              dot={{ fill: '#81613E', r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Графік замовлень по статусах */}
        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
          <h3 className="text-lg font-black text-gray-100 mb-4 uppercase tracking-wider font-display">
            Замовлення по статусах
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={ordersByStatus}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ status, count }) => `${status}: ${count}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {ordersByStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1A1A1A',
                  border: '1px solid #556B2F',
                  borderRadius: '4px',
                  color: '#E5E7EB',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Топ товарів */}
        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
          <h3 className="text-lg font-black text-gray-100 mb-4 uppercase tracking-wider font-display">
            Топ товарів за продажами
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topProducts}>
              <CartesianGrid strokeDasharray="3 3" stroke="#556B2F" opacity={0.3} />
              <XAxis
                dataKey="productName"
                stroke="#9CA3AF"
                style={{ fontSize: '10px' }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1A1A1A',
                  border: '1px solid #556B2F',
                  borderRadius: '4px',
                  color: '#E5E7EB',
                }}
              />
              <Bar dataKey="totalSold" fill="#556B2F" name="Продано" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

