'use client'

import { Check, Minus, Plus } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useCart } from '@/components/cart/cart-provider'
import { COLOURS, UNIT_LABEL, getProduct, type Colour } from '@/lib/catalog'
import { LIMITS, computeLineTotal, unitPriceFor } from '@/lib/pricing'
import { formatKES } from '@/lib/site'
import { cn } from '@/lib/utils'

export function ProductConfigurator({ slug }: { slug: string }) {
  const product = getProduct(slug)!
  const router = useRouter()
  const { add } = useCart()
  const quote = product.prices === null

  const [colour, setColour] = useState<Colour | undefined>(product.colours[0])
  const [gauge, setGauge] = useState<number | undefined>(product.gauges[0])
  const [lengthInput, setLengthInput] = useState('3')
  const [quantity, setQuantity] = useState(1)
  const [note, setNote] = useState('')
  const [added, setAdded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const length = Number(lengthInput)
  const lengthValid = !product.requiresLength || (Number.isFinite(length) && length >= LIMITS.minLength && length <= LIMITS.maxLength)
  const unitPrice = unitPriceFor(product, gauge)
  const total = lengthValid ? computeLineTotal(product, gauge, product.requiresLength ? length : undefined, quantity) : null

  function submit(goToCart: boolean) {
    setError(null)
    if (!lengthValid) {
      setError(`Enter a length between ${LIMITS.minLength} m and ${LIMITS.maxLength} m.`)
      return
    }
    if (quote && !note.trim()) {
      setError('Tell us the size, colour or quantity you need so we can prepare your quote.')
      return
    }
    add({
      slug: product.slug,
      colour,
      gauge,
      length: product.requiresLength ? Math.round(length * 100) / 100 : undefined,
      quantity,
      note: note.trim() || undefined,
    })
    if (goToCart) {
      router.push('/cart')
    } else {
      setAdded(true)
      setTimeout(() => setAdded(false), 2500)
    }
  }

  const optionClass = (active: boolean) =>
    cn(
      'min-h-11 rounded-md border px-4 text-sm font-medium transition-colors',
      active ? 'border-foreground bg-foreground text-background' : 'border-input bg-card hover:bg-muted',
    )

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault()
        submit(false)
      }}
    >
      {product.colours.length > 0 && (
        <fieldset>
          <legend className="mb-2.5 text-sm font-semibold">
            Colour: <span className="font-normal text-muted-foreground">{colour}</span>
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {product.colours.map((c) => (
              <label key={c} className="cursor-pointer" title={c}>
                <input type="radio" name="colour" value={c} checked={colour === c} onChange={() => setColour(c)} className="peer sr-only" />
                <span
                  className="block size-11 rounded-full ring-1 ring-foreground/20 transition-shadow peer-checked:ring-2 peer-checked:ring-foreground peer-checked:ring-offset-2 peer-checked:ring-offset-background peer-focus-visible:ring-2 peer-focus-visible:ring-ring"
                  style={{ backgroundColor: COLOURS[c] }}
                />
                <span className="sr-only">{c}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {product.gauges.length > 0 && (
        <fieldset>
          <legend className="mb-2.5 text-sm font-semibold">Gauge</legend>
          <div className="flex flex-wrap gap-2">
            {product.gauges.map((g) => (
              <button key={g} type="button" aria-pressed={gauge === g} className={optionClass(gauge === g)} onClick={() => setGauge(g)}>
                Gauge {g}
                <span className="ml-2 font-normal opacity-75 tabular-nums">{formatKES(product.prices?.[g] ?? 0)}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Lower gauge number = thicker, stronger steel.</p>
        </fieldset>
      )}

      <div className="grid grid-cols-2 gap-4">
        {product.requiresLength && (
          <div className="flex flex-col gap-2">
            <label htmlFor="length" className="text-sm font-semibold">
              Sheet length (m)
            </label>
            <input
              id="length"
              inputMode="decimal"
              type="number"
              step="0.1"
              min={LIMITS.minLength}
              max={LIMITS.maxLength}
              value={lengthInput}
              onChange={(e) => setLengthInput(e.target.value)}
              aria-invalid={!lengthValid}
              className="h-11 rounded-md border border-input bg-card px-3 text-base tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
            />
          </div>
        )}
        <div className="flex flex-col gap-2">
          <span id="qty-label" className="text-sm font-semibold">
            {product.requiresLength ? 'Number of sheets' : 'Quantity'}
          </span>
          <div className="flex h-11 items-stretch overflow-hidden rounded-md border border-input bg-card" role="group" aria-labelledby="qty-label">
            <button type="button" className="px-3 hover:bg-muted" aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
              <Minus className="size-4" aria-hidden="true" />
            </button>
            <input
              type="number"
              inputMode="numeric"
              aria-labelledby="qty-label"
              min={1}
              max={LIMITS.maxQty}
              value={quantity}
              onChange={(e) => setQuantity(Math.min(LIMITS.maxQty, Math.max(1, Math.floor(Number(e.target.value)) || 1)))}
              className="w-full min-w-0 border-x border-input bg-transparent text-center text-base tabular-nums outline-none"
            />
            <button type="button" className="px-3 hover:bg-muted" aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.min(LIMITS.maxQty, q + 1))}>
              <Plus className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {quote && (
        <div className="flex flex-col gap-2">
          <label htmlFor="note" className="text-sm font-semibold">
            What do you need?
          </label>
          <textarea
            id="note"
            rows={3}
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Colour, gauge, sizes or roof measurements"
            className="rounded-md border border-input bg-card px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm"
          />
        </div>
      )}

      <div className="rounded-lg border border-border bg-muted/60 p-4">
        {quote ? (
          <p className="text-sm leading-relaxed">
            <span className="font-semibold">Price on request.</span> Add this item to your order and our sales team will confirm pricing before any payment is requested.
          </p>
        ) : (
          <dl className="flex flex-col gap-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Unit price</dt>
              <dd className="tabular-nums">{unitPrice !== null ? `${formatKES(unitPrice)} ${UNIT_LABEL[product.unit]}` : '—'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Calculation</dt>
              <dd className="tabular-nums">
                {product.requiresLength
                  ? `${formatKES(unitPrice ?? 0)} × ${lengthValid ? length : '?'} m × ${quantity}`
                  : `${formatKES(unitPrice ?? 0)} × ${quantity}`}
              </dd>
            </div>
            <div className="mt-1 flex items-baseline justify-between border-t border-border pt-2">
              <dt className="font-semibold">Line total</dt>
              <dd className="font-display text-2xl font-bold tabular-nums" aria-live="polite">
                {total !== null ? formatKES(total) : '—'}
              </dd>
            </div>
          </dl>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-foreground bg-card px-5 text-sm font-semibold transition-colors hover:bg-muted"
        >
          {added ? (
            <>
              <Check className="size-4" aria-hidden="true" /> Added to cart
            </>
          ) : quote ? (
            'Add to quote request'
          ) : (
            'Add to Cart'
          )}
        </button>
        <button
          type="button"
          onClick={() => submit(true)}
          className="inline-flex h-12 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {quote ? 'Request a Quote' : 'Order Now'}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{added ? 'Item added to cart' : ''}</p>
      {added && (
        <Link href="/cart" className="text-sm font-medium text-primary underline underline-offset-4">
          View cart and checkout
        </Link>
      )}
    </form>
  )
}
