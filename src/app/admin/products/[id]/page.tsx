'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { usePermissions } from '@/hooks/usePermissions'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { PRODUCT_CATEGORIES, CATEGORY_LABELS } from '@/lib/constants/categories'
import { CAMOUFLAGE_TYPES, CAMOUFLAGE_LABELS } from '@/lib/constants/colors'
import type { Product } from '@/types/product'
import type { ProductVariant } from '@/types/product'

export default function AdminProductEditPage() {
  const router = useRouter()
  const params = useParams()
  const { data: session } = useSession()
  const { hasPermission } = usePermissions()
  const productId = params.id as string

  const [product, setProduct] = useState<Product | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    category: '',
    images: [] as string[],
    variants: [] as ProductVariant[],
    stock: 0,
    camouflage: '',
    specifications: {} as Record<string, string>,
    isActive: true,
  })

  const [newImageUrl, setNewImageUrl] = useState('')
  const [newSpecKey, setNewSpecKey] = useState('')
  const [newSpecValue, setNewSpecValue] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadProduct = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/products/${productId}`)
      const data = await response.json()

      if (data.success && data.data) {
        const productData = data.data
        setProduct(productData)
        setFormData({
          name: productData.name || '',
          description: productData.description || '',
          price: productData.price || 0,
          category: productData.category || '',
          images: productData.images || [],
          variants: productData.variants || [],
          stock: productData.stock || 0,
          camouflage: productData.camouflage || '',
          specifications: productData.specifications || {},
          isActive: productData.isActive !== undefined ? productData.isActive : true,
        })
      } else {
        alert('Товар не знайдено')
        router.push('/admin/products')
      }
    } catch (error) {
      console.error('Failed to load product:', error)
      alert('Помилка при завантаженні товару')
      router.push('/admin/products')
    } finally {
      setIsLoading(false)
    }
  }, [productId, router])

  useEffect(() => {
    if (productId) {
      loadProduct()
    }
  }, [productId, loadProduct])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    if (!hasPermission('products', 'update')) {
      alert('У вас немає прав на редагування товарів')
      return
    }

    setIsSaving(true)

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        alert('Товар успішно оновлено')
        router.push('/admin/products')
      } else {
        if (data.errors) {
          setErrors(data.errors)
        } else {
          alert(data.message || 'Помилка при оновленні товару')
        }
      }
    } catch (error) {
      console.error('Failed to update product:', error)
      alert('Помилка при оновленні товару')
    } finally {
      setIsSaving(false)
    }
  }

  const addImage = () => {
    if (newImageUrl.trim() && formData.images.length < 10) {
      setFormData({
        ...formData,
        images: [...formData.images, newImageUrl.trim()],
      })
      setNewImageUrl('')
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Перевірка типу файлу
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      alert('Невірний тип файлу. Дозволені: JPEG, PNG, WebP')
      return
    }

    // Перевірка розміру файлу (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Файл занадто великий. Максимум 5MB')
      return
    }

    if (formData.images.length >= 10) {
      alert('Максимум 10 зображень')
      return
    }

    setUploadingImage(true)

    try {
      const formDataToSend = new FormData()
      formDataToSend.append('file', file)

      const response = await fetch('/api/upload/image', {
        method: 'POST',
        body: formDataToSend,
      })

      const data = await response.json()

      if (data.success && data.data?.url) {
        setFormData({
          ...formData,
          images: [...formData.images, data.data.url],
        })
        // Очищаємо input для можливості завантажити той самий файл знову
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      } else {
        alert(data.message || 'Помилка при завантаженні зображення')
      }
    } catch (error) {
      console.error('Failed to upload image:', error)
      alert('Помилка при завантаженні зображення')
    } finally {
      setUploadingImage(false)
    }
  }

  const removeImage = (index: number) => {
    setFormData({
      ...formData,
      images: formData.images.filter((_, i) => i !== index),
    })
  }

  const addVariant = () => {
    setFormData({
      ...formData,
      variants: [
        ...formData.variants,
        {
          stock: 0,
        },
      ],
    })
  }

  const updateVariant = (index: number, field: keyof ProductVariant, value: any) => {
    const updatedVariants = [...formData.variants]
    updatedVariants[index] = {
      ...updatedVariants[index],
      [field]: value,
    }
    setFormData({
      ...formData,
      variants: updatedVariants,
    })
  }

  const removeVariant = (index: number) => {
    setFormData({
      ...formData,
      variants: formData.variants.filter((_, i) => i !== index),
    })
  }

  const addSpecification = () => {
    if (newSpecKey.trim() && newSpecValue.trim()) {
      setFormData({
        ...formData,
        specifications: {
          ...formData.specifications,
          [newSpecKey.trim()]: newSpecValue.trim(),
        },
      })
      setNewSpecKey('')
      setNewSpecValue('')
    }
  }

  const removeSpecification = (key: string) => {
    const updatedSpecs = { ...formData.specifications }
    delete updatedSpecs[key]
    setFormData({
      ...formData,
      specifications: updatedSpecs,
    })
  }

  if (isLoading) {
    return (
      <div className="min-w-0 max-w-full overflow-hidden">
        <div className="text-center py-12 text-gray-400">Завантаження товару...</div>
      </div>
    )
  }

  if (!product) {
    return null
  }

  return (
    <div className="min-w-0 max-w-full overflow-hidden">
      <div className="mb-6 md:mb-8">
        <Link href="/admin/products">
          <Button variant="secondary" className="text-xs py-2.5 px-5 mb-4">
            ← Назад до товарів
          </Button>
        </Link>
        <h1 className="text-3xl md:text-4xl font-black text-gray-100 tracking-tactical-wide uppercase font-display">
          Редагування товару
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30 space-y-4">
          <h2 className="text-xl font-black text-gray-100 mb-4 uppercase tracking-wider font-display">
            Основна інформація
          </h2>

          <Input
            label="Назва товару"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={errors.name}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
              Опис
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2.5 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30 text-gray-100 placeholder-gray-500 font-sans text-sm focus:outline-none focus:border-stealth-olive focus:ring-0 transition-all duration-300 hover:border-stealth-olive/50 min-h-[120px]"
              required
            />
            {errors.description && (
              <p className="text-red-400 text-xs mt-1">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Ціна (грн)"
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
              error={errors.price}
              required
              min="0"
              step="0.01"
            />

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                Категорія
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2.5 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30 text-gray-100 focus:outline-none focus:border-stealth-olive focus:ring-0 transition-all duration-300 hover:border-stealth-olive/50"
                required
              >
                <option value="">Оберіть категорію</option>
                {Object.values(PRODUCT_CATEGORIES).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-red-400 text-xs mt-1">{errors.category}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Склад (кількість)"
              type="number"
              value={formData.stock}
              onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
              error={errors.stock}
              required
              min="0"
            />

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                Камуфляж
              </label>
              <select
                value={formData.camouflage}
                onChange={(e) => setFormData({ ...formData, camouflage: e.target.value })}
                className="w-full px-4 py-2.5 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30 text-gray-100 focus:outline-none focus:border-stealth-olive focus:ring-0 transition-all duration-300 hover:border-stealth-olive/50"
              >
                <option value="">Без камуфляжу</option>
                {Object.values(CAMOUFLAGE_TYPES).map((cam) => (
                  <option key={cam} value={cam}>
                    {CAMOUFLAGE_LABELS[cam]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 border border-stealth-olive/30 rounded-sm bg-stealth-gunmetal text-stealth-olive focus:ring-0 focus:border-stealth-olive transition-all duration-300"
            />
            <label htmlFor="isActive" className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
              Товар активний
            </label>
          </div>
        </div>

        {/* Зображення */}
        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
          <h2 className="text-xl font-black text-gray-100 mb-4 uppercase tracking-wider font-display">
            Зображення
          </h2>
          <div className="space-y-3">
            {formData.images.map((image, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-16 h-16 rounded-sm border border-stealth-olive/30 flex-shrink-0 bg-stealth-black overflow-hidden flex items-center justify-center">
                  <img 
                    src={image} 
                    alt={`Preview ${index + 1}`} 
                    className="w-full h-full object-cover" 
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                      const parent = target.parentElement
                      if (parent && !parent.querySelector('.error-placeholder')) {
                        const placeholder = document.createElement('div')
                        placeholder.className = 'error-placeholder text-gray-600 text-[10px] text-center p-1'
                        placeholder.textContent = 'Помилка'
                        parent.appendChild(placeholder)
                      }
                    }}
                  />
                </div>
                <input
                  type="text"
                  value={image}
                  onChange={(e) => {
                    const updatedImages = [...formData.images]
                    updatedImages[index] = e.target.value
                    setFormData({ ...formData, images: updatedImages })
                  }}
                  className="flex-1 px-4 py-2 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30 text-gray-100 text-sm min-w-0"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => removeImage(index)}
                  className="text-xs py-2 px-3 flex-shrink-0"
                >
                  Видалити
                </Button>
              </div>
            ))}
            {formData.images.length < 10 && (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="URL зображення"
                    className="flex-1"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addImage()
                      }
                    }}
                  />
                  <Button type="button" onClick={addImage} className="text-xs py-2.5 px-5">
                    Додати URL
                  </Button>
                </div>
                <div className="relative">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                    disabled={uploadingImage}
                  />
                  <label
                    htmlFor="file-upload"
                    className="inline-flex items-center justify-center px-4 py-2.5 bg-stealth-gunmetal border border-stealth-olive/30 rounded-sm text-gray-100 text-xs font-bold uppercase tracking-wider cursor-pointer hover:bg-stealth-gunmetal-light hover:border-stealth-olive/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploadingImage ? 'Завантаження...' : 'Завантажити файл'}
                  </label>
                  <span className="ml-3 text-xs text-gray-400">
                    JPEG, PNG, WebP (макс. 5MB)
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Варіанти */}
        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black text-gray-100 uppercase tracking-wider font-display">
              Варіанти товару
            </h2>
            <Button type="button" onClick={addVariant} className="text-xs py-2 px-4">
              + Додати варіант
            </Button>
          </div>
          <div className="space-y-4">
            {formData.variants.map((variant, index) => (
              <div key={index} className="p-4 bg-stealth-black rounded-sm border border-stealth-olive/30 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <Input
                    label="Розмір"
                    type="text"
                    value={variant.size || ''}
                    onChange={(e) => updateVariant(index, 'size', e.target.value)}
                    placeholder="S, M, L..."
                  />
                  <Input
                    label="Колір"
                    type="text"
                    value={variant.color || ''}
                    onChange={(e) => updateVariant(index, 'color', e.target.value)}
                    placeholder="Чорний..."
                  />
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                      Камуфляж
                    </label>
                    <select
                      value={variant.camouflage || ''}
                      onChange={(e) => updateVariant(index, 'camouflage', e.target.value)}
                      className="w-full px-4 py-2.5 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30 text-gray-100 focus:outline-none focus:border-stealth-olive focus:ring-0 transition-all duration-300 hover:border-stealth-olive/50"
                    >
                      <option value="">Без камуфляжу</option>
                      {Object.values(CAMOUFLAGE_TYPES).map((cam) => (
                        <option key={cam} value={cam}>
                          {CAMOUFLAGE_LABELS[cam]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-end gap-2">
                    <Input
                      label="Склад"
                      type="number"
                      value={variant.stock}
                      onChange={(e) => updateVariant(index, 'stock', parseInt(e.target.value) || 0)}
                      min="0"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => removeVariant(index)}
                      className="text-xs py-2 px-3 text-red-400 hover:text-red-300"
                    >
                      ×
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Характеристики */}
        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
          <h2 className="text-xl font-black text-gray-100 mb-4 uppercase tracking-wider font-display">
            Характеристики
          </h2>
          <div className="space-y-3">
            {Object.entries(formData.specifications).map(([key, value]) => (
              <div key={key} className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider min-w-[120px]">
                  {key}:
                </span>
                <input
                  type="text"
                  value={value}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      specifications: {
                        ...formData.specifications,
                        [key]: e.target.value,
                      },
                    })
                  }}
                  className="flex-1 px-4 py-2 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30 text-gray-100 text-sm"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => removeSpecification(key)}
                  className="text-xs py-2 px-3 text-red-400 hover:text-red-300"
                >
                  Видалити
                </Button>
              </div>
            ))}
            <div className="flex gap-2">
              <Input
                type="text"
                value={newSpecKey}
                onChange={(e) => setNewSpecKey(e.target.value)}
                placeholder="Назва характеристики"
                className="flex-1"
              />
              <Input
                type="text"
                value={newSpecValue}
                onChange={(e) => setNewSpecValue(e.target.value)}
                placeholder="Значення"
                className="flex-1"
              />
              <Button type="button" onClick={addSpecification} className="text-xs py-2.5 px-5">
                Додати
              </Button>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Button type="submit" isLoading={isSaving} className="flex-1 text-sm py-3">
            Зберегти зміни
          </Button>
          <Link href="/admin/products" className="flex-1">
            <Button variant="secondary" className="w-full text-sm py-3">
              Скасувати
            </Button>
          </Link>
        </div>
      </form>
    </div>
  )
}

