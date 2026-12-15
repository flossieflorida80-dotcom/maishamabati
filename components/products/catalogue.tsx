'use client'

import { Search, SlidersHorizontal, X } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useMemo, useState } from 'react'
import { CATEGORIES, COLOURS, PRODUCTS, priceRange, type Colour } from '@/lib/catalog'
import { cn } from '@/lib/utils'
import { ProductCard } from './product-card'

const SORTS = [
  { key: 'popular', label: 'Most popular' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
  { key: 'name', label: 'Name A–Z' },
] as const

const ALL_COLOURS = Object.keys(COLOURS) as Colour[]

export function Catalogue() {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const [showFilters, setShowFilters] = useState(false)

  const query = params.get('q') ?? ''
  const category = params.get('category') ?? ''
  const gauge = params.get('gauge') ?? ''
  const colour = params.get('colour') ?? ''
  const sort = params.get('sort') ?? 'popular'

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString())
    if (value) next.set(key, value)
    else next.delete(key)
    router.replace(`${pathname}?${next.toString()}`, { scroll: false })
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = PRODUCTS.filter((p) => {
      if (q && !`${p.name} ${p.description}`.toLowerCase().includes(q)) return false
      if (category && p.category !== category) return false
      if (gauge && !p.gauges.includes(Number(gauge) as 28 | 30)) return false
      if (colour && !p.colours.includes(colour as Colour)) return false
      return true
    })
    const price = (p: (typeof PRODUCTS)[number]) => priceRange(p)?.min
    return list.sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name)
      if (sort === 'price-asc' || sort === 'price-desc') {
        const pa = price(a)
        const pb = price(b)
        if (pa === undefined && pb === undefined) return 0
        if (pa === undefined) return 1
        if (pb === undefined) return -1
        return sort === 'price-asc' ? pa - pb : pb - pa
      }
      return b.popularity - a.popularity
    })
  }, [query, category, gauge, colour, sort])

  const activeFilters = [category, gauge, colour].filter(Boolean).length

  const chip = (active: boolean) =>
    cn(
      'rounded-md border px-3 py-2 text-sm transition-colors',
      active ? 'border-foreground bg-foreground text-background' : 'border-border bg-card hover:bg-muted',
    )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            defaultValue={query}
            onChange={(e) => update('q', e.target.value)}
            placeholder="Search box profile, romantile, ridges…"
            className="h-11 w-full rounded-md border border-input bg-card pl-9 pr-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm"
          />
        </label>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            aria-controls="filters"
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md border border-input bg-card px-4 text-sm font-medium md:hidden"
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Filters{activeFilters ? ` (${activeFilters})` : ''}
          </button>
          <label className="flex-1 md:flex-none">
            <span className="sr-only">Sort products</span>
            <select
              value={sort}
              onChange={(e) => update('sort', e.target.value === 'popular' ? '' : e.target.value)}
              className="h-11 w-full rounded-md border border-input bg-card px-3 text-sm md:w-52"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <aside id="filters" className={cn('flex-col gap-6 md:flex', showFilters ? 'flex' : 'hidden')} aria-label="Filters">
          <fieldset>
            <legend className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Category</legend>
            <div className="flex flex-wrap gap-2 md:flex-col md:items-stretch">
              <button type="button" className={chip(!category)} aria-pressed={!category} onClick={() => update('category', '')}>
                All products
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  className={cn(chip(category === c.key), 'md:text-left')}
                  aria-pressed={category === c.key}
                  onClick={() => update('category', category === c.key ? '' : c.key)}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Gauge</legend>
            <div className="flex gap-2">
              {['28', '30'].map((g) => (
                <button key={g} type="button" className={chip(gauge === g)} aria-pressed={gauge === g} onClick={() => update('gauge', gauge === g ? '' : g)}>
                  Gauge {g}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Colour</legend>
            <div className="flex flex-wrap gap-2">
              {ALL_COLOURS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={colour === c}
                  aria-label={c}
                  title={c}
                  onClick={() => update('colour', colour === c ? '' : c)}
                  className={cn(
                    'size-9 rounded-full ring-1 ring-foreground/15 transition-shadow',
                    colour === c && 'ring-2 ring-foreground ring-offset-2 ring-offset-background',
                  )}
                  style={{ backgroundColor: COLOURS[c] }}
                />
              ))}
            </div>
          </fieldset>

          {activeFilters > 0 && (
            <button
              type="button"
              onClick={() => router.replace(query ? `${pathname}?q=${encodeURIComponent(query)}` : pathname, { scroll: false })}
              className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-primary"
            >
              <X className="size-4" aria-hidden="true" /> Clear filters
            </button>
          )}
        </aside>

        <section aria-live="polite" aria-label="Products">
          <p className="mb-4 text-sm text-muted-foreground">
            {results.length} {results.length === 1 ? 'product' : 'products'}
          </p>
          {results.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-3">
              {results.map((p, i) => (
                <li key={p.slug}>
                  <ProductCard product={p} priority={i < 4} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-card p-10 text-center">
              <p className="font-medium">No products match these filters.</p>
              <p className="mt-1 text-sm text-muted-foreground">Try a different colour or gauge, or clear the filters.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
