import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface WishlistItem {
  productId: string
  name: string
  price: number
  image: string
}

interface WishlistStore {
  items: WishlistItem[]
  addItem: (item: WishlistItem) => void
  removeItem: (productId: string) => void
  isInWishlist: (productId: string) => boolean
  syncWithServer: (items: WishlistItem[]) => void
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        try {
          if (!item || !item.productId) {
            console.error('[WishlistStore] Invalid item:', item)
            return
          }

          const items = Array.isArray(get().items) ? [...get().items] : []
          const productId = String(item.productId)
          
          // Перевірка чи вже є в wishlist
          if (!items.some((i) => String(i.productId) === productId)) {
            items.push({
              productId,
              name: item.name || 'Товар',
              price: typeof item.price === 'number' ? item.price : 0,
              image: item.image || '/placeholder-product.jpg',
            })
            set({ items })
          }
        } catch (error) {
          console.error('[WishlistStore] Error adding item:', error)
        }
      },

      removeItem: (productId) => {
        try {
          if (!productId) return

          const items = Array.isArray(get().items) ? get().items : []
          const filteredItems = items.filter((item) => {
            return item && String(item.productId) !== String(productId)
          })
          set({ items: filteredItems })
        } catch (error) {
          console.error('[WishlistStore] Error removing item:', error)
        }
      },

      isInWishlist: (productId) => {
        try {
          if (!productId) return false
          const items = Array.isArray(get().items) ? get().items : []
          return items.some((item) => item && String(item.productId) === String(productId))
        } catch (error) {
          console.error('[WishlistStore] Error checking wishlist:', error)
          return false
        }
      },

      syncWithServer: (serverItems) => {
        try {
          if (!Array.isArray(serverItems)) return
          
          set({ items: serverItems })
        } catch (error) {
          console.error('[WishlistStore] Error syncing with server:', error)
        }
      },
    }),
    {
      name: 'mil-spec-wishlist',
      skipHydration: true,
      partialize: (state) => ({
        items: Array.isArray(state.items) ? state.items : [],
      }),
    }
  )
)
