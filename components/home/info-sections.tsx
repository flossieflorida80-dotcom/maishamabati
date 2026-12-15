import { Mail, MapPin, Phone, ShieldCheck, Sun, Sparkles, Truck, Wrench, Layers } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { PRODUCTS, UNIT_LABEL } from '@/lib/catalog'
import { formatKES, site } from '@/lib/site'
import { Reveal } from './reveal'
import { SectionHeading } from './section-heading'

const BENEFITS = [
  { icon: ShieldCheck, title: 'KEBS standard quality', text: 'Roofing sheets made to Kenya Bureau of Standards requirements and backed by the Diamond Mark of Quality.' },
  { icon: Layers, title: 'High corrosion resistance', text: 'Galvanized and colour-coated steel that is rustproof and suited to all Kenyan atmospheric conditions.' },
  { icon: Sparkles, title: 'High gloss, scratch resistant', text: 'A bright, durable finish that keeps its modern appearance for years.' },
  { icon: Sun, title: 'Heat reflection', text: 'Coatings that help reflect heat, keeping interiors more comfortable.' },
]

export function WhyChoose() {
  return (
    <section id="why" className="bg-ink py-16 text-ink-foreground md:py-24" aria-labelledby="why-title">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 md:px-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="flex flex-col gap-5">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ink-muted">Why Maisha Mabati</p>
          <h2 id="why-title" className="text-3xl font-bold text-balance md:text-5xl">Steel that is made to outlast the weather.</h2>
          <p className="leading-relaxed text-ink-muted text-pretty">
            Maisha Mabati Mills was founded on the vision of Mr Narendra Raval EBS (Guru): to supply building and construction materials at affordable cost to Kenyans. Our sheets are durable, functional, strong and cost-effective — so families across the country can build to a better standard.
          </p>
          <p className="leading-relaxed text-ink-muted">
            Available in every gauge for low, medium and high-cost roofing, with a wide choice of colours, profiles and customised sizes — and available countrywide.
          </p>
        </div>
        <ul className="grid gap-px overflow-hidden rounded-lg bg-ink-foreground/10 sm:grid-cols-2">
          {BENEFITS.map((b, i) => (
            <li key={b.title} className="bg-ink">
              <Reveal delay={i * 0.06} className="flex h-full flex-col gap-3 p-6">
                <b.icon className="size-6 text-ink-foreground" aria-hidden="true" />
                <h3 className="text-lg font-semibold">{b.title}</h3>
                <p className="text-sm leading-relaxed text-ink-muted">{b.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const SOLUTIONS = [
  {
    title: 'Homes',
    image: '/images/solution-residential.png',
    alt: 'Kenyan bungalows with brown and grey tile-profile roofs',
    text: 'Romantile, Euro and Zee tiles for character; box profile for clean modern lines.',
    href: '/products?category=tile-profiles',
  },
  {
    title: 'Commercial',
    image: '/images/solution-commercial.png',
    alt: 'Commercial building with blue box profile roofing',
    text: 'Box profile and versatile sheets for shops, schools, churches and offices.',
    href: '/products/box-profile-mabati',
  },
  {
    title: 'Industrial',
    image: '/images/solution-industrial.png',
    alt: 'Warehouse clad in silver Alu-Zinc corrugated sheets',
    text: 'Alu-Zinc and corrugated sheets for warehouses, factories and farm structures.',
    href: '/products/maisha-alu-zinc-11-3',
  },
]

export function Solutions() {
  return (
    <section id="solutions" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 md:px-6 md:py-24" aria-labelledby="solutions-title">
      <SectionHeading
        id="solutions-title"
        eyebrow="Roofing solutions"
        title="From the family home to the factory floor."
        description="Every project has different demands. Here’s where each part of our range performs best."
      />
      <ul className="grid gap-5 md:grid-cols-3">
        {SOLUTIONS.map((s, i) => (
          <li key={s.title}>
            <Reveal delay={i * 0.08}>
              <Link href={s.href} className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src={s.image} alt={s.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                </div>
                <div className="flex flex-col gap-2 p-5">
                  <h3 className="text-xl font-bold">{s.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                </div>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Comparison() {
  const sheets = PRODUCTS.filter((p) => p.unit === 'meter' && p.prices)
  return (
    <section className="bg-card py-16 md:py-24" aria-labelledby="compare">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading
          id="compare"
          eyebrow="Compare products"
          title="Side-by-side pricing, by gauge."
          description="All prices are per meter of sheet length. Your line total = price per meter × sheet length × number of sheets."
        />
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">Roofing sheet price comparison by gauge</caption>
            <thead className="bg-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Product</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Gauge 28</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Gauge 30</th>
                <th scope="col" className="px-4 py-3 font-semibold">Colours</th>
                <th scope="col" className="px-4 py-3 font-semibold">Best for</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sheets.map((p) => (
                <tr key={p.slug} className="hover:bg-background">
                  <th scope="row" className="px-4 py-3 font-semibold">
                    <Link href={`/products/${p.slug}`} className="hover:underline">{p.name}</Link>
                  </th>
                  <td className="px-4 py-3 text-right tabular-nums">{p.prices?.[28] ? formatKES(p.prices[28]) : '—'}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{p.prices?.[30] ? formatKES(p.prices[30]) : '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.colours.join(', ')}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.applications[0]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">{`Prices in KES ${UNIT_LABEL.meter}. Ridges and valley trays are priced per piece.`}</p>
      </div>
    </section>
  )
}

const STEPS = [
  { title: 'Choose your products', text: 'Pick a profile, colour and gauge, then enter your sheet length and number of sheets.' },
  { title: 'Review your cart', text: 'Totals are calculated instantly. Add ridges, valley trays and accessories to complete the roof.' },
  { title: 'Submit your order', text: 'Enter your delivery details. No payment is taken online.' },
  { title: 'Get your invoice', text: 'Download or print your provisional invoice immediately. Our sales team confirms payment and delivery.' },
]

export function OrderingProcess() {
  return (
    <section id="how-to-order" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 md:px-6 md:py-24" aria-labelledby="process">
      <SectionHeading id="process" eyebrow="How to order" title="From measurement to delivery in four steps." />
      <ol className="grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex flex-col gap-3 bg-card p-6">
            <span className="font-display text-sm font-bold text-primary tabular-nums">{`Step ${i + 1}`}</span>
            <h3 className="text-lg font-semibold">{s.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{s.text}</p>
          </li>
        ))}
      </ol>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <div className="flex gap-4 rounded-lg border border-border bg-card p-6">
          <Truck className="size-6 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h3 className="font-semibold">Delivery countrywide</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Our products are available across Kenya. Delivery charges and schedules depend on your location and order size, and are confirmed by our sales team before dispatch.
            </p>
          </div>
        </div>
        <div className="flex gap-4 rounded-lg border border-border bg-card p-6">
          <Wrench className="size-6 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h3 className="font-semibold">Help with measurements</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Not sure how many sheets you need? Call our sales team with your roof dimensions and we’ll help you work out lengths, quantities and accessories.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

const FAQS = [
  {
    q: 'How is the price of roofing sheets calculated?',
    a: 'Roofing sheets are priced per meter. Your line total is the price per meter for your chosen gauge × the sheet length in meters × the number of sheets. Ridges and valley trays are priced per piece.',
  },
  {
    q: 'What is the difference between gauge 28 and gauge 30?',
    a: 'The lower the gauge number, the thicker the steel. Gauge 28 is heavier and stronger; gauge 30 is lighter and more economical.',
  },
  {
    q: 'Do I pay online?',
    a: 'No. You submit your order and receive a provisional invoice immediately. Our sales team then contacts you to confirm availability, delivery and payment terms.',
  },
  {
    q: 'How much is delivery?',
    a: 'Delivery depends on your location and the size of your order. The sales team will confirm the delivery charge with you before dispatch.',
  },
  {
    q: 'Can I order products that show "Request a quote"?',
    a: 'Yes. Add them to your cart with a note describing what you need. They are listed on your order as quote items and priced by our team before you are asked to pay.',
  },
  {
    q: 'Can sheets be cut to custom lengths?',
    a: 'Yes. Enter the exact length you need for each sheet when you add it to your cart.',
  },
]

export function Faq() {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }
  return (
    <section id="faq" className="bg-card py-16 md:py-24" aria-labelledby="faq-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 md:px-6 lg:grid-cols-[1fr_1.6fr]">
        <div className="self-start">
          <SectionHeading id="faq-title" eyebrow="FAQ" title="Questions, answered." />
        </div>
        <div className="divide-y divide-border border-y border-border">
          {FAQS.map((f) => (
            <details key={f.q} className="group py-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="text-xl leading-none text-muted-foreground transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="pb-5 leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 md:px-6 md:py-24" aria-labelledby="contact-title">
      <div className="grid gap-10 rounded-lg border border-border bg-card p-6 md:p-12 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">Get a roofing quote</p>
          <h2 id="contact-title" className="text-3xl font-bold text-balance md:text-4xl">Talk to our sales team.</h2>
          <p className="leading-relaxed text-muted-foreground text-pretty">
            Share your roof measurements, preferred profile and location. We’ll recommend the right sheets and accessories and send you a quote — or build your order online now.
          </p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <a href={`tel:${site.phones[0].tel}`} className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              <Phone className="size-4" aria-hidden="true" /> Call {site.phones[0].display}
            </a>
            <a href={`mailto:${site.email}?subject=Roofing%20quote%20request`} className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-input px-6 text-sm font-semibold hover:bg-muted">
              <Mail className="size-4" aria-hidden="true" /> Email for a quote
            </a>
          </div>
        </div>
        <dl className="grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Phone</dt>
            <dd className="mt-2 flex flex-col gap-1 text-sm">
              {site.phones.map((p) => (
                <a key={p.tel} href={`tel:${p.tel}`} className="hover:underline">{`${p.label}: ${p.display}`}</a>
              ))}
              {site.additionalPhones.map((p) => (
                <a key={p.tel} href={`tel:${p.tel}`} className="text-muted-foreground hover:underline">{p.display}</a>
              ))}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</dt>
            <dd className="mt-2 text-sm"><a href={`mailto:${site.email}`} className="hover:underline">{site.email}</a></dd>
            <dt className="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Head office</dt>
            <dd className="mt-2 text-sm leading-relaxed">
              <address className="not-italic">
                {site.legalName}<br />{site.address.line1}<br />{site.address.line2}<br />{site.address.postal}
              </address>
              <a href={site.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
                <MapPin className="size-4" aria-hidden="true" /> Open in Google Maps
              </a>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
