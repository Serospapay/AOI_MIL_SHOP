'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Header from '@/components/layout/Header'
import ProductCard from '@/components/product/ProductCard'
import { useWishlistStore } from '@/store/wishlistStore'
import Button from '@/components/ui/Button'
import Link from 'next/link'
import type { Product } from '@/types/product'

export default function WishlistPage() {
  const { items, syncWithServer } = useWishlistStore()
  const { data: session } = useSession()
  const [isLoading, setIsLoading] = useState(true)
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    const loadWishlist = async () => {
      try {
        if (session?.user) {
          const response = await fetch('/api/wishlist')
          if (!response.ok) throw new Error('Failed to fetch wishlist')
          
          const data = await response.json()
          if (data.success && Array.isArray(data.data)) {
            syncWithServer(data.data)
            
            const productPromises = data.data.map((item: { productId: string }) =>
              fetch(`/api/products/${item.productId}`)
                .then((res) => {
                  if (!res.ok) throw new Error('Failed to fetch product')
                  return res.json()
                })
                .then((result) => result.data)
                .catch((error) => {
                  console.error('[WishlistPage] Error loading product:', error)
                  return null
                })
            )
            
            const loadedProducts = await Promise.all(productPromises)
            setProducts(loadedProducts.filter(Boolean))
          }
        } else {
          const safeItems = Array.isArray(items) ? items : []
          const productPromises = safeItems.map((item) =>
            fetch(`/api/products/${item.productId}`)
              .then((res) => {
                if (!res.ok) throw new Error('Failed to fetch product')
                return res.json()
              })
              .then((result) => result.data)
              .catch((error) => {
                console.error('[WishlistPage] Error loading product:', error)
                return null
              })
          )
          const loadedProducts = await Promise.all(productPromises)
          setProducts(loadedProducts.filter(Boolean))
        }
      } catch (error) {
        console.error('[WishlistPage] Error loading wishlist:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadWishlist()
  }, [session, items, syncWithServer])

  const safeProducts = Array.isArray(products) ? products : []

  return (
    <>
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container-tactical">
          <h1 className="text-3xl md:text-4xl font-black text-gray-100 mb-6 md:mb-8 tracking-tactical-wide uppercase font-display">
            Wishlist
          </h1>

          {isLoading ? (
            <div className="text-center py-12 text-gray-400">Завантаження...</div>
          ) : safeProducts.length === 0 ? (
            <div className="glass-smoked rounded-sm text-center py-12 border border-stealth-olive/30">
              <p className="text-gray-400 text-base mb-6 leading-relaxed">Ваш wishlist порожній</p>
              <Link href="/products">
                <Button className="text-sm py-2.5">Перейти до каталогу</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
              {safeProducts.map((product) => {
                if (!product || !product._id) return null
                return (
                  <ProductCard key={product._id} product={product} />
                )
              })}
            </div>
          )}
        </div>
      </main>
    </>
  )
}
