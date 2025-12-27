import mongoose, { Schema, Document, Model, Types } from 'mongoose'
import Product from './Product'

export interface IReview extends Document {
  productId: Types.ObjectId
  userId: Types.ObjectId
  userName: string
  userEmail: string
  rating: number
  comment: string
  createdAt: Date
  updatedAt: Date
}

const ReviewSchema = new Schema<IReview>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    userName: {
      type: String,
      required: true,
    },
    userEmail: {
      type: String,
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
)

// Індекси для оптимізації
ReviewSchema.index({ productId: 1, userId: 1 }, { unique: true }) // Один відгук на товар від користувача
ReviewSchema.index({ productId: 1, createdAt: -1 })
ReviewSchema.index({ rating: 1 })

// Метод для оновлення рейтингу товару
ReviewSchema.statics.updateProductRating = async function (productId: Types.ObjectId) {
  const reviews = await this.find({ productId })
  
  if (reviews.length === 0) {
    await Product.findByIdAndUpdate(productId, {
      averageRating: 0,
      reviewCount: 0,
    })
    return
  }

  const totalRating = reviews.reduce((sum: number, review: IReview) => sum + review.rating, 0)
  const averageRating = totalRating / reviews.length
  const reviewCount = reviews.length

  await Product.findByIdAndUpdate(productId, {
    averageRating: Math.round(averageRating * 10) / 10, // Округлення до 1 знака після коми
    reviewCount,
  })
}

// Pre-save hook для оновлення рейтингу товару
ReviewSchema.post('save', async function () {
  const Review = this.constructor as Model<IReview> & {
    updateProductRating: (productId: Types.ObjectId) => Promise<void>
  }
  await Review.updateProductRating(this.productId)
})

// Post-remove hook для оновлення рейтингу товару
ReviewSchema.post('findOneAndDelete', async function (doc) {
  if (doc) {
    const Review = doc.constructor as Model<IReview> & {
      updateProductRating: (productId: Types.ObjectId) => Promise<void>
    }
    await Review.updateProductRating(doc.productId)
  }
})

const Review: Model<IReview> & {
  updateProductRating: (productId: Types.ObjectId) => Promise<void>
} = (mongoose.models.Review || mongoose.model<IReview>('Review', ReviewSchema)) as any

export default Review

