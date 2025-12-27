'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Header from '@/components/layout/Header'
import { useCartStore } from '@/store/cartStore'
import DeliveryForm from '@/components/checkout/DeliveryForm'
import PromoCodeInput from '@/components/checkout/PromoCodeInput'
import CheckoutForm from '@/components/checkout/CheckoutForm'
import PaymentForm from '@/components/checkout/PaymentForm'
import ClientPrice from '@/components/ui/ClientPrice'
import Button from '@/components/ui/Button'
import type { DeliveryInfo as DeliveryInfoType } from '@/types/delivery'
import type { DeliveryInfo as OrderDeliveryInfo } from '@/types/order'
import type { DiscountResult } from '@/types/promocode'

type CheckoutStep = 'delivery' | 'customer' | 'payment' | 'confirmation'

export default function CheckoutPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const { items, total, clearCart } = useCartStore()
  const [currentStep, setCurrentStep] = useState<CheckoutStep>('delivery')
  const [delivery, setDelivery] = useState<OrderDeliveryInfo | null>(null)
  const [discount, setDiscount] = useState<DiscountResult | undefined>()
  const [customerInfo, setCustomerInfo] = useState<{
    name: string
    email: string
    phone: string
    notes?: string
  } | null>(null)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (items.length === 0) {
      router.push('/cart')
    }
  }, [items, router])

  const subtotal = total
  const discountAmount = discount?.discount || 0
  const shippingCost = delivery?.shippingCost || 0
  const finalTotal = subtotal - discountAmount + shippingCost

  const handleDeliverySelected = (deliveryInfo: {
    city: DeliveryInfoType['city']
    warehouse: DeliveryInfoType['warehouse']
    shippingCost?: { cost: number }
  }) => {
    // Використовуємо DeliveryCityRef якщо він є (з searchSettlements), інакше Ref
    const cityRef = (deliveryInfo.city as any).DeliveryCityRef || deliveryInfo.city.Ref
    
    if (process.env.NODE_ENV === 'development') {
      console.log('[Checkout] Delivery selected:', {
        city: deliveryInfo.city.Description,
        cityRef: deliveryInfo.city.Ref,
        deliveryCityRef: (deliveryInfo.city as any).DeliveryCityRef,
        usingCityRef: cityRef,
        warehouse: deliveryInfo.warehouse.Description,
        warehouseRef: deliveryInfo.warehouse.Ref,
      })
    }
    
    setDelivery({
      city: deliveryInfo.city.Description,
      cityRef: cityRef, // Використовуємо правильний ідентифікатор
      warehouse: deliveryInfo.warehouse.Description,
      warehouseRef: deliveryInfo.warehouse.Ref,
      warehouseAddress: deliveryInfo.warehouse.ShortAddress || deliveryInfo.warehouse.Description,
      shippingCost: deliveryInfo.shippingCost?.cost || 0,
    })
  }

  const handleNextStep = (data?: {
    name: string
    email: string
    phone: string
    notes?: string
  }) => {
    if (currentStep === 'delivery' && delivery) {
      setCurrentStep('customer')
    } else if (currentStep === 'customer' && data) {
      setCustomerInfo(data)
      handleOrderSubmit()
    }
  }

  const handleBackStep = () => {
    if (currentStep === 'customer') {
      setCurrentStep('delivery')
    } else if (currentStep === 'payment') {
      setCurrentStep('customer')
    }
  }

  const handleOrderSubmit = async () => {
    if (!delivery || !customerInfo || items.length === 0) {
      return
    }

    setIsSubmitting(true)

    try {
      const orderData = {
        items: items.map((item) => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
          variant: item.variant,
        })),
        subtotal,
        discount: discountAmount > 0 ? discountAmount : undefined,
        promoCode: discount?.promoCode?.code,
        delivery: {
          city: delivery.city,
          cityRef: delivery.cityRef,
          warehouse: delivery.warehouse,
          warehouseRef: delivery.warehouseRef,
          warehouseAddress: delivery.warehouseAddress,
          shippingCost: delivery.shippingCost,
        },
        customerInfo,
        notes: customerInfo.notes,
      }

      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      })

      const orderDataResult = await orderResponse.json()

      if (!orderResponse.ok || !orderDataResult.success) {
        // Формуємо детальне повідомлення про помилку
        let errorMessage = orderDataResult.message || 'Помилка при створенні замовлення'
        
        if (orderDataResult.errors) {
          const errorDetails = Object.entries(orderDataResult.errors)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join('\n')
          errorMessage += `\n\nДеталі:\n${errorDetails}`
        }
        
        if (process.env.NODE_ENV === 'development' && orderDataResult.error) {
          console.error('[Checkout] Order creation error details:', orderDataResult)
        }
        
        throw new Error(errorMessage)
      }

      const newOrderId = orderDataResult.data._id

      setOrderId(newOrderId)

      // Створюємо Payment Intent для Stripe (якщо Stripe налаштовано)
      try {
        const paymentResponse = await fetch('/api/payments/create-intent', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: finalTotal,
            orderId: newOrderId,
            currency: 'uah',
          }),
        })

        if (paymentResponse.ok) {
          const paymentData = await paymentResponse.json()
          if (paymentData.success && paymentData.clientSecret) {
            setClientSecret(paymentData.clientSecret)
            setCurrentStep('payment')
            return
          }
        }
      } catch (paymentError) {
        console.log('[Checkout] Stripe not configured, skipping payment')
      }

      // Якщо Stripe не налаштовано, переходимо на сторінку успіху
      clearCart()
      router.push(`/checkout/success?orderId=${newOrderId}`)
    } catch (error) {
      console.error('Order submission error:', error)
      alert(error instanceof Error ? error.message : 'Помилка при оформленні замовлення')
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderPaymentStep = () => {
    if (clientSecret && orderId) {
      return (
        <div className="glass-smoked rounded-sm p-10 border border-stealth-olive/30">
          <h2 className="text-2xl font-black text-gray-100 mb-8 uppercase tracking-wider font-display">Крок 3: Оплата</h2>
          <PaymentForm
            clientSecret={clientSecret}
            amount={finalTotal}
            orderId={orderId}
            onSuccess={() => {
              clearCart()
              router.push(`/checkout/success?orderId=${orderId}`)
            }}
            onError={(message) => {
              alert(message)
            }}
          />
        </div>
      )
    }
    if (orderId) {
      return (
        <div className="glass-smoked rounded-sm p-10 border border-stealth-olive/30 text-center">
          <p className="text-gray-400 mb-8 leading-relaxed">Оплата не налаштована. Замовлення створено.</p>
          <Button onClick={() => router.push(`/checkout/success?orderId=${orderId}`)}>
            Перейти до підтвердження
          </Button>
        </div>
      )
    }
    return (
      <div className="glass-smoked rounded-sm p-10 border border-stealth-olive/30">
        <h2 className="text-2xl font-black text-gray-100 mb-8 uppercase tracking-wider font-display">Крок 3: Підтвердження</h2>
        <div className="space-y-8">
          <p className="text-gray-400 leading-relaxed">
            Після підтвердження замовлення ви будете перенаправлені на сторінку оплати.
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={handleBackStep} className="flex-1">
              Назад
            </Button>
            <Button
              onClick={handleOrderSubmit}
              isLoading={isSubmitting}
              className="flex-1"
            >
              Підтвердити замовлення
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container-tactical">
          <div className="mb-6 md:mb-8">
            <h1 className="text-3xl md:text-4xl font-black text-gray-100 tracking-tactical-wide uppercase font-display">
              Оформлення замовлення
            </h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Основна форма */}
            <div className="lg:col-span-2 space-y-4">
              {/* Крок 1: Доставка */}
              {currentStep === 'delivery' && (
                <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
                  <h2 className="text-xl font-black text-gray-100 mb-4 uppercase tracking-wider font-display">Крок 1: Доставка</h2>
                  <DeliveryForm
                    onDeliverySelected={handleDeliverySelected}
                  />
                  {delivery && (
                    <div className="mt-4">
                      <Button onClick={() => handleNextStep()} className="w-full py-3 text-sm">
                        Продовжити
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* Крок 2: Контактна інформація */}
              {currentStep === 'customer' && (
                <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30">
                  <h2 className="text-xl font-black text-gray-100 mb-4 uppercase tracking-wider font-display">Крок 2: Контактна інформація</h2>
                  <CheckoutForm
                    initialData={
                      session?.user
                        ? {
                            name: session.user.name || '',
                            email: session.user.email || '',
                            phone: '',
                          }
                        : undefined
                    }
                    onNext={handleNextStep}
                    onBack={handleBackStep}
                  />
                </div>
              )}

              {/* Крок 3: Оплата */}
              {currentStep === 'payment' && renderPaymentStep()}
            </div>

            {/* Підсумок */}
            <div className="lg:col-span-1">
              <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30 sticky top-24">
                <h2 className="text-xl font-black text-gray-100 mb-4 uppercase tracking-wider font-display">Підсумок замовлення</h2>

                <PromoCodeInput
                  purchaseAmount={subtotal}
                  onDiscountApplied={setDiscount}
                  onDiscountRemoved={() => setDiscount(undefined)}
                  appliedDiscount={discount}
                />

                <div className="space-y-3 mb-6 mt-4 pt-4 border-t border-stealth-olive/30">
                  <div className="flex justify-between text-gray-400 text-xs">
                    <span className="uppercase tracking-wider">Товарів:</span>
                    <span className="font-bold text-gray-100">{items.length}</span>
                  </div>
                  <div className="flex justify-between text-gray-400 text-xs">
                    <span className="uppercase tracking-wider">Підсумок:</span>
                    <ClientPrice price={subtotal} className="font-bold text-gray-100 font-mono text-xs" />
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
                  {delivery && (
                    <div className="flex justify-between text-gray-400 text-xs">
                      <span className="uppercase tracking-wider">Доставка:</span>
                      <ClientPrice price={shippingCost} className="font-bold text-gray-100 font-mono text-xs" />
                    </div>
                  )}
                  <div className="border-t-2 border-stealth-olive/30 pt-3 mt-3">
                    <div className="flex justify-between items-center">
                      <span className="font-black text-base text-gray-100 uppercase tracking-wider">Всього:</span>
                      <ClientPrice price={finalTotal} className="font-black text-2xl text-stealth-olive font-mono" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
