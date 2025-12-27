import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { stripe, isStripeEnabled } from '@/lib/stripe/client'
import Order from '@/lib/db/models/Order'
import connectDB from '@/lib/db/mongoose'

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

export async function POST(request: Request) {
  if (!isStripeEnabled() || !stripe || !webhookSecret) {
    return NextResponse.json(
      { success: false, message: 'Stripe не налаштовано' },
      { status: 503 }
    )
  }

  const body = await request.text()
  const headersList = await headers()
  const signature = headersList.get('stripe-signature')

  if (!signature) {
    return NextResponse.json(
      { success: false, message: 'No signature' },
      { status: 400 }
    )
  }

  let event

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json(
      { success: false, message: 'Webhook signature verification failed' },
      { status: 400 }
    )
  }

  try {
    await connectDB()

    // Обробка різних типів подій
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as any
        const orderId = paymentIntent.metadata?.orderId

        if (orderId) {
          await Order.findByIdAndUpdate(orderId, {
            paymentStatus: 'paid',
            orderStatus: 'processing',
          })
          console.log(`Order ${orderId} marked as paid`)
        }
        break
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as any
        const orderId = paymentIntent.metadata?.orderId

        if (orderId) {
          await Order.findByIdAndUpdate(orderId, {
            paymentStatus: 'failed',
          })
          console.log(`Payment failed for order ${orderId}`)
        }
        break
      }

      case 'charge.refunded': {
        const charge = event.data.object as any
        const paymentIntentId = charge.payment_intent

        if (paymentIntentId) {
          const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
          const orderId = paymentIntent.metadata?.orderId

          if (orderId) {
            await Order.findByIdAndUpdate(orderId, {
              paymentStatus: 'refunded',
            })
            console.log(`Order ${orderId} refunded`)
          }
        }
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error('Webhook handler error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Webhook handler error',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

