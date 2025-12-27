import mongoose, { Schema, Document, Model } from 'mongoose'
import { UserRole } from '@/types'

export interface IUser extends Document {
  email: string
  password: string
  name?: string
  role: UserRole
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: ['admin', 'moderator', 'user'],
      default: 'user',
    },
  },
  {
    timestamps: true,
  }
)

// Індексація для оптимізації пошуку
// email вже має індекс через unique: true
UserSchema.index({ role: 1 })

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema)

export default User

