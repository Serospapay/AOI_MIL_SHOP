import mongoose, { Schema, Document, Model } from 'mongoose'
import { PRODUCT_CATEGORIES } from '@/lib/constants/categories'
import { CAMOUFLAGE_TYPES } from '@/lib/constants/colors'
import type { ProductCategory } from '@/lib/constants/categories'
import type { CamouflageType } from '@/lib/constants/colors'

export interface IProductVariant {
  size?: string
  color?: string
  camouflage?: CamouflageType
  stock: number
  price?: number
}

export interface IProduct extends Document {
  name: string
  description: string
  price: number
  category: ProductCategory
  images: string[]
  variants: IProductVariant[]
  stock: number
  camouflage?: CamouflageType
  specifications?: Record<string, string>
  averageRating: number
  reviewCount: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const ProductVariantSchema = new Schema<IProductVariant>({
  size: { type: String },
  color: { type: String },
  camouflage: {
    type: String,
    enum: Object.values(CAMOUFLAGE_TYPES),
  },
  stock: { type: Number, required: true, min: 0 },
  price: { type: Number, min: 0 },
})

const ProductSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      enum: Object.values(PRODUCT_CATEGORIES),
      required: true,
    },
    images: {
      type: [String],
      default: [],
    },
    variants: {
      type: [ProductVariantSchema],
      default: [],
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    camouflage: {
      type: String,
      enum: Object.values(CAMOUFLAGE_TYPES),
    },
    specifications: {
      type: Map,
      of: String,
      default: {},
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
)

// Індекси для оптимізації пошуку та фільтрації
ProductSchema.index({ name: 'text', description: 'text' }) // Text search
ProductSchema.index({ category: 1, price: 1 })
ProductSchema.index({ category: 1, camouflage: 1 })
ProductSchema.index({ isActive: 1, stock: 1 })
ProductSchema.index({ averageRating: -1 })
ProductSchema.index({ createdAt: -1 })

// Метод для розрахунку загального stock з варіантів
ProductSchema.methods.calculateTotalStock = function () {
  if (this.variants && this.variants.length > 0) {
    return this.variants.reduce((total: number, variant: IProductVariant) => {
      return total + (variant.stock || 0)
    }, 0)
  }
  return this.stock
}

const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema)

export default Product

