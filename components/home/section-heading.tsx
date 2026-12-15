import Link from 'next/link'
import { cn } from '@/lib/utils'

export function SectionHeading({
  eyebrow,
  title,
  description,
  id,
  link,
  inverted,
}: {
  eyebrow: string
  title: string
  description?: string
  id: string
  link?: { href: string; label: string }
  inverted?: boolean
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:mb-12 md:flex-row md:items-end md:justify-between">
      <div className="flex max-w-2xl flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">{eyebrow}</p>
        <h2 id={id} className="text-3xl font-bold text-balance md:text-4xl">{title}</h2>
        {description && (
          <p className={cn('leading-relaxed text-pretty', inverted ? 'text-ink-muted' : 'text-muted-foreground')}>{description}</p>
        )}
      </div>
      {link && (
        <Link href={link.href} className="shrink-0 text-sm font-semibold underline underline-offset-4">
          {link.label}
        </Link>
      )}
    </div>
  )
}
