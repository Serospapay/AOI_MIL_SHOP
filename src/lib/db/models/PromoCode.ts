import mongoose, { Schema, Document, Model } from 'mongoose'

export type DiscountType = 'percentage' | 'fixed'

export interface IPromoCode extends Document {
  code: string
  discountType: DiscountType
  value: number // Відсоток або фіксована сума
  minPurchaseAmount?: number // Мінімальна сума покупки
  maxDiscountAmount?: number // Максимальна сума знижки (для percentage)
  expiryDate?: Date
  usageLimit?: number // Загальна кількість використань
  usedCount: number // Поточна кількість використань
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const PromoCodeSchema = new Schema<IPromoCode>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: true,
    },
    value: {
      type: Number,
      required: true,
      min: 0,
    },
    minPurchaseAmount: {
      type: Number,
      min: 0,
    },
    maxDiscountAmount: {
      type: Number,
      min: 0,
    },
    expiryDate: {
      type: Date,
    },
    usageLimit: {
      type: Number,
      min: 0,
    },
    usedCount: {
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

// Метод для перевірки валідності промокоду
PromoCodeSchema.methods.isValid = function (purchaseAmount: number): {
  valid: boolean
  message?: string
} {
  if (!this.isActive) {
    return { valid: false, message: 'Промокод неактивний' }
  }

  if (this.expiryDate && new Date() > this.expiryDate) {
    return { valid: false, message: 'Промокод застарів' }
  }

  if (this.usageLimit && this.usedCount >= this.usageLimit) {
    return { valid: false, message: 'Промокод вичерпано' }
  }

  if (this.minPurchaseAmount && purchaseAmount < this.minPurchaseAmount) {
    return {
      valid: false,
      message: `Мінімальна сума покупки: ${this.minPurchaseAmount} грн`,
    }
  }

  return { valid: true }
}

// Метод для розрахунку знижки
PromoCodeSchema.methods.calculateDiscount = function (purchaseAmount: number): number {
  let discount = 0

  if (this.discountType === 'percentage') {
    discount = (purchaseAmount * this.value) / 100
    if (this.maxDiscountAmount) {
      discount = Math.min(discount, this.maxDiscountAmount)
    }
  } else {
    discount = Math.min(this.value, purchaseAmount)
  }

  return Math.round(discount * 100) / 100 // Округлення до 2 знаків
}

// Метод для збільшення лічильника використань
PromoCodeSchema.methods.incrementUsage = async function () {
  this.usedCount += 1
  await this.save()
}

const PromoCode: Model<IPromoCode> =
  mongoose.models.PromoCode || mongoose.model<IPromoCode>('PromoCode', PromoCodeSchema)

export default PromoCode

