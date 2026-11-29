import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Teach tailwind-merge the custom type scale so `text-caption` and `text-ink-3` don't collide.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['large-title', 'title-1', 'title-2', 'title-3', 'headline', 'body', 'callout', 'subhead', 'footnote', 'caption', 'micro'] }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
export const yuan = (n: number) => '¥' + (Math.round(n * 100) / 100).toFixed(n % 1 === 0 ? 0 : 2)
export const uid = () => Math.random().toString(36).slice(2, 10)

/** Search normalisation: full-width → half-width, accents/tone marks removed, case-insensitive, collapsed whitespace. */
export const norm = (s: string) => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim()
/** True when `hay` contains the (normalised) query. */
export const has = (hay: string | undefined | null, q: string) => !!hay && norm(hay).includes(norm(q))
