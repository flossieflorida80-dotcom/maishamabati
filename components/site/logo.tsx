import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 28" aria-hidden="true" className={cn('h-7 w-10', className)}>
      <path d="M2 18 L20 4 L38 18" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="miter" />
      <path d="M8 25 L20 15.5 L32 25" fill="none" stroke="var(--primary)" strokeWidth="4" strokeLinejoin="miter" />
    </svg>
  )
}

export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark className={inverted ? 'text-ink-foreground' : 'text-foreground'} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-extrabold uppercase tracking-tight">Maisha Mabati</span>
        <span className={cn('text-[10px] font-medium uppercase tracking-[0.22em]', inverted ? 'text-ink-muted' : 'text-muted-foreground')}>
          Mabati for life
        </span>
      </span>
    </span>
  )
}
