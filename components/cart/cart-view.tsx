'use client'

import { Minus, Plus, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { getProduct, UNIT_LABEL } from '@/lib/catalog'
import { LIMITS, summarise } from '@/lib/pricing'
import { formatKES } from '@/lib/site'
import { useCart } from './cart-provider'

export function CartView({ deliveryFee }: { deliveryFee: number | null }) {
  const { priced, ready, setQuantity, remove } = useCart()

  if (!ready) return <div className="h-64 animate-pulse rounded-lg bg-muted" />

  if (priced.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-card p-12 text-center">
        <p className="text-lg font-semibold">Your cart is empty.</p>
        <p className="mt-1 text-sm text-muted-foreground">Choose your roofing sheets, tiles and accessories to get started.</p>
        <Link href="/products" className="mt-6 inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground">
          Browse products
        </Link>
      </div>
    )
  }

  const totals = summarise(priced, deliveryFee)

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-card">
        {priced.map((line) => {
          const product = getProduct(line.slug)!
          return (
            <li key={line.id} className="flex gap-3 p-3 md:gap-4 md:p-4">
              <Link href={`/products/${line.slug}`} className="relative size-20 shrink-0 overflow-hidden rounded-md bg-muted md:size-24">
                <Image src={product.image} alt="" fill sizes="96px" className="object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link href={`/products/${line.slug}`} className="font-semibold hover:underline">{line.name}</Link>
                    <p className="text-xs text-muted-foreground">
                      {[line.colour, line.gauge ? `Gauge ${line.gauge}` : null, line.length ? `${line.length} m sheets` : null]
                        .filter(Boolean)
                        .join(' · ') || 'Specification on quote'}
                    </p>
                    {line.note && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{`Note: ${line.note}`}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(line.id)}
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                    aria-label={`Remove ${line.name}`}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div className="flex h-10 items-stretch overflow-hidden rounded-md border border-input">
                    <button type="button" className="px-2.5 hover:bg-muted" aria-label={`Decrease quantity of ${line.name}`} onClick={() => setQuantity(line.id, line.quantity - 1)}>
                      <Minus className="size-4" aria-hidden="true" />
                    </button>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={LIMITS.maxQty}
                      value={line.quantity}
                      aria-label={`Quantity of ${line.name}`}
                      onChange={(e) => setQuantity(line.id, Number(e.target.value))}
                      className="w-14 border-x border-input bg-transparent text-center tabular-nums outline-none"
                    />
                    <button type="button" className="px-2.5 hover:bg-muted" aria-label={`Increase quantity of ${line.name}`} onClick={() => setQuantity(line.id, line.quantity + 1)}>
                      <Plus className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {line.unitPrice !== null ? `${formatKES(line.unitPrice)} ${UNIT_LABEL[line.unit]}` : 'Price on request'}
                    </p>
                    <p className="font-display font-bold tabular-nums">{line.lineTotal !== null ? formatKES(line.lineTotal) : 'Quote'}</p>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <aside className="flex h-fit flex-col gap-4 rounded-lg border border-border bg-card p-5 lg:sticky lg:top-28" aria-label="Order summary">
        <h2 className="text-lg font-bold">Order summary</h2>
        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="tabular-nums">{formatKES(totals.subtotal)}</dd></div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Delivery</dt>
            <dd className="tabular-nums">{totals.deliveryFee !== null ? formatKES(totals.deliveryFee) : 'Subject to confirmation'}</dd>
          </div>
          <div className="mt-2 flex items-baseline justify-between border-t border-border pt-3">
            <dt className="font-semibold">Estimated total</dt>
            <dd className="font-display text-2xl font-bold tabular-nums">{formatKES(totals.grandTotal)}</dd>
          </div>
        </dl>
        {totals.hasQuoteItems && (
          <p className="rounded-md bg-muted p-3 text-xs leading-relaxed">Items marked “Quote” are not included in the total. Our sales team will price them before confirming your order.</p>
        )}
        <Link href="/checkout" className="inline-flex h-12 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          Proceed to checkout
        </Link>
        <Link href="/products" className="text-center text-sm font-medium underline underline-offset-4">
          Continue shopping
        </Link>
      </aside>
    </div>
  )
}
