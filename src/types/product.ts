import { ProductCategory } from '@/lib/constants/categories'
import { CamouflageType as CamoType } from '@/lib/constants/colors'

export interface ProductVariant {
  size?: string
  color?: string
  camouflage?: CamoType
  stock: number
  price?: number // Якщо варіант має свою ціну
}

export interface Product {
  _id: string
  name: string
  description: string
  price: number
  category: ProductCategory
  images: string[]
  variants: ProductVariant[]
  stock: number // Загальна кількість на складі
  camouflage?: CamoType
  specifications?: Record<string, string>
  averageRating?: number
  reviewCount?: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface ProductFilters {
  category?: ProductCategory
  minPrice?: number
  maxPrice?: number
  camouflage?: CamoType
  inStock?: boolean
  search?: string
}

export interface ProductQueryParams extends ProductFilters {
  page?: number
  limit?: number
  sortBy?: 'price-asc' | 'price-desc' | 'newest' | 'rating'
}

