'use client'

import { CheckCircle2, Download, Loader2, Phone, Printer } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { loadOrder } from '@/lib/order-storage'
import { formatKES, site } from '@/lib/site'
import { Invoice } from './invoice'

const noop = () => () => {}

export function OrderConfirmation({ reference }: { reference: string }) {
  const ready = useSyncExternalStore(noop, () => true, () => false)
  const order = ready ? loadOrder(reference) : null
  const [downloading, setDownloading] = useState(false)
  const [pdfError, setPdfError] = useState(false)

  // Fire Google Ads conversion event when order confirmation page loads
  useEffect(() => {
    if (order) {
      // Check if this conversion has already been tracked for this order
      const conversionKey = `ga_conv_${order.reference}`
      const alreadyTracked = localStorage.getItem(conversionKey)
      
      if (!alreadyTracked) {
        // Fire conversion event
        if (typeof window !== 'undefined' && (window as any).gtag) {
          (window as any).gtag('event', 'conversion', {
            send_to: 'AW-18632450522',
            value: order.grandTotal,
            currency: 'KES',
            transaction_id: order.reference,
          })
          // Mark this conversion as tracked
          localStorage.setItem(conversionKey, 'true')
        }
      }
    }
  }, [order])

  if (!ready) return <div className="h-96 animate-pulse rounded-lg bg-muted" />

  if (!order) {
    return (
      <div className="rounded-lg border border-border bg-card p-10 text-center">
        <h1 className="text-2xl font-bold">Order not found on this device</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {`We couldn't find order ${reference} in this browser. If you submitted it, our sales team has received it — contact us with your reference for a copy of your invoice.`}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={`tel:${site.phones[0].tel}`} className="inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground">Call sales</a>
          <Link href="/products" className="inline-flex h-11 items-center rounded-md border border-input bg-card px-5 text-sm font-semibold">Continue shopping</Link>
        </div>
      </div>
    )
  }

  async function onDownload() {
    if (!order) return
    setDownloading(true)
    setPdfError(false)
    try {
      const { downloadInvoicePdf } = await import('./invoice-pdf')
      await downloadInvoicePdf(order)
    } catch {
      setPdfError(true)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="flex flex-col gap-10">
      <section className="grid gap-6 rounded-lg bg-ink p-6 text-ink-foreground md:grid-cols-[1fr_auto] md:items-end md:p-10 print:hidden" aria-labelledby="success-title">
        <div className="flex flex-col gap-3">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-ink-muted">
            <CheckCircle2 className="size-5 text-ink-foreground" aria-hidden="true" /> Order successfully submitted
          </p>
          <h1 id="success-title" className="text-3xl font-bold text-balance md:text-5xl">{`Thank you, ${order.customer.fullName.split(' ')[0]}.`}</h1>
          <p className="max-w-2xl leading-relaxed text-ink-muted text-pretty">
            Your order has been received and is awaiting company confirmation. Payment and delivery arrangements will be confirmed by the sales team.
          </p>
          <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <div><dt className="text-ink-muted">Order reference</dt><dd className="font-display text-lg font-bold">{order.reference}</dd></div>
            <div><dt className="text-ink-muted">Grand total</dt><dd className="font-display text-lg font-bold tabular-nums">{formatKES(order.grandTotal)}</dd></div>
            <div><dt className="text-ink-muted">Deliver to</dt><dd className="font-medium">{`${order.customer.town}, ${order.customer.county}`}</dd></div>
          </dl>
        </div>
        <div className="grid grid-cols-2 gap-3 md:flex md:flex-col">
          <button
            type="button"
            onClick={onDownload}
            disabled={downloading}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-70"
          >
            {downloading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Download className="size-4" aria-hidden="true" />}
            Download Invoice
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-ink-foreground/30 px-5 text-sm font-semibold hover:bg-ink-foreground/10"
          >
            <Printer className="size-4" aria-hidden="true" /> Print Invoice
          </button>
          <Link href="/products" className="inline-flex h-11 items-center justify-center rounded-md border border-ink-foreground/30 px-5 text-sm font-semibold hover:bg-ink-foreground/10">
            Continue Shopping
          </Link>
          <a href={`tel:${site.phones[0].tel}`} className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-ink-foreground/30 px-5 text-sm font-semibold hover:bg-ink-foreground/10">
            <Phone className="size-4" aria-hidden="true" /> Contact Support
          </a>
        </div>
        {pdfError && <p role="alert" className="text-sm md:col-span-2">The PDF could not be generated. Use Print Invoice and choose “Save as PDF”.</p>}
      </section>

      <section aria-labelledby="invoice-title" className="flex flex-col gap-4">
        <h2 id="invoice-title" className="text-xl font-bold print:hidden">Your invoice</h2>
        <Invoice order={order} />
      </section>
    </div>
  )
}
