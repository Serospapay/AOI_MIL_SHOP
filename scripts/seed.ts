import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import User from '../src/lib/db/models/User'
import Product from '../src/lib/db/models/Product'
import Order from '../src/lib/db/models/Order'
import PromoCode from '../src/lib/db/models/PromoCode'
import Review from '../src/lib/db/models/Review'
import { PRODUCT_CATEGORIES } from '../src/lib/constants/categories'
import { CAMOUFLAGE_TYPES } from '../src/lib/constants/colors'

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mil-spec-shop'

async function seed() {
  try {
    console.log('🔌 Підключення до MongoDB...')
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Підключено до MongoDB')

    // Очищення бази даних
    console.log('🧹 Очищення бази даних...')
    await User.deleteMany({})
    await Product.deleteMany({})
    await Order.deleteMany({})
    await PromoCode.deleteMany({})
    await Review.deleteMany({})
    console.log('✅ База даних очищена')

    // Створення користувачів
    console.log('👥 Створення користувачів...')
    const hashedPassword = await bcrypt.hash('Admin123', 12)

    const admin = await User.create({
      email: 'admin@milspec.com',
      password: hashedPassword,
      name: 'Адміністратор',
      role: 'admin',
    })

    const moderator = await User.create({
      email: 'moderator@milspec.com',
      password: hashedPassword,
      name: 'Модератор',
      role: 'moderator',
    })

    const user = await User.create({
      email: 'user@milspec.com',
      password: hashedPassword,
      name: 'Користувач',
      role: 'user',
    })

    console.log('✅ Користувачі створені')
    console.log(`   - Адмін: admin@milspec.com / Admin123`)
    console.log(`   - Модератор: moderator@milspec.com / Admin123`)
    console.log(`   - Користувач: user@milspec.com / Admin123`)

    // Створення товарів
    console.log('📦 Створення товарів...')
    const products = [
      {
        name: 'Тактична куртка Multicam',
        description: 'Професійна тактична куртка з камуфляжем Multicam. Виготовлена з високоякісних матеріалів, водонепроникна та дихаюча. Ідеальна для польових умов.',
        price: 3500,
        category: PRODUCT_CATEGORIES.CLOTHING,
        images: [
          'https://via.placeholder.com/800x800?text=Tactical+Jacket+Multicam',
          'https://via.placeholder.com/800x800?text=Jacket+Detail+1',
          'https://via.placeholder.com/800x800?text=Jacket+Detail+2',
        ],
        variants: [
          { size: 'S', stock: 5 },
          { size: 'M', stock: 10 },
          { size: 'L', stock: 8 },
          { size: 'XL', stock: 3 },
        ],
        stock: 26,
        camouflage: CAMOUFLAGE_TYPES.MULTICAM,
        specifications: {
          'Матеріал': 'Ripstop 500D',
          'Водонепроникність': '10000mm',
          'Вага': '850г',
          'Країна виробництва': 'Україна',
        },
        isActive: true,
      },
      {
        name: 'Тактичні штани Woodland',
        description: 'Міцні тактичні штани з камуфляжем Woodland. Зручні для активних дій, мають багато кишень для зберігання спорядження.',
        price: 2200,
        category: PRODUCT_CATEGORIES.CLOTHING,
        images: [
          'https://via.placeholder.com/800x800?text=Tactical+Pants+Woodland',
        ],
        variants: [
          { size: 'M', stock: 7 },
          { size: 'L', stock: 12 },
          { size: 'XL', stock: 5 },
        ],
        stock: 24,
        camouflage: CAMOUFLAGE_TYPES.WOODLAND,
        specifications: {
          'Матеріал': 'Cotton Ripstop',
          'Кишені': '8',
          'Вага': '650г',
        },
        isActive: true,
      },
      {
        name: 'Тактичний рюкзак 30L',
        description: 'Великий тактичний рюкзак об\'ємом 30 літрів. Ідеальний для польових виходів та тактичних операцій. Міцний та зручний.',
        price: 1800,
        category: PRODUCT_CATEGORIES.ACCESSORIES,
        images: [
          'https://via.placeholder.com/800x800?text=Tactical+Backpack+30L',
        ],
        variants: [
          { color: 'Чорний', stock: 15 },
          { color: 'Олива', stock: 10 },
        ],
        stock: 25,
        camouflage: CAMOUFLAGE_TYPES.SOLID,
        specifications: {
          'Об\'єм': '30 літрів',
          'Матеріал': 'Cordura 1000D',
          'Вага': '1200г',
          'Кишені': '5',
        },
        isActive: true,
      },
      {
        name: 'Тактичний жилет Coyote Brown',
        description: 'Професійний тактичний жилет кольору Coyote Brown. Призначений для розміщення спорядження та обладнання.',
        price: 2800,
        category: PRODUCT_CATEGORIES.ACCESSORIES,
        images: [
          'https://via.placeholder.com/800x800?text=Tactical+Vest+Coyote',
        ],
        variants: [
          { size: 'M', stock: 4 },
          { size: 'L', stock: 6 },
          { size: 'XL', stock: 3 },
        ],
        stock: 13,
        camouflage: CAMOUFLAGE_TYPES.SOLID,
        specifications: {
          'Матеріал': 'Cordura 500D',
          'Кишені': '12',
          'Вага': '950г',
        },
        isActive: true,
      },
      {
        name: 'Тактичні чоботи Desert',
        description: 'Міцні тактичні чоботи для пустельних умов. Водонепроникні, зручні та надійні.',
        price: 3200,
        category: PRODUCT_CATEGORIES.ACCESSORIES,
        images: [
          'https://via.placeholder.com/800x800?text=Tactical+Boots+Desert',
        ],
        variants: [
          { size: '40', stock: 2 },
          { size: '41', stock: 5 },
          { size: '42', stock: 8 },
          { size: '43', stock: 6 },
          { size: '44', stock: 4 },
        ],
        stock: 25,
        camouflage: CAMOUFLAGE_TYPES.DESERT,
        specifications: {
          'Матеріал': 'Шкіра + Cordura',
          'Підкладка': 'Gore-Tex',
          'Підошва': 'Vibram',
        },
        isActive: true,
      },
      {
        name: 'Тактичний шолом',
        description: 'Легкий тактичний шолом з системою кріплення для навісного обладнання.',
        price: 4500,
        category: PRODUCT_CATEGORIES.ARMOR,
        images: [
          'https://via.placeholder.com/800x800?text=Tactical+Helmet',
        ],
        stock: 8,
        camouflage: CAMOUFLAGE_TYPES.URBAN,
        specifications: {
          'Матеріал': 'Aramid',
          'Вага': '1200г',
          'Розмір': 'Універсальний',
        },
        isActive: true,
      },
      {
        name: 'Тактичні рукавиці',
        description: 'Міцні тактичні рукавиці з пальцями. Захищають руки та забезпечують чудову чутливість.',
        price: 450,
        category: PRODUCT_CATEGORIES.ACCESSORIES,
        images: [
          'https://via.placeholder.com/800x800?text=Tactical+Gloves',
        ],
        variants: [
          { size: 'S', stock: 20 },
          { size: 'M', stock: 25 },
          { size: 'L', stock: 18 },
        ],
        stock: 63,
        camouflage: CAMOUFLAGE_TYPES.SOLID,
        specifications: {
          'Матеріал': 'Leather + Kevlar',
          'Захист': 'Від порізів',
        },
        isActive: true,
      },
      {
        name: 'Тактичний ремінь',
        description: 'Міцний тактичний ремінь з металевою пряжкою. Витримує великі навантаження.',
        price: 650,
        category: PRODUCT_CATEGORIES.ACCESSORIES,
        images: [
          'https://via.placeholder.com/800x800?text=Tactical+Belt',
        ],
        stock: 30,
        camouflage: CAMOUFLAGE_TYPES.SOLID,
        specifications: {
          'Матеріал': 'Nylon 1.75"',
          'Довжина': 'Регульована',
        },
        isActive: true,
      },
    ]

    const createdProducts = await Product.insertMany(products)
    console.log(`✅ Створено ${createdProducts.length} товарів`)

    // Створення промокодів
    console.log('🎟️ Створення промокодів...')
    const promoCodes = [
      {
        code: 'WELCOME10',
        discountType: 'percentage',
        value: 10,
        minPurchaseAmount: 1000,
        expiryDate: new Date('2025-12-31'),
        usageLimit: 100,
        isActive: true,
      },
      {
        code: 'TACTICAL50',
        discountType: 'fixed',
        value: 50,
        minPurchaseAmount: 500,
        maxDiscountAmount: 50,
        expiryDate: new Date('2025-06-30'),
        usageLimit: 50,
        isActive: true,
      },
      {
        code: 'MILSPEC20',
        discountType: 'percentage',
        value: 20,
        minPurchaseAmount: 2000,
        maxDiscountAmount: 500,
        expiryDate: new Date('2025-03-31'),
        usageLimit: 25,
        isActive: true,
      },
    ]

    await PromoCode.insertMany(promoCodes)
    console.log(`✅ Створено ${promoCodes.length} промокодів`)

    // Створення тестових замовлень
    console.log('📋 Створення тестових замовлень...')
    const orders = [
      {
        orderNumber: 'MS-20250101-000001',
        userId: user._id,
        items: [
          {
            productId: createdProducts[0]._id,
            name: createdProducts[0].name,
            price: createdProducts[0].price,
            quantity: 1,
            image: createdProducts[0].images[0],
            variant: { size: 'M' },
          },
        ],
        subtotal: 3500,
        discount: 350,
        promoCode: 'WELCOME10',
        delivery: {
          city: 'Київ',
          cityRef: '8d5a980d-391c-11dd-90d9-001a92567626',
          warehouse: 'Відділення №1',
          warehouseRef: 'test-ref-1',
          warehouseAddress: 'вул. Хрещатик, 1',
          shippingCost: 80,
        },
        total: 3230,
        customerInfo: {
          name: 'Тестовий Користувач',
          email: 'user@milspec.com',
          phone: '+380501234567',
        },
        paymentStatus: 'paid',
        orderStatus: 'delivered',
        trackingNumber: 'TEST123456789',
      },
      {
        orderNumber: 'MS-20250101-000002',
        userId: user._id,
        items: [
          {
            productId: createdProducts[1]._id,
            name: createdProducts[1].name,
            price: createdProducts[1].price,
            quantity: 2,
            image: createdProducts[1].images[0],
            variant: { size: 'L' },
          },
        ],
        subtotal: 4400,
        delivery: {
          city: 'Львів',
          cityRef: 'test-ref-lviv',
          warehouse: 'Відділення №5',
          warehouseRef: 'test-ref-5',
          warehouseAddress: 'вул. Свободи, 10',
          shippingCost: 80,
        },
        total: 4480,
        customerInfo: {
          name: 'Тестовий Користувач',
          email: 'user@milspec.com',
          phone: '+380501234567',
        },
        paymentStatus: 'paid',
        orderStatus: 'shipped',
        trackingNumber: 'TEST987654321',
      },
    ]

    await Order.insertMany(orders)
    console.log(`✅ Створено ${orders.length} тестових замовлень`)

    // Створення тестових відгуків
    console.log('⭐ Створення тестових відгуків...')
    const reviews = [
      {
        productId: createdProducts[0]._id,
        userId: user._id,
        userName: 'Тестовий Користувач',
        userEmail: 'user@milspec.com',
        rating: 5,
        comment: 'Відмінна куртка! Якість на висоті, зручна та функціональна. Рекомендую!',
      },
      {
        productId: createdProducts[2]._id,
        userId: user._id,
        userName: 'Тестовий Користувач',
        userEmail: 'user@milspec.com',
        rating: 5,
        comment: 'Чудовий рюкзак! Дуже міцний та зручний. Багато кишень, все поміщається.',
      },
      {
        productId: createdProducts[1]._id,
        userId: moderator._id,
        userName: 'Модератор',
        userEmail: 'moderator@milspec.com',
        rating: 4,
        comment: 'Добрі штани, зручні та міцні. Рекомендую для активного використання.',
      },
    ]

    await Review.insertMany(reviews)
    console.log(`✅ Створено ${reviews.length} тестових відгуків`)

    // Оновлення рейтингів товарів
    console.log('📊 Оновлення рейтингів товарів...')
    for (const product of createdProducts) {
      const productReviews = await Review.find({ productId: product._id })
      if (productReviews.length > 0) {
        const totalRating = productReviews.reduce((sum, r) => sum + r.rating, 0)
        const averageRating = totalRating / productReviews.length
        await Product.findByIdAndUpdate(product._id, {
          averageRating: Math.round(averageRating * 10) / 10,
          reviewCount: productReviews.length,
        })
      }
    }
    console.log('✅ Рейтинги оновлені')

    console.log('\n🎉 Seed завершено успішно!')
    console.log('\n📝 Дані для входу:')
    console.log('   Адмін: admin@milspec.com / Admin123')
    console.log('   Модератор: moderator@milspec.com / Admin123')
    console.log('   Користувач: user@milspec.com / Admin123')
    console.log('\n🎟️ Промокоди:')
    console.log('   WELCOME10 - 10% знижка (мін. 1000 грн)')
    console.log('   TACTICAL50 - 50 грн знижка (мін. 500 грн)')
    console.log('   MILSPEC20 - 20% знижка (мін. 2000 грн, макс. 500 грн)')

    process.exit(0)
  } catch (error) {
    console.error('❌ Помилка при seed:', error)
    process.exit(1)
  }
}

seed()

