'use client'

import { Menu, Phone, ShoppingCart, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useCart } from '@/components/cart/cart-provider'
import { site } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Logo } from './logo'

const NAV = [
  { href: '/products', label: 'All Products' },
  { href: '/products?category=roofing-sheets', label: 'Roofing Sheets' },
  { href: '/products?category=tile-profiles', label: 'Tiles' },
  { href: '/products?category=ridges-accessories', label: 'Accessories' },
  { href: '/#solutions', label: 'Solutions' },
  { href: '/#contact', label: 'Contact' },
]

export function SiteHeader() {
  const { count } = useCart()
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => setOpen(false), [pathname])

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur print:hidden">
      <div className="hidden bg-ink text-ink-foreground md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-xs">
          <span className="text-ink-muted">KEBS standard roofing · Delivered countrywide</span>
          <a href={`tel:${site.phones[0].tel}`} className="inline-flex items-center gap-1.5 hover:text-ink-foreground">
            <Phone className="size-3.5" aria-hidden="true" />
            {site.phones[0].display}
          </a>
        </div>
      </div>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <Link href="/" aria-label="Maisha Mabati home">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-md px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/products"
            className="hidden h-10 items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:inline-flex"
          >
            Order Now
          </Link>
          <Link
            href="/cart"
            className="relative inline-flex size-10 items-center justify-center rounded-md border border-border bg-card transition-colors hover:bg-muted"
            aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
          >
            <ShoppingCart className="size-5" aria-hidden="true" />
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold leading-5 text-primary-foreground">
                {count}
              </span>
            )}
          </Link>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-md border border-border bg-card lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        aria-label="Mobile"
        className={cn('border-t border-border bg-background lg:hidden', open ? 'block' : 'hidden')}
      >
        <ul className="mx-auto flex max-w-7xl flex-col px-4 py-2">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="block border-b border-border py-3 text-base font-medium last:border-0">
                {item.label}
              </Link>
            </li>
          ))}
          <li className="py-3">
            <a href={`tel:${site.phones[0].tel}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="size-4" aria-hidden="true" /> {site.phones[0].display}
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}
