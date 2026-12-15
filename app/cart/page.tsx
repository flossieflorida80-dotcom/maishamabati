import type { Metadata } from 'next'
import { CartView } from '@/components/cart/cart-view'
import { getDeliveryFee } from '@/lib/pricing'

export const metadata: Metadata = { title: 'Your Cart', robots: { index: false } }
export const dynamic = 'force-dynamic'

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 md:px-6">
      <h1 className="mb-8 text-3xl font-bold md:text-4xl">Your cart</h1>
      <CartView deliveryFee={getDeliveryFee()} />
    </div>
  )
}
