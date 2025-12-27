import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import connectDB from '@/lib/db/mongoose'
import Order from '@/lib/db/models/Order'
import Product from '@/lib/db/models/Product'
import User from '@/lib/db/models/User'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session || (session.user.role !== 'admin' && session.user.role !== 'moderator')) {
      return NextResponse.json(
        { success: false, message: 'Недостатньо прав доступу' },
        { status: 403 }
      )
    }

    await connectDB()

    // Статистика за останні 30 днів
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    // Статистика за останні 7 днів для графіка
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const [
      totalOrders,
      totalRevenue,
      totalProducts,
      totalUsers,
      ordersByStatus,
      revenueByDay,
      ordersByDay,
      topProducts,
      categoryStats,
    ] = await Promise.all([
      // Загальна кількість замовлень
      Order.countDocuments(),

      // Загальний дохід (тільки оплачені)
      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),

      // Кількість активних товарів
      Product.countDocuments({ isActive: true }),

      // Кількість користувачів
      User.countDocuments(),

      // Замовлення по статусах
      Order.aggregate([
        {
          $group: {
            _id: '$orderStatus',
            count: { $sum: 1 },
          },
        },
      ]),

      // Дохід по днях (останні 7 днів)
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: sevenDaysAgo },
            paymentStatus: 'paid',
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
            },
            revenue: { $sum: '$total' },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // Замовлення по днях (останні 7 днів)
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: sevenDaysAgo },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // Топ товарів за продажами
      Order.aggregate([
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.productId',
            totalSold: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          },
        },
        { $sort: { totalSold: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'products',
            localField: '_id',
            foreignField: '_id',
            as: 'product',
          },
        },
        { $unwind: '$product' },
        {
          $project: {
            productId: '$_id',
            productName: '$product.name',
            totalSold: 1,
            revenue: 1,
          },
        },
      ]),

      // Статистика по категоріях
      Product.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            totalStock: { $sum: '$stock' },
          },
        },
      ]),
    ])

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalOrders,
          totalRevenue: totalRevenue[0]?.total || 0,
          totalProducts,
          totalUsers,
        },
        ordersByStatus: ordersByStatus.map((item: any) => ({
          status: item._id,
          count: item.count,
        })),
        revenueByDay: revenueByDay.map((item: any) => ({
          date: item._id,
          revenue: item.revenue,
        })),
        ordersByDay: ordersByDay.map((item: any) => ({
          date: item._id,
          count: item.count,
        })),
        topProducts: topProducts.map((item: any) => ({
          productId: String(item.productId),
          productName: item.productName,
          totalSold: item.totalSold,
          revenue: item.revenue,
        })),
        categoryStats: categoryStats.map((item: any) => ({
          category: item._id,
          count: item.count,
          totalStock: item.totalStock,
        })),
      },
    })
  } catch (error) {
    console.error('Statistics fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Помилка при отриманні статистики',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

