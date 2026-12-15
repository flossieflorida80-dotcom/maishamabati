'use client'

import { Loader2, Lock } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { cloneElement, useRef, useState } from 'react'
import { useCart } from '@/components/cart/cart-provider'
import { UNIT_LABEL } from '@/lib/catalog'
import { saveOrder } from '@/lib/order-storage'
import type { Order, OrderCustomer } from '@/lib/order-types'
import { summarise } from '@/lib/pricing'
import { KENYAN_COUNTIES, formatKES, site } from '@/lib/site'
import { cn } from '@/lib/utils'

type Errors = Partial<Record<keyof OrderCustomer, string>>

const PHONE_RE = /^(\+?254|0)[17]\d{8}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(c: OrderCustomer): Errors {
  const e: Errors = {}
  if (c.fullName.trim().length < 2) e.fullName = 'Enter your full name.'
  if (!PHONE_RE.test(c.phone.replace(/[\s-]/g, ''))) e.phone = 'Enter a valid Kenyan phone number, e.g. 0712 345 678.'
  if (!EMAIL_RE.test(c.email.trim())) e.email = 'Enter a valid email address.'
  if (!c.county) e.county = 'Select your county.'
  if (c.town.trim().length < 2) e.town = 'Enter your town or delivery location.'
  if (c.address.trim().length < 5) e.address = 'Describe the delivery address or site.'
  return e
}

const EMPTY: OrderCustomer = { fullName: '', phone: '', email: '', county: '', town: '', address: '', instructions: '' }

export function CheckoutForm({ deliveryFee }: { deliveryFee: number | null }) {
  const { lines, priced, ready, clear } = useCart()
  const router = useRouter()
  const [customer, setCustomer] = useState<OrderCustomer>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const idempotencyKey = useRef<string>('')
  const formRef = useRef<HTMLFormElement>(null)

  if (!ready) return <div className="h-96 animate-pulse rounded-lg bg-muted" />

  if (priced.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-card p-12 text-center">
        <p className="text-lg font-semibold">Your cart is empty.</p>
        <Link href="/products" className="mt-6 inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground">
          Browse products
        </Link>
      </div>
    )
  }

  const totals = summarise(priced, deliveryFee)

  const set = (key: keyof OrderCustomer) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setCustomer((c) => ({ ...c, [key]: e.target.value }))
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (submitting) return
    setServerError(null)
    const found = validate(customer)
    setErrors(found)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }

    if (!idempotencyKey.current) idempotencyKey.current = crypto.randomUUID()
    setSubmitting(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idempotencyKey: idempotencyKey.current, customer, items: lines }),
      })
      const data = (await res.json().catch(() => ({}))) as { order?: Order; error?: string; fieldErrors?: Record<string, string> }
      if (!res.ok || !data.order) {
        if (data.fieldErrors) {
          const mapped: Errors = {}
          for (const [k, v] of Object.entries(data.fieldErrors)) {
            const field = k.replace('customer.', '') as keyof OrderCustomer
            if (field in EMPTY) mapped[field] = v
          }
          setErrors(mapped)
        }
        setServerError(data.error || 'Your order could not be submitted. Please try again.')
        if (res.status !== 409) idempotencyKey.current = ''
        setSubmitting(false)
        return
      }
      saveOrder(data.order)
      clear()
      router.push(`/order/${encodeURIComponent(data.order.reference)}`)
    } catch {
      setServerError('Network error — your order was not submitted. Please check your connection and try again.')
      setSubmitting(false)
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-8 lg:grid-cols-[1fr_400px]">
      <div className="flex flex-col gap-8">
        <fieldset className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 md:p-6">
          <legend className="sr-only">Your details</legend>
          <h2 className="text-lg font-bold">Your details</h2>
          <Field label="Full name" name="fullName" error={errors.fullName}>
            <input name="fullName" id="fullName" autoComplete="name" value={customer.fullName} onChange={set('fullName')} maxLength={100} />
          </Field>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Phone number" name="phone" error={errors.phone}>
              <input name="phone" id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" value={customer.phone} onChange={set('phone')} maxLength={20} />
            </Field>
            <Field label="Email address" name="email" error={errors.email}>
              <input name="email" id="email" type="email" inputMode="email" autoComplete="email" value={customer.email} onChange={set('email')} maxLength={160} />
            </Field>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 md:p-6">
          <legend className="sr-only">Delivery</legend>
          <h2 className="text-lg font-bold">Delivery</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="County" name="county" error={errors.county}>
              <select name="county" id="county" value={customer.county} onChange={set('county')}>
                <option value="">Select county</option>
                {KENYAN_COUNTIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Town or delivery location" name="town" error={errors.town}>
              <input name="town" id="town" autoComplete="address-level2" value={customer.town} onChange={set('town')} maxLength={100} />
            </Field>
          </div>
          <Field label="Delivery address or site details" name="address" error={errors.address}>
            <textarea name="address" id="address" rows={3} autoComplete="street-address" placeholder="Estate, road, plot number or nearby landmark" value={customer.address} onChange={set('address')} maxLength={400} />
          </Field>
          <Field label="Additional instructions (optional)" name="instructions">
            <textarea name="instructions" id="instructions" rows={2} value={customer.instructions} onChange={set('instructions')} maxLength={1000} />
          </Field>
        </fieldset>
      </div>

      <aside className="flex h-fit flex-col gap-4 rounded-lg border border-border bg-card p-5 lg:sticky lg:top-28" aria-label="Order summary">
        <h2 className="text-lg font-bold">Order summary</h2>
        <ul className="flex flex-col divide-y divide-border text-sm">
          {priced.map((l) => (
            <li key={l.id} className="flex justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="font-medium">{l.name}</p>
                <p className="text-xs text-muted-foreground">
                  {[l.colour, l.gauge ? `G${l.gauge}` : null, l.length ? `${l.length} m` : null, `Qty ${l.quantity}`].filter(Boolean).join(' · ')}
                </p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {l.unitPrice !== null ? `${formatKES(l.unitPrice)} ${UNIT_LABEL[l.unit]}` : 'Price on request'}
                </p>
              </div>
              <p className="shrink-0 font-semibold tabular-nums">{l.lineTotal !== null ? formatKES(l.lineTotal) : 'Quote'}</p>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-2 border-t border-border pt-3 text-sm">
          <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="tabular-nums">{formatKES(totals.subtotal)}</dd></div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Delivery</dt>
            <dd className="tabular-nums">{totals.deliveryFee !== null ? formatKES(totals.deliveryFee) : 'Subject to confirmation'}</dd>
          </div>
          <div className="flex items-baseline justify-between pt-2">
            <dt className="font-semibold">Grand total</dt>
            <dd className="font-display text-2xl font-bold tabular-nums">{formatKES(totals.grandTotal)}</dd>
          </div>
        </dl>

        {serverError && (
          <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
            <p>{serverError}</p>
            <p className="mt-1 text-foreground">
              {'Call '}
              <a className="font-semibold underline" href={`tel:${site.phones[0].tel}`}>{site.phones[0].display}</a>
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-70"
        >
          {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Lock className="size-4" aria-hidden="true" />}
          {submitting ? 'Submitting order…' : 'Submit Order'}
        </button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          No payment is taken online. Our sales team will confirm availability, delivery and payment terms after you submit.
        </p>
      </aside>
    </form>
  )
}

function Field({ label, name, error, children }: { label: string; name: string; error?: string; children: React.ReactElement<Record<string, unknown>> }) {
  const errorId = `${name}-error`
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium">{label}</label>
      <div
        className={cn(
          '[&>*]:w-full [&>*]:rounded-md [&>*]:border [&>*]:bg-background [&>*]:px-3 [&>*]:text-base [&>*]:outline-none md:[&>*]:text-sm [&>input]:h-11 [&>select]:h-11 [&>textarea]:py-2 [&>*:focus-visible]:ring-2 [&>*:focus-visible]:ring-ring',
          error ? '[&>*]:border-destructive' : '[&>*]:border-input',
        )}
      >
        {cloneElement(children, { 'aria-invalid': !!error, 'aria-describedby': error ? errorId : undefined })}
      </div>
      {error && <p id={errorId} className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  )
}
