import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import connectDB from '@/lib/db/mongoose'
import Order from '@/lib/db/models/Order'
import Product from '@/lib/db/models/Product'
import ClientPrice from '@/components/ui/ClientPrice'
import DashboardStats from '@/components/admin/DashboardStats'

async function getDashboardStats() {
  await connectDB()

  const [
    totalOrders,
    totalRevenue,
    totalProducts,
    recentOrders,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Product.countDocuments({ isActive: true }),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('orderNumber total orderStatus createdAt')
      .lean(),
  ])

  return {
    totalOrders,
    totalRevenue: totalRevenue[0]?.total || 0,
    totalProducts,
    recentOrders,
  }
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: 'Очікує',
    processing: 'Обробляється',
    shipped: 'Відправлено',
    delivered: 'Доставлено',
    cancelled: 'Скасовано',
  }
  return labels[status] || status
}

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions)
  const stats = await getDashboardStats()

  return (
    <div className="min-w-0 max-w-full overflow-hidden">
      <h1 className="text-3xl md:text-4xl font-black text-gray-100 mb-6 md:mb-8 tracking-tactical-wide uppercase font-display">
        Дашборд
      </h1>

      {/* Статистика */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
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
            Загальний дохід
          </h3>
          <ClientPrice
            price={stats.totalRevenue}
            className="text-3xl md:text-4xl font-black text-stealth-olive font-mono"
          />
        </div>

        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
          <h3 className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">
            Активних товарів
          </h3>
          <p className="text-3xl md:text-4xl font-black text-stealth-olive font-mono">
            {stats.totalProducts}
          </p>
        </div>
      </div>

      {/* Останні замовлення */}
      <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
        <h2 className="text-xl font-black text-gray-100 mb-4 uppercase tracking-wider font-display">
          Останні замовлення
        </h2>
        {stats.recentOrders.length === 0 ? (
          <p className="text-gray-400 text-sm">Немає замовлень</p>
        ) : (
          <div className="overflow-x-auto">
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
                    Сума
                  </th>
                  <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                    Статус
                  </th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order: any) => (
                  <tr key={order._id} className="border-b border-stealth-olive/20 last:border-b-0">
                    <td className="py-3 px-2 text-gray-300 text-xs font-mono">
                      #{order.orderNumber}
                    </td>
                    <td className="py-3 px-2 text-gray-400 text-xs">
                      {new Date(order.createdAt).toLocaleDateString('uk-UA')}
                    </td>
                    <td className="py-3 px-2">
                      <ClientPrice
                        price={order.total}
                        className="font-black text-stealth-olive font-mono text-xs"
                      />
                    </td>
                    <td className="py-3 px-2">
                      <span className="px-2 py-1 bg-stealth-gunmetal border border-stealth-olive/30 rounded-sm font-bold text-xs uppercase tracking-wider text-gray-300">
                        {getStatusLabel(order.orderStatus)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Графіки та аналітика */}
      <div className="mt-6 md:mt-8">
        <DashboardStats />
      </div>
    </div>
  )
}

