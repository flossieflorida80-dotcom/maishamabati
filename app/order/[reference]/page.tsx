import type { Metadata } from 'next'
import { OrderConfirmation } from '@/components/order/order-confirmation'

export const metadata: Metadata = { title: 'Order Confirmation', robots: { index: false, follow: false } }

export default async function OrderPage({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params
  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-8 md:px-6 md:pt-12">
      <OrderConfirmation reference={decodeURIComponent(reference)} />
    </div>
  )
}
