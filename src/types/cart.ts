export interface CartItem {
  productId: string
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

export interface Cart {
  items: CartItem[]
  total: number
  itemCount: number
}

