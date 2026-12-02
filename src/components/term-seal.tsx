import { TERMS } from '@/data/terms'

/** A solar term shown as a seal: its two-character name in the serif face (both characters, since 小雪/大雪 etc. share the second) on night blue (replaces the emoji term icons). */
export function TermSeal({ id, size = 44 }: { id: string; size?: number }) {
  const name = TERMS[id as keyof typeof TERMS]?.name ?? ''
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-night font-serif font-bold leading-none text-sun" style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.3)), letterSpacing: '-0.02em' }}>
      {name}
    </span>
  )
}
