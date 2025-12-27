'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import type { Product } from '@/types/product'

const STORAGE_KEY = 'mil-spec-recently-viewed'
const MAX_ITEMS = 12

export function useRecentlyViewed() {
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([])
  const isInitialized = useRef(false)

  useEffect(() => {
    if (typeof window === 'undefined' || isInitialized.current) return

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setRecentlyViewed(parsed)
        }
      }
      isInitialized.current = true
    } catch (error) {
      console.error('Failed to load recently viewed products:', error)
      isInitialized.current = true
    }
  }, [])

  const addProduct = useCallback((product: Product) => {
    if (typeof window === 'undefined' || !product || !product._id) return

    try {
      setRecentlyViewed((prev) => {
        // Перевіряємо, чи товар вже є в списку
        const existingIndex = prev.findIndex((p) => p._id === product._id)
        
        // Якщо товар вже є і він на першому місці, не робимо нічого
        if (existingIndex === 0) {
          return prev
        }

        // Видаляємо дублікати
        const filtered = prev.filter((p) => p._id !== product._id)
        // Додаємо новий товар на початок
        const updated = [product, ...filtered].slice(0, MAX_ITEMS)
        
        // Зберігаємо в localStorage
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
        
        return updated
      })
    } catch (error) {
      console.error('Failed to save recently viewed product:', error)
    }
  }, [])

  const clearRecentlyViewed = useCallback(() => {
    if (typeof window === 'undefined') return
    
    try {
      localStorage.removeItem(STORAGE_KEY)
      setRecentlyViewed([])
    } catch (error) {
      console.error('Failed to clear recently viewed products:', error)
    }
  }, [])

  return {
    recentlyViewed,
    addProduct,
    clearRecentlyViewed,
  }
}

