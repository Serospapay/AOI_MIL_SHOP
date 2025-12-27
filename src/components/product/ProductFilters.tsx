'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { PRODUCT_CATEGORIES, CATEGORY_LABELS } from '@/lib/constants/categories'
import { CAMOUFLAGE_TYPES, CAMOUFLAGE_LABELS } from '@/lib/constants/colors'
import { useDebounce } from '@/hooks/useDebounce'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import type { ProductCategory } from '@/lib/constants/categories'
import type { CamouflageType } from '@/lib/constants/colors'

export default function ProductFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    camouflage: searchParams.get('camouflage') || '',
    inStock: searchParams.get('inStock') === 'true',
    search: searchParams.get('search') || '',
  })

  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'newest')

  const handleFilterChange = (key: string, value: string | boolean) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const applyFilters = () => {
    const params = new URLSearchParams()
    
    if (filters.category) params.set('category', filters.category)
    if (filters.minPrice) params.set('minPrice', filters.minPrice)
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice)
    if (filters.camouflage) params.set('camouflage', filters.camouflage)
    if (filters.inStock) params.set('inStock', 'true')
    if (filters.search) params.set('search', filters.search)
    if (sortBy) params.set('sortBy', sortBy)

    router.push(`/products?${params.toString()}`)
  }

  const clearFilters = () => {
    setFilters({
      category: '',
      minPrice: '',
      maxPrice: '',
      camouflage: '',
      inStock: false,
      search: '',
    })
    setSortBy('newest')
    router.push('/products')
  }

  return (
    <div className="bg-stealth-black rounded-sm p-4 sm:p-5 border border-stealth-olive/30 sticky top-24 overflow-hidden min-w-0 max-w-full">
      <h2 className="text-lg font-black text-gray-100 mb-4 uppercase tracking-wider font-display break-words">Фільтри</h2>

      <div className="space-y-4 min-w-0 max-w-full overflow-hidden">
        {/* Пошук */}
        <Input
          label="Пошук"
          type="text"
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          placeholder="Назва товару..."
        />

        {/* Категорія */}
        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">
            Категорія
          </label>
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="w-full px-5 py-4 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30 text-gray-100 focus:outline-none focus:border-stealth-olive focus:ring-0 transition-all duration-300 hover:border-stealth-olive/50 min-w-0 max-w-full overflow-hidden"
          >
            <option value="">Всі категорії</option>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Ціна */}
        <div className="grid grid-cols-2 gap-2">
          <Input
            label="Мін. ціна"
            type="number"
            value={filters.minPrice}
            onChange={(e) => handleFilterChange('minPrice', e.target.value)}
            placeholder="0"
            min="0"
          />
          <Input
            label="Макс. ціна"
            type="number"
            value={filters.maxPrice}
            onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
            placeholder="100000"
            min="0"
          />
        </div>

        {/* Камуфляж */}
        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">
            Камуфляж
          </label>
          <select
            value={filters.camouflage}
            onChange={(e) => handleFilterChange('camouflage', e.target.value)}
            className="w-full px-5 py-4 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30 text-gray-100 focus:outline-none focus:border-stealth-olive focus:ring-0 transition-all duration-300 hover:border-stealth-olive/50 min-w-0 max-w-full overflow-hidden"
          >
            <option value="">Всі типи</option>
            {Object.entries(CAMOUFLAGE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* В наявності */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="inStock"
            checked={filters.inStock}
            onChange={(e) => handleFilterChange('inStock', e.target.checked)}
            className="w-4 h-4 border border-stealth-olive/30 rounded-sm bg-stealth-gunmetal text-stealth-olive focus:ring-0 focus:border-stealth-olive transition-all duration-300"
          />
          <label htmlFor="inStock" className="text-xs font-semibold text-gray-300 uppercase tracking-wider break-words min-w-0">
            Тільки в наявності
          </label>
        </div>

        {/* Сортування */}
        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">
            Сортування
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-5 py-4 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30 text-gray-100 focus:outline-none focus:border-stealth-olive focus:ring-0 transition-all duration-300 hover:border-stealth-olive/50 min-w-0 max-w-full overflow-hidden"
          >
            <option value="newest">Новіші спочатку</option>
            <option value="price-asc">Ціна: від низької до високої</option>
            <option value="price-desc">Ціна: від високої до низької</option>
            <option value="rating">За рейтингом</option>
          </select>
        </div>

        {/* Кнопки */}
        <div className="flex gap-2 pt-2">
          <Button onClick={applyFilters} className="flex-1 text-xs py-2.5">
            Застосувати
          </Button>
          <Button variant="secondary" onClick={clearFilters} className="flex-1 text-xs py-2.5">
            Скинути
          </Button>
        </div>
      </div>
    </div>
  )
}
