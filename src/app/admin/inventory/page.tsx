'use client'

import { useState, useEffect } from 'react'
import { usePermissions } from '@/hooks/usePermissions'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import type { Product } from '@/types/product'

export default function AdminInventoryPage() {
  const { hasPermission } = usePermissions()
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingStock, setEditingStock] = useState<Record<string, number>>({})

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/products?limit=100')
      const data = await response.json()
      if (data.success) {
        setProducts(data.data)
      }
    } catch (error) {
      console.error('Failed to load products:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStockChange = (productId: string, value: string) => {
    setEditingStock((prev) => ({
      ...prev,
      [productId]: parseInt(value) || 0,
    }))
  }

  const handleStockUpdate = async (productId: string) => {
    if (!hasPermission('inventory', 'update')) {
      alert('У вас немає прав на оновлення складу')
      return
    }

    const newStock = editingStock[productId]
    if (newStock === undefined || newStock < 0) {
      return
    }

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: newStock }),
      })

      const data = await response.json()

      if (data.success) {
        loadProducts()
        setEditingStock((prev) => {
          const updated = { ...prev }
          delete updated[productId]
          return updated
        })
      } else {
        alert(data.message || 'Помилка при оновленні складу')
      }
    } catch (error) {
      console.error('Failed to update stock:', error)
      alert('Помилка при оновленні складу')
    }
  }

  const lowStockProducts = products.filter((p) => p.stock < 10)

  if (isLoading) {
    return <div className="text-center py-12 text-gray-400">Завантаження...</div>
  }

  return (
    <div className="min-w-0 max-w-full overflow-hidden">
      <h1 className="text-3xl md:text-4xl font-black text-gray-100 mb-6 md:mb-8 tracking-tactical-wide uppercase font-display">
        Управління складом
      </h1>

      {lowStockProducts.length > 0 && (
        <div className="glass-smoked rounded-sm bg-red-950/20 border border-red-900/50 mb-6 p-4">
          <h2 className="font-bold text-red-400 mb-2 uppercase tracking-wider text-sm">
            Попередження: Низькі запаси
          </h2>
          <p className="text-red-300 text-sm">
            {lowStockProducts.length} товарів мають менше 10 одиниць на складі
          </p>
        </div>
      )}

      <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30 overflow-x-auto">
        <table className="w-full min-w-0">
          <thead>
            <tr className="border-b border-stealth-olive/30">
              <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                Товар
              </th>
              <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                Поточний запас
              </th>
              <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                Новий запас
              </th>
              <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                Дії
              </th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const isLowStock = product.stock < 10
              const editingValue = editingStock[product._id] ?? product.stock

              return (
                <tr
                  key={product._id}
                  className={`border-b border-stealth-olive/20 last:border-b-0 ${
                    isLowStock ? 'bg-red-950/10' : ''
                  }`}
                >
                  <td className="py-3 px-2">
                    <div>
                      <p className="font-bold text-gray-100 text-sm">{product.name}</p>
                      <p className="text-xs text-gray-400 uppercase">{product.category}</p>
                    </div>
                  </td>
                  <td className="py-3 px-2">
                    <span
                      className={`font-bold font-mono text-sm ${
                        isLowStock ? 'text-red-400' : 'text-gray-300'
                      }`}
                    >
                      {product.stock}
                    </span>
                    {isLowStock && (
                      <span className="ml-2 text-xs text-red-400">(Низький запас!)</span>
                    )}
                  </td>
                  <td className="py-3 px-2">
                    {hasPermission('inventory', 'update') ? (
                      <Input
                        type="number"
                        value={editingValue}
                        onChange={(e) => handleStockChange(product._id, e.target.value)}
                        min="0"
                        className="w-24"
                      />
                    ) : (
                      <span className="text-gray-400 text-sm font-mono">{product.stock}</span>
                    )}
                  </td>
                  <td className="py-3 px-2">
                    {hasPermission('inventory', 'update') && (
                      <Button
                        onClick={() => handleStockUpdate(product._id)}
                        variant="secondary"
                        className="text-xs py-2 px-3"
                        disabled={editingValue === product.stock}
                      >
                        Оновити
                      </Button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

