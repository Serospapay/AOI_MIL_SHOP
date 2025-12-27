'use client'

import { useState, useEffect } from 'react'
import { useCartStore } from '@/store/cartStore'
import ClientPrice from '@/components/ui/ClientPrice'
import Button from '@/components/ui/Button'
import Link from 'next/link'
import PromoCodeInput from '@/components/checkout/PromoCodeInput'
import type { DiscountResult } from '@/types/promocode'

interface CartSummaryProps {
  onCheckout?: () => void
}

export default function CartSummary({ onCheckout }: CartSummaryProps) {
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

  if (safeItems.length === 0) {
    return (
      <div className="glass-smoked rounded-sm p-6 text-center border border-stealth-olive/30">
        <p className="text-gray-400 mb-4 leading-relaxed text-sm">Кошик порожній</p>
        <Link href="/products">
          <Button className="text-sm py-2.5">Перейти до каталогу</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30 sticky top-24">
      <h2 className="text-xl font-black text-gray-100 mb-4 uppercase tracking-wider font-display">Підсумок замовлення</h2>

      <PromoCodeInput
        purchaseAmount={safeTotal}
        onDiscountApplied={setDiscount}
        onDiscountRemoved={() => setDiscount(undefined)}
        appliedDiscount={discount}
      />

      <div className="space-y-3 mb-6 mt-4 pt-4 border-t border-stealth-olive/30">
        <div className="flex justify-between text-gray-400 text-xs">
          <span className="uppercase tracking-wider">Товарів:</span>
          <span className="font-bold text-gray-100">{safeItemCount}</span>
        </div>
        <div className="flex justify-between text-gray-400 text-xs">
          <span className="uppercase tracking-wider">Підсумок:</span>
          <ClientPrice price={safeTotal} className="font-bold text-gray-100 font-mono text-xs" />
        </div>
        {discountAmount > 0 && (
          <div className="flex justify-between text-stealth-signal items-center text-xs">
            <span className="uppercase tracking-wider">Знижка:</span>
            <div className="flex items-center">
              <span className="font-bold font-mono mr-1">-</span>
              <ClientPrice price={discountAmount} className="font-bold font-mono text-xs" />
            </div>
          </div>
        )}
        <div className="border-t-2 border-stealth-olive/30 pt-3 mt-3">
          <div className="flex justify-between items-center">
            <span className="font-black text-base text-gray-100 uppercase tracking-wider">Всього:</span>
            <ClientPrice price={finalTotal} className="font-black text-2xl text-stealth-olive font-mono" />
          </div>
        </div>
      </div>

      {onCheckout ? (
        <Button onClick={onCheckout} className="w-full py-3 text-sm">
          Оформити замовлення
        </Button>
      ) : (
        <Link href="/checkout" className="block">
          <Button className="w-full py-3 text-sm">Оформити замовлення</Button>
        </Link>
      )}
    </div>
  )
}
