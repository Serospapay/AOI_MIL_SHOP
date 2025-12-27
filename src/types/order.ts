import { OrderStatus, PaymentStatus } from './index'

export interface OrderItem {
  productId: string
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

export interface DeliveryInfo {
  city: string
  cityRef: string
  warehouse: string
  warehouseRef: string
  warehouseAddress: string
  shippingCost: number
}

export interface CustomerInfo {
  name: string
  email: string
  phone: string
}

export interface Order {
  _id: string
  orderNumber: string
  userId?: string
  items: OrderItem[]
  subtotal: number
  discount?: number
  promoCode?: string
  delivery: DeliveryInfo
  total: number
  customerInfo: CustomerInfo
  paymentStatus: PaymentStatus
  orderStatus: OrderStatus
  trackingNumber?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

