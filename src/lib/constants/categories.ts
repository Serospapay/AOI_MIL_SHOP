export const PRODUCT_CATEGORIES = {
  CLOTHING: 'clothing',
  ARMOR: 'armor',
  ACCESSORIES: 'accessories',
} as const

export type ProductCategory = typeof PRODUCT_CATEGORIES[keyof typeof PRODUCT_CATEGORIES]

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  [PRODUCT_CATEGORIES.CLOTHING]: 'Одяг',
  [PRODUCT_CATEGORIES.ARMOR]: 'Броня',
  [PRODUCT_CATEGORIES.ACCESSORIES]: 'Аксесуари',
}

