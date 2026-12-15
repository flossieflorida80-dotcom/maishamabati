import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Catalogue } from '@/components/products/catalogue'
import { PRODUCTS } from '@/lib/catalog'

export const metadata: Metadata = {
  title: 'Roofing Sheets, Tiles & Accessories — Shop Online',
  description:
    'Browse the full Maisha Mabati range: box profile, corrugated, versatile and Dumuzaz mabati, Romantile, Euro and Zee tiles, plain sheets, ridges, valley trays, fasteners and gutters. Prices by gauge in KES.',
  alternates: { canonical: '/products' },
}

export default function ProductsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 md:px-6 md:pt-14">
      <header className="mb-8 flex flex-col gap-3 md:mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Catalogue</p>
        <h1 className="text-3xl font-bold text-balance md:text-5xl">Every sheet, tile and finishing piece.</h1>
        <p className="max-w-2xl leading-relaxed text-muted-foreground text-pretty">
          {`${PRODUCTS.length} products across roofing sheets, tile profiles, plain steel and accessories. Choose your colour and gauge, enter your sheet length, and we calculate the total instantly.`}
        </p>
      </header>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-lg bg-muted" />}>
        <Catalogue />
      </Suspense>
    </div>
  )
}
