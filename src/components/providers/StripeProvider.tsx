'use client'

import { loadStripe } from '@stripe/stripe-js'
import { Elements } from '@stripe/react-stripe-js'
import { ReactNode } from 'react'
import { getStripePublishableKey } from '@/lib/stripe/client'

const publishableKey = getStripePublishableKey()
const stripePromise = publishableKey ? loadStripe(publishableKey) : null

interface StripeProviderProps {
  children: ReactNode
}

export default function StripeProvider({ children }: StripeProviderProps) {
  if (!stripePromise) {
    // Якщо Stripe не налаштовано, просто повертаємо children
    return <>{children}</>
  }

  return <Elements stripe={stripePromise}>{children}</Elements>
}

