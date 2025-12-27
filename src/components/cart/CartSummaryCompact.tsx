'use client'

import { useState, useEffect } from 'react'
import { useCartStore } from '@/store/cartStore'
import ClientPrice from '@/components/ui/ClientPrice'
import Button from '@/components/ui/Button'
import PromoCodeInput from '@/components/checkout/PromoCodeInput'
import type { DiscountResult } from '@/types/promocode'

interface CartSummaryCompactProps {
  onCheckout?: () => void
}

export default function CartSummaryCompact({ onCheckout }: CartSummaryCompactProps) {
  const { total, itemCount, items } = useCartStore()
  const [discount, setDiscount] = useState<DiscountResult | undefined>()
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Використовуємо стабільні значення для запобігання layout shift
  const safeItems = isMounted && Array.isArray(items) ? items : []
  const safeTotal = isMounted && typeof total === 'number' ? total : 0
  const safeItemCount = isMounted && typeof itemCount === 'number' ? itemCount : 0

  const finalTotal = discount?.finalAmount ?? safeTotal
  const discountAmount = discount?.discount ?? 0

  return (
    <div className="space-y-2">
      <PromoCodeInput
        purchaseAmount={safeTotal}
        onDiscountApplied={setDiscount}
        onDiscountRemoved={() => setDiscount(undefined)}
        appliedDiscount={discount}
      />

      <div className="space-y-1.5 pt-2 border-t border-stealth-olive/30">
        <div className="flex justify-between text-gray-400 text-xs">
          <span className="uppercase tracking-wider">Товарів:</span>
          <span className="font-bold text-gray-100">{safeItemCount}</span>
        </div>
        <div className="flex justify-between text-gray-400 text-xs">
          <span className="uppercase tracking-wider">Підсумок:</span>
          <ClientPrice price={safeTotal} className="font-bold text-gray-100 font-mono text-xs" />
        </div>
        {discountAmount > 0 && (
          <div className="flex justify-between text-stealth-signal text-xs items-center">
            <span className="uppercase tracking-wider">Знижка:</span>
            <div className="flex items-center">
              <span className="font-bold font-mono mr-1">-</span>
              <ClientPrice price={discountAmount} className="font-bold font-mono text-xs" />
            </div>
          </div>
        )}
        <div className="border-t border-stealth-olive/30 pt-1.5 mt-1.5">
          <div className="flex justify-between items-center">
            <span className="font-black text-sm text-gray-100 uppercase tracking-wider">Всього:</span>
            <ClientPrice price={finalTotal} className="font-black text-lg text-stealth-olive font-mono" />
          </div>
        </div>
      </div>

      {onCheckout ? (
        <Button onClick={onCheckout} className="w-full py-2 text-sm mt-2">
          Оформити замовлення
        </Button>
      ) : (
        <Button className="w-full py-2 text-sm mt-2">
          Оформити замовлення
        </Button>
      )}
    </div>
  )
}

