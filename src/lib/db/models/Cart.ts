import mongoose, { Schema, Document, Model, Types } from 'mongoose'
import type { CartItem } from '@/types/cart'

export interface ICartItem {
  productId: Types.ObjectId
  name: string
  price: number
  image: string
  quantity: number
  variant?: {
    size?: string
    color?: string
    camouflage?: string
  }
}

export interface ICart extends Document {
  userId: Types.ObjectId
  items: ICartItem[]
  total: number
  itemCount: number
  updatedAt: Date
}

const CartItemSchema = new Schema<ICartItem>({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  image: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  variant: {
    size: String,
    color: String,
    camouflage: String,
  },
})

const CartSchema = new Schema<ICart>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: {
      type: [CartItemSchema],
      default: [],
    },
    total: {
      type: Number,
      default: 0,
      min: 0,
    },
    itemCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
  }
)

// Метод для розрахунку загальної суми
CartSchema.methods.calculateTotal = function () {
  this.total = this.items.reduce((sum: number, item: ICartItem) => {
    return sum + item.price * item.quantity
  }, 0)
  this.itemCount = this.items.reduce((count: number, item: ICartItem) => {
    return count + item.quantity
  }, 0)
}

// Pre-save hook для автоматичного розрахунку
CartSchema.pre('save', function () {
  this.total = this.items.reduce((sum: number, item: ICartItem) => {
    return sum + item.price * item.quantity
  }, 0)
  this.itemCount = this.items.reduce((count: number, item: ICartItem) => {
    return count + item.quantity
  }, 0)
})

const Cart: Model<ICart> = mongoose.models.Cart || mongoose.model<ICart>('Cart', CartSchema)

export default Cart

