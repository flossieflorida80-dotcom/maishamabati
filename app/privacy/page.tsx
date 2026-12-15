import type { Metadata } from 'next'
import { site } from '@/lib/site'

export const metadata: Metadata = { title: 'Privacy Policy', alternates: { canonical: '/privacy' } }

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 pb-24 pt-12 leading-relaxed md:px-6">
      <h1 className="text-3xl font-bold md:text-4xl">Privacy policy</h1>
      <div className="mt-6 flex flex-col gap-4 text-muted-foreground">
        <p>
          When you submit an order we collect your name, phone number, email address and delivery details. We use this information only to process, confirm and deliver your order and to contact you about it.
        </p>
        <p>
          Your order details are sent securely to our sales team by email. Your cart and a copy of your submitted orders are stored in your own browser so you can view your invoice again; you can clear them at any time by clearing your browser data.
        </p>
        <p>We do not sell your personal information.</p>
        <p>
          {'For questions about your data, contact us at '}
          <a href={`mailto:${site.email}`} className="font-medium text-foreground underline">{site.email}</a>.
        </p>
      </div>
    </article>
  )
}
