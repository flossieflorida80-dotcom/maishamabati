import Link from 'next/link'
import { CATEGORIES } from '@/lib/catalog'
import { site } from '@/lib/site'
import { Logo } from './logo'

export function SiteFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="bg-ink text-ink-foreground print:hidden">
      <div className="corrugation h-3 opacity-20" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 md:px-6 lg:grid-cols-4">
        <div className="flex flex-col gap-4">
          <Logo inverted />
          <p className="max-w-xs text-sm leading-relaxed text-ink-muted">
            Galvanized and colour-coated steel roofing sheets, tiles and accessories — durable, functional and made for Kenyan conditions.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider">Products</h2>
          <ul className="mt-4 flex flex-col gap-2 text-sm text-ink-muted">
            {CATEGORIES.map((c) => (
              <li key={c.key}>
                <Link href={`/products?category=${c.key}`} className="hover:text-ink-foreground">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider">Company</h2>
          <ul className="mt-4 flex flex-col gap-2 text-sm text-ink-muted">
            <li><Link href="/#why" className="hover:text-ink-foreground">Why Maisha Mabati</Link></li>
            <li><Link href="/#how-to-order" className="hover:text-ink-foreground">How to order</Link></li>
            <li><Link href="/#faq" className="hover:text-ink-foreground">FAQ</Link></li>
            <li><Link href="/terms" className="hover:text-ink-foreground">Terms of sale</Link></li>
            <li><Link href="/privacy" className="hover:text-ink-foreground">Privacy policy</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider">Reach us</h2>
          <address className="mt-4 flex flex-col gap-2 text-sm not-italic text-ink-muted">
            <a href={`mailto:${site.email}`} className="hover:text-ink-foreground">{site.email}</a>
            {site.phones.map((p) => (
              <a key={p.tel} href={`tel:${p.tel}`} className="hover:text-ink-foreground">
                {p.label}: {p.display}
              </a>
            ))}
            <span className="mt-2">{site.address.line1}</span>
            <span>{site.address.line2}</span>
            <span>{site.address.postal}</span>
          </address>
        </div>
      </div>
      <div className="border-t border-ink-foreground/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-ink-muted md:flex-row md:justify-between md:px-6">
          <p>{`© ${year} ${site.legalName}. All rights reserved.`}</p>
          <p>Prices in KES. All orders are subject to confirmation by our sales team.</p>
        </div>
      </div>
    </footer>
  )
}
