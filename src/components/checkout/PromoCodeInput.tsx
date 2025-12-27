'use client'

import { useState } from 'react'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import ClientPrice from '@/components/ui/ClientPrice'
import type { DiscountResult } from '@/types/promocode'

interface PromoCodeInputProps {
  purchaseAmount: number
  onDiscountApplied: (result: DiscountResult) => void
  onDiscountRemoved: () => void
  appliedDiscount?: DiscountResult
}

export default function PromoCodeInput({
  purchaseAmount,
  onDiscountApplied,
  onDiscountRemoved,
  appliedDiscount,
}: PromoCodeInputProps) {
  const [code, setCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string>('')

  const handleApply = async () => {
    if (!code.trim()) {
      setError('Введіть промокод')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/promocodes/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code.trim(),
          purchaseAmount,
        }),
      })

      const data = await response.json()

      if (!data.success) {
        setError(data.message || 'Помилка при валідації промокоду')
        return
      }

      if (!data.valid) {
        setError(data.message || 'Промокод недійсний')
        return
      }

      onDiscountApplied(data)
      setCode('')
    } catch (error) {
      setError('Помилка при перевірці промокоду')
      console.error('Promo code validation error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemove = () => {
    setCode('')
    setError('')
    onDiscountRemoved()
  }

  return (
    <div className="mb-3 pb-3 border-b border-stealth-olive/30">
      <h3 className="font-semibold text-gray-100 mb-2 text-sm uppercase tracking-wider">
        Промокод
      </h3>

      {appliedDiscount && appliedDiscount.valid && appliedDiscount.discount ? (
        <div className="bg-stealth-olive/20 border border-stealth-olive/30 rounded-sm p-2.5">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-stealth-olive text-xs">
              Промокод &quot;{appliedDiscount.promoCode?.code}&quot; застосовано
            </span>
            <button
              onClick={handleRemove}
              className="p-1 text-red-400 hover:text-red-300 hover:bg-red-950/20 rounded-sm transition-all duration-200"
              aria-label="Видалити промокод"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="text-xs text-gray-300 space-y-0.5">
            <div>Знижка: <ClientPrice price={appliedDiscount.discount} className="font-bold text-stealth-olive text-xs" /></div>
            {appliedDiscount.finalAmount !== undefined && (
              <div className="font-semibold text-gray-100 text-xs">
                До сплати: <ClientPrice price={appliedDiscount.finalAmount} className="font-semibold text-gray-100 text-xs" />
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex gap-2">
          <Input
            type="text"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase())
              setError('')
            }}
            placeholder="Введіть промокод"
            error={error}
            className="flex-1"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleApply()
              }
            }}
          />
          <Button onClick={handleApply} isLoading={isLoading}>
            Застосувати
          </Button>
        </div>
      )}
    </div>
  )
}
