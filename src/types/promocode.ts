export type DiscountType = 'percentage' | 'fixed'

export interface PromoCode {
  _id: string
  code: string
  discountType: DiscountType
  value: number
  minPurchaseAmount?: number
  maxDiscountAmount?: number
  expiryDate?: string
  usageLimit?: number
  usedCount: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface DiscountResult {
  valid: boolean
  message?: string
  discount?: number
  finalAmount?: number
  promoCode?: PromoCode
}

