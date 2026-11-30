import * as React from 'react'
import { User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { useRecordPhoto } from '@/lib/photos'

/**
 * 时序食养 brand mark: one circle, read two ways.
 * The solid lower half is the bowl (the table, nourishment); the open arc above it is the year turning
 * through the 24 terms, and the dot where the arc breaks off is "now" on that cycle (also the sun).
 * Built from two geometric primitives so it stays legible down to 16px.
 */
export function BrandMark({ size = 28, className, title }: { size?: number; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d="M5 26h38a19 19 0 0 1-38 0z" fill="currentColor" />
      <path d="M10.5 21.5A14 14 0 0 1 35 12.5" fill="none" stroke="currentColor" strokeWidth="4.4" strokeLinecap="round" />
      <circle cx="38.2" cy="19.2" r="2.6" fill="currentColor" />
    </svg>
  )
}

/** App-icon tile: sun yellow with the mark in night. Used in the top bar and on the sign-in page. */
export function BrandTile({ size = 29, className }: { size?: number; className?: string }) {
  return (
    <span className={cn('grid shrink-0 place-items-center bg-sun text-night', className)} style={{ width: size, height: size, borderRadius: size * 0.28 }}>
      <BrandMark size={Math.round(size * 0.72)} />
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
