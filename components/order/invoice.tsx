import { LogoMark } from '@/components/site/logo'
import { UNIT_LABEL } from '@/lib/catalog'
import { INVOICE_TERMS, PROVISIONAL_NOTICE, type Order } from '@/lib/order-types'
import { formatKES, site } from '@/lib/site'

export function formatInvoiceDate(iso: string) {
  return new Date(iso).toLocaleString('en-KE', { timeZone: 'Africa/Nairobi', dateStyle: 'long', timeStyle: 'short' })
}

export function Invoice({ order }: { order: Order }) {
  const c = order.customer
  return (
    <article id="invoice" className="rounded-lg border border-border bg-card p-5 text-sm shadow-sm md:p-10" aria-label="Provisional invoice">
      <header className="flex flex-col gap-6 border-b-2 border-foreground pb-6 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <LogoMark className="h-9 w-12" />
          <div>
            <p className="font-display text-xl font-extrabold uppercase tracking-tight">{site.legalName}</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {site.address.line1}, {site.address.line2}
              <br />
              {site.address.postal}
              <br />
              {site.email} · {site.phones[0].display}
            </p>
          </div>
        </div>
        <div className="md:text-right">
          <p className="font-display text-2xl font-bold uppercase tracking-tight text-primary">Provisional Invoice</p>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 text-xs md:justify-end">
            <dt className="text-muted-foreground">Invoice no.</dt><dd className="font-semibold">{order.invoiceNumber}</dd>
            <dt className="text-muted-foreground">Order ref.</dt><dd className="font-semibold">{order.reference}</dd>
            <dt className="text-muted-foreground">Date</dt><dd>{formatInvoiceDate(order.createdAt)}</dd>
            <dt className="text-muted-foreground">Payment</dt><dd className="font-semibold">{order.paymentStatus}</dd>
          </dl>
        </div>
      </header>

      <section className="grid gap-4 py-6 md:grid-cols-2" aria-label="Customer details">
        <div>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Bill to</h3>
          <p className="font-semibold">{c.fullName}</p>
          <p>{c.phone}</p>
          <p className="break-all">{c.email}</p>
        </div>
        <div>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Deliver to</h3>
          <p>{c.address}</p>
          <p>{c.town}, {c.county} County</p>
          {c.instructions && <p className="text-muted-foreground">{`Note: ${c.instructions}`}</p>}
        </div>
      </section>

      <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
        <table className="w-full min-w-[640px] border-collapse text-left text-xs md:text-sm">
          <thead>
            <tr className="border-y border-border bg-muted">
              <th scope="col" className="px-2 py-2 font-semibold">Description</th>
              <th scope="col" className="px-2 py-2 font-semibold">Gauge</th>
              <th scope="col" className="px-2 py-2 font-semibold">Colour</th>
              <th scope="col" className="px-2 py-2 font-semibold">Length</th>
              <th scope="col" className="px-2 py-2 text-right font-semibold">Qty</th>
              <th scope="col" className="px-2 py-2 text-right font-semibold">Unit price</th>
              <th scope="col" className="px-2 py-2 text-right font-semibold">Line total</th>
            </tr>
          </thead>
          <tbody>
            {order.lines.map((l) => (
              <tr key={l.id} className="border-b border-border align-top">
                <td className="px-2 py-2.5">
                  <p className="font-medium">{l.name}</p>
                  {l.note && <p className="text-xs text-muted-foreground">{l.note}</p>}
                </td>
                <td className="px-2 py-2.5">{l.gauge ?? '—'}</td>
                <td className="px-2 py-2.5">{l.colour ?? '—'}</td>
                <td className="px-2 py-2.5">{l.length ? `${l.length} m` : '—'}</td>
                <td className="px-2 py-2.5 text-right tabular-nums">{l.quantity}</td>
                <td className="px-2 py-2.5 text-right tabular-nums">
                  {l.unitPrice !== null ? (
                    <>
                      {formatKES(l.unitPrice)}
                      <span className="block text-[10px] text-muted-foreground">{UNIT_LABEL[l.unit]}</span>
                    </>
                  ) : (
                    'Quote'
                  )}
                </td>
                <td className="px-2 py-2.5 text-right font-semibold tabular-nums">{l.lineTotal !== null ? formatKES(l.lineTotal) : 'Quote'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end pt-4">
        <dl className="grid w-full max-w-xs grid-cols-[1fr_auto] gap-x-6 gap-y-1.5">
          <dt className="text-muted-foreground">Subtotal</dt><dd className="text-right tabular-nums">{formatKES(order.subtotal)}</dd>
          <dt className="text-muted-foreground">Delivery</dt>
          <dd className="text-right tabular-nums">{order.deliveryFee !== null ? formatKES(order.deliveryFee) : 'To be confirmed'}</dd>
          <dt className="border-t-2 border-foreground pt-2 font-bold">Grand total</dt>
          <dd className="border-t-2 border-foreground pt-2 text-right font-display text-lg font-bold tabular-nums">{formatKES(order.grandTotal)}</dd>
        </dl>
      </div>

      <p className="mt-8 rounded-md border border-foreground p-3 text-[11px] font-semibold leading-relaxed tracking-wide">{PROVISIONAL_NOTICE}</p>

      <section className="mt-6" aria-label="Terms and conditions">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Terms &amp; conditions</h3>
        <ol className="list-decimal pl-4 text-xs leading-relaxed text-muted-foreground">
          {INVOICE_TERMS.map((t) => <li key={t}>{t}</li>)}
        </ol>
      </section>
    </article>
  )
}
