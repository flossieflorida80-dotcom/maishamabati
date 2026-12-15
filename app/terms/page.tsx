import type { Metadata } from 'next'
import { INVOICE_TERMS, PROVISIONAL_NOTICE } from '@/lib/order-types'

export const metadata: Metadata = { title: 'Terms of Sale', alternates: { canonical: '/terms' } }

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 pb-24 pt-12 md:px-6">
      <h1 className="text-3xl font-bold md:text-4xl">Terms of sale</h1>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        These terms apply to orders submitted through this website. Submitting an order is a request to purchase; it becomes a confirmed sale only once our sales team confirms it with you.
      </p>
      <ol className="mt-8 flex list-decimal flex-col gap-3 pl-5 leading-relaxed">
        {INVOICE_TERMS.map((t) => <li key={t}>{t}</li>)}
        <li>Prices shown on the website may be updated from time to time. The price confirmed by the sales team applies to your order.</li>
      </ol>
      <p className="mt-8 rounded-md border border-foreground p-4 text-sm font-semibold leading-relaxed">{PROVISIONAL_NOTICE}</p>
    </article>
  )
}
