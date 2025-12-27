'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { usePermissions } from '@/hooks/usePermissions'
import ClientPrice from '@/components/ui/ClientPrice'
import Button from '@/components/ui/Button'
import type { Product } from '@/types/product'

export default function AdminProductsPage() {
  const { data: session } = useSession()
  const { hasPermission } = usePermissions()
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)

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

  const handleDelete = async (productId: string) => {
    if (!hasPermission('products', 'delete')) {
      alert('У вас немає прав на видалення товарів')
      return
    }

    if (!confirm('Ви впевнені, що хочете видалити цей товар?')) {
      return
    }

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        loadProducts()
      } else {
        alert(data.message || 'Помилка при видаленні товару')
      }
    } catch (error) {
      console.error('Failed to delete product:', error)
      alert('Помилка при видаленні товару')
    }
  }

  if (isLoading) {
    return <div className="text-center py-12 text-gray-400">Завантаження...</div>
  }

  return (
    <div className="min-w-0 max-w-full overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 md:mb-8 gap-4">
        <h1 className="text-3xl md:text-4xl font-black text-gray-100 tracking-tactical-wide uppercase font-display">
          Управління товарами
        </h1>
        {hasPermission('products', 'create') && (
          <Link href="/admin/products/create">
            <Button className="text-xs py-2.5 px-5">+ Додати товар</Button>
          </Link>
        )}
      </div>

      {products.length === 0 ? (
        <div className="glass-smoked rounded-sm text-center py-12 border border-stealth-olive/30">
          <p className="text-gray-400 mb-4 text-base leading-relaxed">Товарів не знайдено</p>
          {hasPermission('products', 'create') && (
            <Link href="/admin/products/create">
              <Button className="text-sm py-2.5">Додати перший товар</Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30 overflow-x-auto">
          <table className="w-full min-w-0">
            <thead>
              <tr className="border-b border-stealth-olive/30">
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Назва
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Категорія
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Ціна
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Склад
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Статус
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Дії
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id} className="border-b border-stealth-olive/20 last:border-b-0">
                  <td className="py-3 px-2">
                    <Link
                      href={`/admin/products/${product._id}`}
                      className="font-bold text-gray-100 hover:text-stealth-olive transition-colors text-sm"
                    >
                      {product.name}
                    </Link>
                  </td>
                  <td className="py-3 px-2 text-gray-400 text-xs uppercase">{product.category}</td>
                  <td className="py-3 px-2">
                    <ClientPrice
                      price={product.price}
                      className="font-black text-stealth-olive font-mono text-xs"
                    />
                  </td>
                  <td className="py-3 px-2 text-gray-300 text-xs font-mono">{product.stock}</td>
                  <td className="py-3 px-2">
                    <span
                      className={`px-2 py-1 rounded-sm font-bold text-xs uppercase tracking-wider border ${
                        product.isActive
                          ? 'bg-stealth-olive/20 text-stealth-olive border-stealth-olive/30'
                          : 'bg-red-950/30 text-red-500 border-red-900/50'
                      }`}
                    >
                      {product.isActive ? 'Активний' : 'Неактивний'}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex gap-2">
                      {hasPermission('products', 'update') && (
                        <Link href={`/admin/products/${product._id}`}>
                          <Button variant="secondary" className="text-xs py-2 px-3">
                            Редагувати
                          </Button>
                        </Link>
                      )}
                      {hasPermission('products', 'delete') && (
                        <Button
                          variant="secondary"
                          onClick={() => handleDelete(product._id)}
                          className="text-xs py-2 px-3 text-red-400 hover:text-red-300 hover:bg-red-950/20"
                        >
                          Видалити
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

