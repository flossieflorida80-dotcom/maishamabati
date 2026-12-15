'use client'

import { ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { formatKES } from '@/lib/site'
import { useCart } from './cart-provider'

export function FloatingCart() {
  const { count, priced } = useCart()
  const pathname = usePathname()
  if (count === 0 || pathname.startsWith('/cart') || pathname.startsWith('/checkout') || pathname.startsWith('/order')) return null
  const subtotal = priced.reduce((s, l) => s + (l.lineTotal ?? 0), 0)

  return (
    <Link
      href="/cart"
      className="fixed inset-x-4 bottom-4 z-30 flex items-center justify-between rounded-lg bg-ink px-4 py-3 text-ink-foreground shadow-lg md:hidden print:hidden"
    >
      <span className="inline-flex items-center gap-2 text-sm font-medium">
        <ShoppingCart className="size-5" aria-hidden="true" />
        {count} {count === 1 ? 'item' : 'items'} in cart
      </span>
      <span className="text-sm font-semibold tabular-nums">{formatKES(subtotal)} · View</span>
    </Link>
  )
}
