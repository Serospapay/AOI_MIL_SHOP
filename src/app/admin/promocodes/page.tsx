'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePermissions } from '@/hooks/usePermissions'
import Button from '@/components/ui/Button'
import type { PromoCode } from '@/types/promocode'

export default function AdminPromoCodesPage() {
  const { hasPermission } = usePermissions()
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadPromoCodes()
  }, [])

  const loadPromoCodes = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/promocodes')
      const data = await response.json()
      if (data.success) {
        setPromoCodes(data.data)
      }
    } catch (error) {
      console.error('Failed to load promocodes:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (promoCodeId: string) => {
    if (!hasPermission('promocodes', 'delete')) {
      alert('У вас немає прав на видалення промокодів')
      return
    }

    if (!confirm('Ви впевнені, що хочете видалити цей промокод?')) {
      return
    }

    try {
      const response = await fetch(`/api/promocodes/${promoCodeId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        loadPromoCodes()
      } else {
        alert(data.message || 'Помилка при видаленні промокоду')
      }
    } catch (error) {
      console.error('Failed to delete promocode:', error)
      alert('Помилка при видаленні промокоду')
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Без обмежень'
    return new Date(dateString).toLocaleDateString('uk-UA')
  }

  if (isLoading) {
    return <div className="text-center py-12 text-gray-400">Завантаження...</div>
  }

  return (
    <div className="min-w-0 max-w-full overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 md:mb-8 gap-4">
        <h1 className="text-3xl md:text-4xl font-black text-gray-100 tracking-tactical-wide uppercase font-display">
          Управління промокодами
        </h1>
        {hasPermission('promocodes', 'create') && (
          <Link href="/admin/promocodes/create">
            <Button className="text-xs py-2.5 px-5">+ Додати промокод</Button>
          </Link>
        )}
      </div>

      {promoCodes.length === 0 ? (
        <div className="glass-smoked rounded-sm text-center py-12 border border-stealth-olive/30">
          <p className="text-gray-400 mb-4 text-base leading-relaxed">Промокодів не знайдено</p>
          {hasPermission('promocodes', 'create') && (
            <Link href="/admin/promocodes/create">
              <Button className="text-sm py-2.5">Додати перший промокод</Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30 overflow-x-auto">
          <table className="w-full min-w-0">
            <thead>
              <tr className="border-b border-stealth-olive/30">
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Код
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Тип
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Значення
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Використано
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Термін дії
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
              {promoCodes.map((promoCode) => (
                <tr key={promoCode._id} className="border-b border-stealth-olive/20 last:border-b-0">
                  <td className="py-3 px-2 font-bold text-gray-100 text-sm font-mono">
                    {promoCode.code}
                  </td>
                  <td className="py-3 px-2 text-gray-400 text-xs uppercase">
                    {promoCode.discountType === 'percentage' ? 'Відсоток' : 'Фіксована сума'}
                  </td>
                  <td className="py-3 px-2 text-gray-300 text-sm font-mono">
                    {promoCode.discountType === 'percentage'
                      ? `${promoCode.value}%`
                      : `${promoCode.value} грн`}
                  </td>
                  <td className="py-3 px-2 text-gray-400 text-xs font-mono">
                    {promoCode.usedCount} / {promoCode.usageLimit || '∞'}
                  </td>
                  <td className="py-3 px-2 text-gray-400 text-xs">
                    {formatDate(promoCode.expiryDate)}
                  </td>
                  <td className="py-3 px-2">
                    <span
                      className={`px-2 py-1 rounded-sm font-bold text-xs uppercase tracking-wider border ${
                        promoCode.isActive
                          ? 'bg-stealth-olive/20 text-stealth-olive border-stealth-olive/30'
                          : 'bg-red-950/30 text-red-500 border-red-900/50'
                      }`}
                    >
                      {promoCode.isActive ? 'Активний' : 'Неактивний'}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex gap-2">
                      {hasPermission('promocodes', 'update') && (
                        <Link href={`/admin/promocodes/${promoCode._id}`}>
                          <Button variant="secondary" className="text-xs py-2 px-3">
                            Редагувати
                          </Button>
                        </Link>
                      )}
                      {hasPermission('promocodes', 'delete') && (
                        <Button
                          variant="secondary"
                          onClick={() => handleDelete(promoCode._id)}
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

