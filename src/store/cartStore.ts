import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem, Cart } from '@/types/cart'

interface CartStore extends Cart {
  addItem: (item: Omit<CartItem, 'quantity'>) => void
  removeItem: (productId: string, variant?: CartItem['variant']) => void
  updateQuantity: (productId: string, quantity: number, variant?: CartItem['variant']) => void
  clearCart: () => void
  calculateTotal: () => void
  syncWithServer: (cart: Cart) => void
}

const calculateCartTotal = (items: CartItem[]): number => {
  if (!Array.isArray(items)) return 0
  return items.reduce((total, item) => {
    const price = typeof item.price === 'number' ? item.price : 0
    const quantity = typeof item.quantity === 'number' ? item.quantity : 0
    return total + price * quantity
  }, 0)
}

const calculateItemCount = (items: CartItem[]): number => {
  if (!Array.isArray(items)) return 0
  return items.reduce((count, item) => {
    const quantity = typeof item.quantity === 'number' ? item.quantity : 0
    return count + quantity
  }, 0)
}

const findCartItem = (
  items: CartItem[],
  productId: string,
  variant?: CartItem['variant']
): number => {
  if (!Array.isArray(items) || !productId) return -1
  
  return items.findIndex((item) => {
    if (!item || item.productId !== productId) return false
    
    if (!variant && !item.variant) return true
    if (!variant || !item.variant) return false
    
    return (
      item.variant?.size === variant?.size &&
      item.variant?.color === variant?.color &&
      item.variant?.camouflage === variant?.camouflage
    )
  })
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      total: 0,
      itemCount: 0,

      addItem: (item) => {
        try {
          if (!item || !item.productId) {
            console.error('[CartStore] Invalid item:', item)
            return
          }

          const items = Array.isArray(get().items) ? [...get().items] : []
          const existingIndex = findCartItem(items, item.productId, item.variant)

          if (existingIndex >= 0) {
            items[existingIndex].quantity = (items[existingIndex].quantity || 0) + 1
          } else {
            items.push({ 
              ...item, 
              quantity: 1,
              price: typeof item.price === 'number' ? item.price : 0,
            })
          }

          const total = calculateCartTotal(items)
          const itemCount = calculateItemCount(items)

          set({ items, total, itemCount })
        } catch (error) {
          console.error('[CartStore] Error adding item:', error)
        }
      },

      removeItem: (productId, variant) => {
        try {
          if (!productId) return

          const items = Array.isArray(get().items) ? get().items : []
          const filteredItems = items.filter((item) => {
            if (!item || item.productId !== productId) return true
            
            if (!variant && !item.variant) return false
            if (!variant || !item.variant) return true
            
            return !(
              item.variant?.size === variant?.size &&
              item.variant?.color === variant?.color &&
              item.variant?.camouflage === variant?.camouflage
            )
          })

          const total = calculateCartTotal(filteredItems)
          const itemCount = calculateItemCount(filteredItems)

          set({ items: filteredItems, total, itemCount })
        } catch (error) {
          console.error('[CartStore] Error removing item:', error)
        }
      },

      updateQuantity: (productId, quantity, variant) => {
        try {
          if (!productId || quantity <= 0) {
            get().removeItem(productId, variant)
            return
          }

          const items = Array.isArray(get().items) ? [...get().items] : []
          const index = findCartItem(items, productId, variant)

          if (index >= 0) {
            items[index].quantity = quantity
            const total = calculateCartTotal(items)
            const itemCount = calculateItemCount(items)
            set({ items, total, itemCount })
          }
        } catch (error) {
          console.error('[CartStore] Error updating quantity:', error)
        }
      },

      clearCart: () => {
        set({ items: [], total: 0, itemCount: 0 })
      },

      calculateTotal: () => {
        try {
          const items = Array.isArray(get().items) ? get().items : []
          const total = calculateCartTotal(items)
          const itemCount = calculateItemCount(items)
          set({ total, itemCount })
        } catch (error) {
          console.error('[CartStore] Error calculating total:', error)
        }
      },

      syncWithServer: (cart) => {
        try {
          if (!cart) return
          
          set({
            items: Array.isArray(cart.items) ? cart.items : [],
            total: typeof cart.total === 'number' ? cart.total : 0,
            itemCount: typeof cart.itemCount === 'number' ? cart.itemCount : 0,
          })
        } catch (error) {
          console.error('[CartStore] Error syncing with server:', error)
        }
      },
    }),
    {
      name: 'mil-spec-cart',
      skipHydration: true,
      partialize: (state) => ({
        items: Array.isArray(state.items) ? state.items : [],
        total: typeof state.total === 'number' ? state.total : 0,
        itemCount: typeof state.itemCount === 'number' ? state.itemCount : 0,
      }),
    }
  )
)
