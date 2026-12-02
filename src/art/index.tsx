import { Illo, ILLO_FOR } from './illo'
import { useId, useState } from 'react'
import { CUSTOM } from './custom'
import { cn } from '@/lib/utils'

const files = import.meta.glob('../assets/emoji/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const EMOJI: Record<string, string> = {}
for (const [p, url] of Object.entries(files)) EMOJI[p.split('/').pop()!.replace('.svg', '')] = url
const CUSTOM_URL: Record<string, string> = {}
for (const [k, s] of Object.entries(CUSTOM)) CUSTOM_URL[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)

/** Resolve an art key: Fluent emoji name, or `x:<name>` for custom art. */
export function artUrl(key: string): string {
  if (key.startsWith('x:')) return CUSTOM_URL[key.slice(2)] ?? EMOJI['jar']
  return EMOJI[key] ?? EMOJI['jar']
}

export function Art({ name, size = 28, className, alt = '' }: { name: string; size?: number; className?: string; alt?: string }) {
  // Decorative emoji art (empty states, success, prompts) is drawn as brand illustrations instead
  if (ILLO_FOR[name]) return <Illo name={ILLO_FOR[name]} size={size} className={className} alt={alt} />
  return <img src={artUrl(name)} width={size} height={size} alt={alt} draggable={false} className={cn('select-none', className)} style={{ width: size, height: size }} />
}

export type Vessel = 'bowl' | 'plate' | 'steamer' | 'pot' | 'cup' | 'board' | 'noodle'
export interface DishArt {
  v: Vessel
  items: string[]          // art keys, first = hero item
  liquid?: string          // soup / sauce colour
  accent?: string          // plate/bowl glaze accent
  photo?: string           // real photo; replaces the illustration when present
  tint?: string            // average photo colour: the placeholder while the photo loads
  photoTall?: string       // optional portrait (4:5) photo for tall card slots, where a landscape shot would clip the plate
}

/* Item layouts inside the vessel (x, y, size) in a 160×120 scene, hero item first. */
const PILES: [number, number, number][][] = [
  [[80, 58, 46]],
  [[70, 58, 42], [96, 62, 34]],
  [[80, 54, 40], [58, 66, 30], [102, 66, 30]],
  [[80, 52, 36], [58, 64, 28], [102, 64, 28], [80, 72, 24]],
  [[80, 50, 34], [57, 60, 26], [103, 60, 26], [68, 74, 22], [94, 74, 22]],
  [[80, 50, 32], [56, 58, 24], [104, 58, 24], [64, 74, 21], [96, 74, 21], [80, 66, 20]],
]

/**
 * A plated dish rendered as one responsive SVG scene: vessel, sauce/broth, a pile of 3D ingredient
 * art, rim highlights and steam. Stands in for food photography (no photo hosting available).
 */
export function Dish({
  art, bg = 'none', className, steam = true, rounded, tall, style, 'data-morph': morph,
}: { art: DishArt; bg?: 'none' | 'night' | 'soft' | 'warm'; className?: string; steam?: boolean; rounded?: string; tall?: boolean; style?: React.CSSProperties; 'data-morph'?: boolean }) {
  const uid = useId().replace(/:/g, '')
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  if (art.photo && !failed) {
    return (
      <div data-morph-target={morph || undefined} className={cn('relative overflow-hidden', !art.tint && 'bg-night-2', rounded, className)} style={{ ...style, backgroundColor: art.tint }}>
        <img src={(tall && art.photoTall) || art.photo} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} onLoad={() => setLoaded(true)}
          ref={(el) => { if (el?.complete && el.naturalWidth && !loaded) setLoaded(true) }}
          className={cn('food-grade absolute inset-0 h-full w-full object-cover transition-opacity duration-300', loaded ? 'opacity-100' : 'opacity-0')} draggable={false} />
        {bg === 'night' && <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night-deep/35 to-transparent" />}
      </div>
    )
  }
  const id = (s: string) => `${s}${uid}`
  const items = art.items.slice(0, 6)
  const pile = PILES[items.length - 1] ?? PILES[0]
  const liquid = art.liquid ?? '#F2C46B'
  const accent = art.accent ?? 'rgb(var(--c-primary))'
  const isBowl = art.v === 'bowl' || art.v === 'pot' || art.v === 'noodle'
  return (
    <div className={cn('relative overflow-hidden', rounded, className)}>
      <svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="img" aria-hidden>
        <defs>
          <radialGradient id={id('bg')} cx="55%" cy="38%" r="80%">
            {bg === 'night' ? (<><stop offset="0" stopColor="rgb(var(--c-glow))" /><stop offset=".55" stopColor="rgb(var(--c-night-2))" /><stop offset="1" stopColor="rgb(var(--c-deep))" /></>)
              : bg === 'soft' ? (<><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="rgb(var(--c-mist))" /></>)
              : bg === 'warm' ? (<><stop offset="0" stopColor="#FFF8E6" /><stop offset="1" stopColor="#F6E7C8" /></>)
              : (<><stop offset="0" stopColor="#ffffff" stopOpacity="0" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" /></>)}
          </radialGradient>
          <radialGradient id={id('liq')} cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".25" stopColor={liquid} /><stop offset="1" stopColor={liquid} stopOpacity=".85" />
          </radialGradient>
          <linearGradient id={id('cer')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" /><stop offset=".6" stopColor="rgb(var(--c-fill))" /><stop offset="1" stopColor="rgb(var(--c-muted))" />
          </linearGradient>
          <linearGradient id={id('pot')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6B3F2A" /><stop offset="1" stopColor="#2E1A12" />
          </linearGradient>
          <linearGradient id={id('bam')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E9C27A" /><stop offset="1" stopColor="#A7742F" />
          </linearGradient>
          <linearGradient id={id('wood')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#C68C52" /><stop offset="1" stopColor="#8E5A2C" />
          </linearGradient>
          <radialGradient id={id('sh')} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="rgb(var(--c-deep))" stopOpacity={bg === 'night' ? '.55' : '.22'} /><stop offset="1" stopColor="rgb(var(--c-deep))" stopOpacity="0" />
          </radialGradient>
          <clipPath id={id('in')}><ellipse cx="80" cy="62" rx="48" ry="18" /></clipPath>
        </defs>
        <rect width="160" height="120" fill={`url(#${id('bg')})`} />
        {bg === 'night' && (
          <g opacity=".9">
            <circle cx="128" cy="22" r="1.2" fill="#FFC72C" /><circle cx="30" cy="30" r="1" fill="#fff" opacity=".6" />
            <circle cx="140" cy="70" r=".9" fill="#FFC72C" opacity=".8" /><circle cx="20" cy="84" r="1.1" fill="#FFC72C" opacity=".6" />
            <path d="M118 14l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#FFC72C" opacity=".85" />
          </g>
        )}
        <ellipse cx="80" cy="98" rx="62" ry="9" fill={`url(#${id('sh')})`} />

        {art.v === 'plate' && (
          <g>
            <ellipse cx="80" cy="72" rx="64" ry="23" fill="rgb(var(--c-muted))" />
            <ellipse cx="80" cy="70" rx="64" ry="23" fill={`url(#${id('cer')})`} />
            <ellipse cx="80" cy="70" rx="58" ry="20" fill="none" stroke={accent} strokeOpacity=".35" strokeWidth="1.2" />
            <ellipse cx="80" cy="71" rx="44" ry="14" fill="rgb(var(--c-fill))" />
            {art.liquid && <ellipse cx="80" cy="70" rx="38" ry="11" fill={`url(#${id('liq')})`} opacity=".9" />}
          </g>
        )}
        {art.v === 'board' && (
          <g>
            <rect x="18" y="56" width="124" height="34" rx="16" fill="#7A4A22" />
            <rect x="18" y="52" width="124" height="34" rx="16" fill={`url(#${id('wood')})`} />
            <path d="M30 62h90M34 72h80" stroke="#fff" strokeOpacity=".18" strokeWidth="1.2" />
          </g>
        )}
        {art.v === 'steamer' && (
          <g>
            <path d="M24 66h112v18c0 8-25 14-56 14s-56-6-56-14z" fill={`url(#${id('bam')})`} />
            {[0, 1, 2, 3].map((i) => <path key={i} d={`M24 ${72 + i * 6}c10 5 30 8 56 8s46-3 56-8`} stroke="#8C5F24" strokeOpacity=".45" fill="none" strokeWidth=".8" />)}
            <ellipse cx="80" cy="66" rx="56" ry="17" fill="#F4DCA4" />
            <ellipse cx="80" cy="66" rx="49" ry="13.5" fill="#E6F2DC" />
            <ellipse cx="80" cy="66" rx="56" ry="17" fill="none" stroke="#B98A3E" strokeWidth="2" />
          </g>
        )}
        {art.v === 'cup' && (
          <g>
            <path d="M52 38h56l-6 52c-1 6-7 10-22 10s-21-4-22-10z" fill="#fff" fillOpacity=".55" stroke="#fff" strokeOpacity=".9" />
            <path d="M55 58h50l-3.6 31c-1 5-6 8-21.4 8s-20.4-3-21.4-8z" fill={liquid} />
            <path d="M54 48h52l-1 10H55z" fill="#fff" fillOpacity=".9" />
            <ellipse cx="80" cy="38" rx="28" ry="5" fill="#fff" fillOpacity=".6" stroke="#fff" />
            <path d="M60 44l4 46" stroke="#fff" strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
        {isBowl && (
          <g>
            <path d="M30 62c0 22 22 36 50 36s50-14 50-36z" fill={art.v === 'pot' ? `url(#${id('pot')})` : `url(#${id('cer')})`} />
            {art.v !== 'pot' && <path d="M34 74c8 13 25 20 46 20s38-7 46-20" fill="none" stroke={accent} strokeOpacity=".55" strokeWidth="2.2" />}
            {art.v === 'pot' && (<><rect x="20" y="58" width="12" height="6" rx="3" fill="#4A2A1C" /><rect x="128" y="58" width="12" height="6" rx="3" fill="#4A2A1C" /></>)}
            <ellipse cx="80" cy="62" rx="50" ry="19" fill={art.v === 'pot' ? '#3B2218' : 'rgb(var(--c-fill))'} />
            <ellipse cx="80" cy="62" rx="48" ry="18" fill={`url(#${id('liq')})`} />
          </g>
        )}

        <g clipPath={isBowl ? `url(#${id('in')})` : undefined}>
          {items.map((k, i) => {
            const [x, y, s] = pile[i]
            const yy = isBowl ? y + 4 : art.v === 'cup' ? y - 22 : art.v === 'board' ? y + 6 : y + 2
            return <image key={i} href={artUrl(k)} x={x - s / 2} y={yy - s / 2 - (isBowl ? 0 : 6)} width={s} height={s} />
          })}
        </g>
        {isBowl && art.v === 'noodle' && (
          <path d="M44 60c6-4 10 4 16 0s10 4 16 0 10 4 16 0 10 4 16 0" stroke="#F6D58C" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        )}
        {isBowl && <ellipse cx="80" cy="62" rx="50" ry="19" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="1.6" />}
        {isBowl && <path d="M38 60c4-8 14-13 26-15" stroke="#fff" strokeOpacity=".6" strokeWidth="1.6" fill="none" strokeLinecap="round" />}
        {steam && (isBowl || art.v === 'steamer') && (
          <g className="steam" stroke="#fff" strokeOpacity=".65" strokeWidth="2" fill="none" strokeLinecap="round">
            <path d="M66 36c-4-6 4-8 0-14"><animate attributeName="stroke-opacity" values="0;.7;0" dur="3s" repeatCount="indefinite" /></path>
            <path d="M82 32c-4-6 4-8 0-14"><animate attributeName="stroke-opacity" values="0;.7;0" dur="3s" begin="1s" repeatCount="indefinite" /></path>
            <path d="M98 36c-4-6 4-8 0-14"><animate attributeName="stroke-opacity" values="0;.7;0" dur="3s" begin="2s" repeatCount="indefinite" /></path>
          </g>
        )}
      </svg>
    </div>
  )
}

/** Ingredient image: the photo when there is one (cropped to fill), otherwise the 3D illustration. */
/** `decorative`: the name is already shown as text next to the image, so screen readers skip the image. */
export function IngImg({ ing, size, className, fill, decorative }: { ing: { art: string; photo?: string; name: string; tint?: string }; size: number; className?: string; fill?: boolean; decorative?: boolean }) {
  const [failed, setFailed] = useState(false)
  if (ing.photo && !failed) {
    return <img src={ing.photo} alt={decorative ? '' : ing.name} loading="lazy" decoding="async" onError={() => setFailed(true)} draggable={false}
      className={cn('food-grade select-none object-cover', fill ? 'absolute inset-0 h-full w-full' : 'rounded-[10px]', className)} style={{ backgroundColor: ing.tint, ...(fill ? {} : { width: size, height: size }) }} />
  }
  return <Art name={ing.art} size={size} alt={decorative ? '' : ing.name} className={className} />
}
