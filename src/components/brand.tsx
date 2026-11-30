import * as React from 'react'
import { User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { useRecordPhoto } from '@/lib/photos'

export const BRAND_YELLOW = '#F2B82E'

/**
 * 时序食养 brand mark: a yellow rice bowl with chopsticks, drawn as one flat shape, with white lines cut into it.
 * The ring is "now", the long arc is the year turning through the 24 terms (and a horizon), the lower curves are
 * steam and a sprout. Below ~32px the inner lines merge, so a simplified cut (ring + arc) is used automatically.
 * `size` is the height; the mark is 6:5 wide.
 */
export function BrandMark({ size = 28, className, title, simple }: { size?: number; className?: string; title?: string; simple?: boolean }) {
  const Y = BRAND_YELLOW
  const line = { fill: 'none', stroke: '#fff', strokeWidth: simple ?? size < 32 ? 6 : 4.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  const small = simple ?? size < 32
  return (
    <svg viewBox="0 0 120 100" width={size * 1.2} height={size} className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d="M80 31 L97 7 M89 31 L106 7" stroke={Y} strokeWidth={small ? 6 : 4.6} strokeLinecap="round" />
      <path d="M10 34H110C109 62 94 82 75 86H45C26 82 11 62 10 34Z" fill={Y} />
      <path d="M36 90h48l-3.5 5h-41z" fill={Y} />
      {small ? (<>
        <circle cx="31" cy="52" r="6.5" {...line} />
        <path d="M52 34C52 48 62 56 76 57C88 58 99 54 107 47" {...line} />
      </>) : (<>
        <circle cx="31" cy="50" r="5.2" {...line} />
        <path d="M50 34C50 46 58 54 70 56C84 58 98 54 107 46" {...line} />
        <path d="M14 66C30 60 44 66 52 78" {...line} />
        <path d="M66 80C68 72 76 68 86 68" {...line} />
      </>)}
    </svg>
  )
}

/** App-icon tile: warm cream square with the bowl. Used where the mark needs its own ground (icons, sign-in). */
export function BrandTile({ size = 29, className }: { size?: number; className?: string }) {
  return (
    <span className={cn('grid shrink-0 place-items-center bg-[#FFF7E3]', className)} style={{ width: size, height: size, borderRadius: size * 0.26 }}>
      <BrandMark size={Math.round(size * 0.62)} />
    </span>
  )
}

/**
 * Logo lockup: the bowl with the 时序食养 wordmark in brush calligraphy beside it, centred on the bowl's middle.
 * The wordmark stays in Chinese in every language (it is the brand name); screen readers get the translated name.
 * `size` is the bowl height; the wordmark is set at ~0.52 of it so the mark leads.
 */
export function BrandLockup({ size = 27, className, tone = 'light', hideNameBelow }: { size?: number; className?: string; tone?: 'light' | 'dark'; hideNameBelow?: string }) {
  return (
    <span className={cn('inline-flex items-center', className)} style={{ gap: Math.round(size * 0.26) }} role="img" aria-label={tr("时序食养")}>
      <BrandMark size={size} className={cn('shrink-0', tone === 'light' && 'drop-shadow-[0_1px_4px_rgba(0,0,0,.35)]')} />
      <span aria-hidden className={cn('whitespace-nowrap font-callig leading-none', tone === 'light' ? 'text-white [text-shadow:0_1px_6px_rgba(0,0,0,.4)]' : 'text-ink', hideNameBelow)}
        style={{ fontSize: Math.round(size * 0.52), paddingTop: Math.round(size * 0.12) /* brush glyphs sit high; nudge to the bowl's optical centre */ }}>时序食养</span>
    </span>
  )
}

/** Round user avatar: the uploaded photo when signed in, otherwise the brand-style default. */
export function Avatar({ size = 32, className, ring }: { size?: number; className?: string; ring?: boolean }) {
  const user = useApp((s) => s.account.user)
  const signedIn = useApp((s) => s.account.status === 'user')
  const src = useRecordPhoto(user?.avatarKey, signedIn && !!user?.avatarKey)
  const initial = signedIn && user?.nickname ? [...user.nickname.trim()][0] : ''
  return (
    <span className={cn('relative grid shrink-0 place-items-center overflow-hidden rounded-full', src ? 'bg-fill' : 'bg-[rgb(var(--c-soft))] text-primary-700', ring && 'ring-2 ring-white/80', className)} style={{ width: size, height: size }}>
      {src ? <img src={src} alt="" className="h-full w-full object-cover" draggable={false} />
        : initial ? <span className="font-display font-bold leading-none" style={{ fontSize: size * 0.42 }}>{initial.toUpperCase()}</span>
        : <User style={{ width: size * 0.52, height: size * 0.52 }} aria-label={tr("默认头像")} />}
    </span>
  )
}
