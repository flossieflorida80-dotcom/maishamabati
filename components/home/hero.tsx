import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-ink text-ink-foreground" aria-labelledby="hero-title">
      <Image
        src="/images/hero-home.png"
        alt="Modern Kenyan family home finished with a red box profile steel roof"
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover object-[70%_center]"
      />
      <div className="absolute inset-0 -z-10 bg-ink/55 md:bg-transparent md:bg-[linear-gradient(90deg,var(--ink)_0%,color-mix(in_oklab,var(--ink)_75%,transparent)_40%,transparent_75%)]" aria-hidden="true" />
      <div className="mx-auto flex min-h-[78svh] max-w-7xl flex-col justify-end px-4 pb-14 pt-28 md:min-h-[86svh] md:justify-center md:px-6 md:pb-20">
        <div className="flex max-w-2xl flex-col gap-6">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink-muted">Roofing · Steel · Building materials</p>
          <h1 id="hero-title" className="text-4xl font-extrabold leading-[1.02] text-balance md:text-7xl">
            Build Your Vision. Shelter Your Future.
          </h1>
          <p className="max-w-lg text-base leading-relaxed text-ink-foreground/85 text-pretty md:text-lg">
            Premium roofing solutions, durable steel products, and quality building materials designed for every project.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/products" className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
              Explore Our Products <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link href="/products?category=roofing-sheets" className="inline-flex h-12 items-center justify-center rounded-md bg-ink-foreground px-6 text-sm font-semibold text-ink transition-colors hover:bg-ink-foreground/90">
              Order Now
            </Link>
            <Link href="/#contact" className="inline-flex h-12 items-center justify-center rounded-md border border-ink-foreground/40 px-6 text-sm font-semibold transition-colors hover:bg-ink-foreground/10">
              Get a Roofing Quote
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
