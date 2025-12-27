'use client'

import { useState, useEffect } from 'react'
import {
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js'
import Button from '@/components/ui/Button'

interface PaymentFormProps {
  clientSecret: string
  amount: number
  orderId: string
  onSuccess: () => void
  onError: (message: string) => void
}

export default function PaymentForm({
  clientSecret,
  amount,
  orderId,
  onSuccess,
  onError,
}: PaymentFormProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<string>('')

  useEffect(() => {
    if (!stripe) {
      return
    }

    if (!clientSecret) {
      return
    }

    stripe.retrievePaymentIntent(clientSecret).then(({ paymentIntent }) => {
      switch (paymentIntent?.status) {
        case 'succeeded':
          setMessage('Оплата успішна!')
          onSuccess()
          break
        case 'processing':
          setMessage('Ваш платіж обробляється.')
          break
        case 'requires_payment_method':
          setMessage('Ваш платіж не вдався, спробуйте ще раз.')
          break
        default:
          setMessage('Щось пішло не так.')
          break
      }
    })
  }, [stripe, clientSecret, onSuccess])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!stripe || !elements) {
      return
    }

    setIsLoading(true)
    setMessage('')

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/checkout/success?orderId=${orderId}`,
      },
      redirect: 'if_required',
    })

    if (error) {
      setMessage(error.message || 'Помилка при оплаті')
      onError(error.message || 'Помилка при оплаті')
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      setMessage('Оплата успішна!')
      onSuccess()
    }

    setIsLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h3 className="font-black text-gray-100 mb-4 uppercase tracking-wider font-display text-xl">
        Оплата
      </h3>

      <div className="glass-smoked rounded-sm p-4 border border-stealth-olive/30">
        <PaymentElement
          options={{
            layout: 'tabs',
          }}
        />
      </div>

      {message && (
        <div
          className={`p-4 border rounded-sm font-semibold ${
            message.includes('успішна')
              ? 'bg-stealth-olive/20 border-stealth-olive/30 text-stealth-olive'
              : 'bg-red-950/20 border-red-900/50 text-red-400'
          }`}
        >
          {message}
        </div>
      )}

      <Button
        type="submit"
        isLoading={isLoading}
        disabled={!stripe || !elements || isLoading}
        className="w-full"
      >
        {isLoading ? 'Обробка...' : `Оплатити ${amount.toFixed(2)} грн`}
      </Button>
    </form>
  )
}

