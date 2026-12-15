import type { Metadata } from 'next'
import { CheckoutForm } from '@/components/checkout/checkout-form'
import { getDeliveryFee } from '@/lib/pricing'

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } }
export const dynamic = 'force-dynamic'

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 md:px-6">
      <h1 className="mb-2 text-3xl font-bold md:text-4xl">Checkout</h1>
      <p className="mb-8 text-muted-foreground">Tell us where to deliver. You&apos;ll receive a provisional invoice immediately.</p>
      <CheckoutForm deliveryFee={getDeliveryFee()} />
    </div>
  )
}
