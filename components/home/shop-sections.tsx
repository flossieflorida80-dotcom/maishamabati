import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { ProductCard } from '@/components/products/product-card'
import { ProfileGlyph } from '@/components/site/profile-glyph'
import { COLOURS, PRODUCTS, UNIT_LABEL, getProduct, type Colour } from '@/lib/catalog'
import { formatKES } from '@/lib/site'
import { Reveal } from './reveal'
import { SectionHeading } from './section-heading'

export function FeaturedProducts() {
  const featured = PRODUCTS.filter((p) => p.featured)
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24" aria-labelledby="featured">
      <SectionHeading
        id="featured"
        eyebrow="Featured roofing"
        title="The profiles Kenya builds with."
        description="Our most-ordered roofing sheets, priced by gauge and cut to the length your roof needs."
        link={{ href: '/products', label: 'View all products' }}
      />
      <ul className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
        {featured.map((p, i) => (
          <li key={p.slug}>
            <Reveal delay={i * 0.06}>
              <ProductCard product={p} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}

const PROFILE_SHOWCASE = [
  'box-profile-mabati',
  'corrugated-mabati',
  'versatile-mabati',
  'romantile',
  'euro-tile',
  'zee-tile-mabati',
] as const

export function ShopByProfile() {
  return (
    <section className="bg-card py-16 md:py-24" aria-labelledby="profiles">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          id="profiles"
          eyebrow="Shop by profile"
          title="Choose the line your roof will draw."
          description="Each profile casts a different shadow and suits a different style of building. Compare them in cross-section."
        />
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
          {PROFILE_SHOWCASE.map((slug) => {
            const p = getProduct(slug)!
            return (
              <li key={slug} className="bg-card">
                <Link href={`/products/${slug}`} className="group flex h-full flex-col gap-5 p-4 transition-colors hover:bg-background md:p-6">
                  <ProfileGlyph profile={p.profile!} className="h-10 text-foreground transition-colors group-hover:text-primary md:h-12" />
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <h3 className="font-semibold md:text-lg">{p.name}</h3>
                      <p className="text-xs text-muted-foreground md:text-sm">{`From ${formatKES(Math.min(...Object.values(p.prices!)))} ${UNIT_LABEL[p.unit]}`}</p>
                    </div>
                    <ArrowUpRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

const SHOP_COLOURS: Colour[] = ['Red', 'Blue', 'Green', 'Brown', 'Grey', 'Black']

export function ShopByColourAndGauge() {
  const colourCount = (c: Colour) => PRODUCTS.filter((p) => p.colours.includes(c)).length
  const gaugeRange = (g: 28 | 30) => {
    const prices = PRODUCTS.filter((p) => p.unit === 'meter' && p.prices?.[g]).map((p) => p.prices![g]!)
    return { min: Math.min(...prices), max: Math.max(...prices), count: prices.length }
  }

  return (
    <section className="mx-auto grid max-w-7xl gap-12 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-2" aria-label="Shop by colour and gauge">
      <div>
        <SectionHeading id="colours" eyebrow="Shop by colour" title="Colour-coated for a lasting, high-gloss finish." />
        <ul className="grid grid-cols-3 gap-3">
          {SHOP_COLOURS.map((c) => (
            <li key={c}>
              <Link href={`/products?colour=${c}`} className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card">
                <span className="corrugation-dark block h-20 md:h-24" style={{ backgroundColor: COLOURS[c] }} aria-hidden="true" />
                <span className="flex items-center justify-between px-3 py-2.5 text-sm">
                  <span className="font-semibold">{c}</span>
                  <span className="text-xs text-muted-foreground">{colourCount(c)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <SectionHeading id="gauges" eyebrow="Shop by gauge" title="Match the steel thickness to the job." />
        <ul className="flex flex-col gap-3">
          {([28, 30] as const).map((g) => {
            const r = gaugeRange(g)
            return (
              <li key={g}>
                <Link href={`/products?gauge=${g}`} className="group flex items-center gap-5 rounded-lg border border-border bg-card p-5 transition-colors hover:border-foreground">
                  <span className="font-display text-5xl font-extrabold tabular-nums leading-none">{g}</span>
                  <span className="flex flex-1 flex-col gap-1">
                    <span className="font-semibold">{g === 28 ? 'Gauge 28 — heavier, stronger' : 'Gauge 30 — lighter, economical'}</span>
                    <span className="text-sm leading-relaxed text-muted-foreground">
                      {g === 28
                        ? 'Thicker steel for permanent homes, higher wind exposure and long service life.'
                        : 'A cost-effective choice for standard homes, extensions and outbuildings.'}
                    </span>
                    <span className="text-sm font-medium tabular-nums">{`${r.count} sheet profiles · ${formatKES(r.min)} – ${formatKES(r.max)} per meter`}</span>
                  </span>
                  <ArrowUpRight className="size-5 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function RangeSections() {
  const accessories = PRODUCTS.filter((p) => ['ridges-accessories', 'fasteners', 'rainwater'].includes(p.category))
  const steel = PRODUCTS.filter((p) => p.category === 'plain-sheets' || p.slug === 'stone-coated-roofing' || p.slug === 'dumuzaz-mabati')
  return (
    <>
      <section className="bg-card py-16 md:py-24" aria-labelledby="accessories">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <SectionHeading
            id="accessories"
            eyebrow="Accessories & finishing"
            title="Everything to finish the roof properly."
            description="Ridges, valley trays, flashings, fixings and gutters — colour-matched to your sheets."
            link={{ href: '/products?category=ridges-accessories', label: 'Shop accessories' }}
          />
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {accessories.slice(0, 8).map((p) => (
              <li key={p.slug}><ProductCard product={p} /></li>
            ))}
          </ul>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24" aria-labelledby="steel">
        <SectionHeading
          id="steel"
          eyebrow="Steel & building materials"
          title="Plain, Alu-Zinc and specialist roofing."
          description="Flat galvanized and Alu-Zinc steel for fabrication and cladding, plus budget and premium roofing options."
          link={{ href: '/products?category=plain-sheets', label: 'Shop steel' }}
        />
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {steel.map((p) => (
            <li key={p.slug}><ProductCard product={p} /></li>
          ))}
        </ul>
      </section>
    </>
  )
}
