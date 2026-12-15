import Image from 'next/image'
import Link from 'next/link'
import { COLOURS, UNIT_LABEL, categoryName, priceRange, type Product } from '@/lib/catalog'
import { formatKES } from '@/lib/site'

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const range = priceRange(product)
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-muted">
        <Image
          src={product.image}
          alt={product.name}
          fill
          priority={priority}
          sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {!range && (
          <span className="absolute left-2 top-2 rounded bg-ink px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-foreground">
            Quote
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 md:p-4">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{categoryName(product.category)}</p>
        <h3 className="text-sm font-semibold leading-snug text-pretty md:text-base">
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        {product.colours.length > 0 && (
          <ul className="flex flex-wrap gap-1" aria-label="Available colours">
            {product.colours.map((c) => (
              <li key={c}>
                <span
                  className="block size-3.5 rounded-full ring-1 ring-foreground/15"
                  style={{ backgroundColor: COLOURS[c] }}
                  title={c}
                />
                <span className="sr-only">{c}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-2 gap-y-1 pt-2">
          {range ? (
            <p className="leading-tight">
              <span className="block text-[11px] text-muted-foreground">{range.min === range.max ? 'Price' : 'From'}</span>
              <span className="font-display text-base font-bold tabular-nums md:text-lg">{formatKES(range.min)}</span>
              <span className="text-xs text-muted-foreground"> {UNIT_LABEL[product.unit]}</span>
            </p>
          ) : (
            <p className="text-sm font-semibold text-primary">Request a quote</p>
          )}
          {product.gauges.length > 0 && (
            <p className="text-[11px] text-muted-foreground">G{product.gauges.join(' · G')}</p>
          )}
        </div>
      </div>
    </article>
  )
}
