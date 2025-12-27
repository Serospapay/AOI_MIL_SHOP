'use client'

import { useEffect, useState } from 'react'
import { formatPrice } from '@/lib/utils/helpers'

interface ClientPriceProps {
  price: number
  className?: string
}

/**
 * Клієнтський компонент для відображення ціни
 * Завжди рендерить стабільний контент з правильними розмірами для запобігання layout shift
 */
export default function ClientPrice({ price, className = '' }: ClientPriceProps) {
  const [isMounted, setIsMounted] = useState(false)
  const [displayPrice, setDisplayPrice] = useState<string>('')

  useEffect(() => {
    setIsMounted(true)
    // Форматуємо ціну одразу після монтування
    setDisplayPrice(formatPrice(price))
  }, [price])

  // Завжди рендеримо span з однаковими розмірами для запобігання layout shift
  // Використовуємо мінімальну ширину для стабільності
  return (
    <span 
      className={className}
      style={{ 
        display: 'inline-block',
        minWidth: isMounted ? 'auto' : '4ch', // Стабільна ширина до монтування
        textAlign: 'right',
      }}
      suppressHydrationWarning
    >
      {isMounted ? displayPrice : '—'}
    </span>
  )
}

