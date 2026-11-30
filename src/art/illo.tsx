import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Brand illustrations for empty states, success and prompts, drawn in the logo's language:
 * flat brand-yellow shapes with white lines cut into them, round caps, no outlines, no gradients.
 * They replace the colourful emoji art used for decoration. Ingredient and dish artwork is not affected.
 */
const Y = '#F2B82E'
const W = '#fff'
const cut = { fill: 'none', stroke: W, strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const line = { fill: 'none', stroke: Y, strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const DRAW: Record<string, React.ReactNode> = {
  // clay pot with lid and rising steam
  pot: (<>
    <path d="M24 13c-2.5 3 2.5 5 0 8M32 10c-2.5 3 2.5 5 0 8M40 13c-2.5 3 2.5 5 0 8" {...line} strokeWidth={3} />
    <path d="M14 30h36v4c0 10-7 18-18 18S14 44 14 34z" fill={Y} />
    <rect x="11" y="25" width="42" height="6" rx="3" fill={Y} />
    <path d="M9 34h5M50 34h5" {...line} />
    <path d="M20 40c3 4 7 6 12 6" {...cut} />
  </>),
  // page-a-day calendar
  calendar: (<>
    <rect x="11" y="14" width="42" height="40" rx="9" fill={Y} />
    <path d="M22 9v9M42 9v9" {...line} />
    <path d="M12 25h40" {...cut} />
    <path d="M21 34h.01M32 34h.01M43 34h.01M21 44h.01M32 44h.01" {...cut} strokeWidth={4.2} />
  </>),
  heart: (<>
    <path d="M32 54S10 41 10 25c0-7 5-12 11.5-12 4.6 0 8.3 2.6 10.5 6.4C34.2 15.6 37.9 13 42.5 13 49 13 54 18 54 25c0 16-22 29-22 29z" fill={Y} />
    <path d="M18 25c0-3.5 2.5-6 6-6" {...cut} />
  </>),
  leaf: (<>
    <path d="M14 50C12 30 26 14 52 12c1 24-14 40-38 38z" fill={Y} />
    <path d="M18 46C27 36 36 28 46 20M28 36l-2-8M36 29l6 1" {...cut} />
  </>),
  search: (<>
    <circle cx="28" cy="28" r="16" fill={Y} />
    <circle cx="28" cy="28" r="8.5" {...cut} />
    <path d="M40 40l12 12" {...line} strokeWidth={6} />
  </>),
  check: (<>
    <circle cx="32" cy="32" r="22" fill={Y} />
    <path d="M22 33l7 7 14-15" {...cut} strokeWidth={4} />
  </>),
  basket: (<>
    <path d="M20 26c0-9 5-15 12-15s12 6 12 15" {...line} />
    <path d="M9 26h46l-5 22a6 6 0 0 1-6 5H20a6 6 0 0 1-6-5z" fill={Y} />
    <path d="M24 33v13M32 33v13M40 33v13" {...cut} />
  </>),
  // open book (culture, stories, "not found")
  book: (<>
    <path d="M32 18c-6-4-14-5-22-4v34c8-1 16 0 22 4z" fill={Y} />
    <path d="M32 18c6-4 14-5 22-4v34c-8-1-16 0-22 4z" fill={Y} />
    <path d="M32 18v34" stroke={W} strokeWidth={2.4} />
    <path d="M16 24c4-.4 8 0 11 1.5M16 31c4-.4 8 0 11 1.5M37 25.5c3-1.5 7-1.9 11-1.5M37 32.5c3-1.5 7-1.9 11-1.5" {...cut} strokeWidth={2.6} />
  </>),
  // the logo bowl with three sparks: a dish finished
  party: (<>
    <path d="M32 6v7M17 11l4 6M47 11l-4 6" {...line} strokeWidth={3.4} />
    <path d="M8 30h48c-1 13-10 21-19 22H27C18 51 9 43 8 30z" fill={Y} />
    <path d="M25 56h14" {...line} />
    <path d="M17 38c5 5 11 7 17 6" {...cut} />
  </>),
  clock: (<>
    <path d="M13 17l7-6M51 17l-7-6" {...line} />
    <circle cx="32" cy="34" r="20" fill={Y} />
    <path d="M32 24v10l7 5" {...cut} strokeWidth={3.6} />
  </>),
  // chef's hat (cooking preferences)
  chef: (<>
    <path d="M18 38c-6-1-9-6-8-11 1-6 7-9 12-7 1-6 6-10 10-10s9 4 10 10c5-2 11 1 12 7 1 5-2 10-8 11v12H18z" fill={Y} />
    <path d="M18 44h28" {...cut} />
    <path d="M26 30v6M32 28v8M38 30v6" {...cut} strokeWidth={2.8} />
  </>),
}

/** Which emoji art names the illustrations replace. */
export const ILLO_FOR: Record<string, string> = {
  cooking: 'pot', 'spiral-calendar': 'calendar', 'red-heart': 'heart', leaf: 'leaf', 'magnifying-glass-tilted-left': 'search',
  'check-mark-button': 'check', basket: 'basket', 'open-book': 'book', 'party-popper': 'party', 'alarm-clock': 'clock', 'woman-cook': 'chef',
}

export function Illo({ name, size = 64, className, alt }: { name: string; size?: number; className?: string; alt?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={cn('shrink-0', className)} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
      {DRAW[name]}
    </svg>
  )
}
