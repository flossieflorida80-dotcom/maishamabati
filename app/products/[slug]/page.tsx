import { ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProductCard } from '@/components/products/product-card'
import { ProductConfigurator } from '@/components/products/product-configurator'
import { ProfileGlyph } from '@/components/site/profile-glyph'
import { PRODUCTS, UNIT_LABEL, categoryName, getProduct, priceRange, relatedProducts } from '@/lib/catalog'
import { formatKES, site } from '@/lib/site'

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const product = getProduct(slug)
  if (!product) return {}
  const range = priceRange(product)
  const price = range ? ` From ${formatKES(range.min)} ${UNIT_LABEL[product.unit]}.` : ''
  return {
    title: `${product.name} — Price & Order Online`,
    description: `${product.description}${price} Order ${product.name} from Maisha Mabati with delivery across Kenya.`,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { images: [{ url: product.image, alt: product.name }] },
  }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = getProduct(slug)
  if (!product) notFound()
  const range = priceRange(product)
  const related = relatedProducts(product)

  const specs: { label: string; value: string }[] = [
    { label: 'Category', value: categoryName(product.category) },
    { label: 'Colours', value: product.colours.length ? product.colours.join(', ') : 'Confirmed on quote' },
    { label: 'Gauges', value: product.gauges.length ? product.gauges.map((g) => `Gauge ${g}`).join(', ') : 'Confirmed on quote' },
    { label: 'Sold', value: UNIT_LABEL[product.unit].replace('per ', 'Per ') },
    {
      label: 'Size / length',
      value: product.requiresLength ? 'Cut to your required length (0.5 m – 15 m)' : 'Standard piece — specify quantity',
    },
    {
      label: 'Pricing',
      value: product.prices
        ? Object.entries(product.prices)
            .map(([g, p]) => `G${g}: ${formatKES(p as number)} ${UNIT_LABEL[product.unit]}`)
            .join(' · ')
        : 'Price on request',
    },
    { label: 'Applications', value: product.applications.join(', ') },
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: `${site.url}${product.image}`,
    brand: { '@type': 'Brand', name: site.name },
    category: categoryName(product.category),
    ...(range && {
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'KES',
        lowPrice: range.min,
        highPrice: range.max,
        availability: 'https://schema.org/InStock',
        url: `${site.url}/products/${product.slug}`,
      },
    }),
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 md:px-6 md:pt-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/" className="hover:text-foreground">Home</Link></li>
          <li aria-hidden="true"><ChevronRight className="size-3.5" /></li>
          <li><Link href={`/products?category=${product.category}`} className="hover:text-foreground">{categoryName(product.category)}</Link></li>
          <li aria-hidden="true"><ChevronRight className="size-3.5" /></li>
          <li aria-current="page" className="text-foreground">{product.name}</li>
        </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="flex flex-col gap-4">
          <div className="relative aspect-square overflow-hidden rounded-lg border border-border bg-muted">
            <Image src={product.image} alt={product.name} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          {product.profile && (
            <div className="flex items-center gap-4 rounded-lg border border-border bg-card px-4 py-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Profile</span>
              <ProfileGlyph profile={product.profile} className="h-8 text-foreground" />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <header className="flex flex-col gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{categoryName(product.category)}</p>
            <h1 className="text-3xl font-bold text-balance md:text-4xl">{product.name}</h1>
            <p className="leading-relaxed text-muted-foreground text-pretty">{product.details}</p>
            {range && (
              <p className="font-display text-xl font-bold tabular-nums">
                {range.min === range.max ? formatKES(range.min) : `${formatKES(range.min)} – ${formatKES(range.max)}`}
                <span className="ml-1 text-sm font-normal text-muted-foreground">{UNIT_LABEL[product.unit]}</span>
              </p>
            )}
          </header>
          <ProductConfigurator slug={product.slug} />
        </div>
      </div>

      <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_2fr]" aria-labelledby="specs">
        <h2 id="specs" className="text-2xl font-bold">Specifications</h2>
        <dl className="divide-y divide-border rounded-lg border border-border bg-card">
          {specs.map((s) => (
            <div key={s.label} className="grid grid-cols-[120px_1fr] gap-4 px-4 py-3 text-sm md:grid-cols-[180px_1fr]">
              <dt className="text-muted-foreground">{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {related.length > 0 && (
        <section className="mt-16" aria-labelledby="related">
          <h2 id="related" className="mb-6 text-2xl font-bold">Related products</h2>
          <ul className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
            {related.map((p) => (
              <li key={p.slug}><ProductCard product={p} /></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
