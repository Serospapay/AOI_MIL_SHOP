import mongoose, { Schema, Document, Model, Types } from 'mongoose'
import { OrderStatus, PaymentStatus } from '@/types'

export interface IOrderItem {
  productId: Types.ObjectId
  name: string
  price: number
  quantity: number
  image: string
  variant?: {
    size?: string
    color?: string
    camouflage?: string
  }
}

export interface IDeliveryInfo {
  city: string
  cityRef: string
  warehouse: string
  warehouseRef: string
  warehouseAddress: string
  shippingCost: number
}

export interface IOrder extends Document {
  orderNumber: string
  userId?: Types.ObjectId
  items: IOrderItem[]
  subtotal: number
  discount?: number
  promoCode?: string
  delivery: IDeliveryInfo
  total: number
  customerInfo: {
    name: string
    email: string
    phone: string
  }
  paymentStatus: PaymentStatus
  orderStatus: OrderStatus
  trackingNumber?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}

const OrderItemSchema = new Schema<IOrderItem>({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1 },
  image: { type: String, required: true },
  variant: {
    size: String,
    color: String,
    camouflage: String,
  },
})

const DeliveryInfoSchema = new Schema<IDeliveryInfo>({
  city: { type: String, required: true },
  cityRef: { type: String, required: true },
  warehouse: { type: String, required: true },
  warehouseRef: { type: String, required: true },
  warehouseAddress: { type: String, required: true },
  shippingCost: { type: Number, required: true, min: 0 },
})

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    items: {
      type: [OrderItemSchema],
      required: true,
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    discount: {
      type: Number,
      min: 0,
    },
    promoCode: {
      type: String,
    },
    delivery: {
      type: DeliveryInfoSchema,
      required: true,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    customerInfo: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    orderStatus: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    trackingNumber: {
      type: String,
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
)

// Індекси для оптимізації
OrderSchema.index({ userId: 1, createdAt: -1 })
OrderSchema.index({ orderNumber: 1 })
OrderSchema.index({ orderStatus: 1 })
OrderSchema.index({ paymentStatus: 1 })

// Pre-save hook для генерації номера замовлення
OrderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const count = await mongoose.models.Order?.countDocuments() || 0
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    this.orderNumber = `MS-${date}-${String(count + 1).padStart(6, '0')}`
  }
  next()
})

const Order: Model<IOrder> = mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema)

export default Order

