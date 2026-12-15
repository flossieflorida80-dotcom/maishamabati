import type { ProfileKey } from '@/lib/catalog'
import { cn } from '@/lib/utils'

// Cross-section line drawings of each roofing profile.
const PATHS: Record<ProfileKey, string> = {
  box: 'M0 30 H14 L20 10 H32 L38 30 H62 L68 10 H80 L86 30 H110 L116 10 H128 L134 30 H160',
  corrugated: 'M0 22 Q10 6 20 22 T40 22 T60 22 T80 22 T100 22 T120 22 T140 22 T160 22',
  versatile: 'M0 28 H24 L30 12 H44 L50 28 H58 L61 22 L64 28 H74 L80 12 H94 L100 28 H108 L111 22 L114 28 H124 L130 12 H144 L150 28 H160',
  tile: 'M0 30 L4 12 H36 L40 30 L44 12 H76 L80 30 L84 12 H116 L120 30 L124 12 H156 L160 30',
  roman: 'M0 28 C8 28 10 10 22 10 C34 10 34 28 40 28 C48 28 50 10 62 10 C74 10 74 28 80 28 C88 28 90 10 102 10 C114 10 114 28 120 28 C128 28 130 10 142 10 C154 10 154 28 160 28',
  zee: 'M0 30 L30 12 V30 L70 12 V30 L110 12 V30 L150 12 V30 H160',
  flat: 'M0 20 H160',
  ridge: 'M10 32 L80 8 L150 32',
  valley: 'M10 8 L80 32 L150 8',
}

export function ProfileGlyph({ profile, className }: { profile: ProfileKey; className?: string }) {
  return (
    <svg viewBox="0 0 160 40" aria-hidden="true" className={cn('h-10 w-full', className)} preserveAspectRatio="none">
      <path d={PATHS[profile]} fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  )
}
