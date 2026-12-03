import * as React from 'react'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { trf } from '@/lib/i18n'

/**
 * V2 design-system pieces that are not already covered by ui/button (PrimaryButton, SecondaryButton)
 * and shell (FavButton = FavoriteButton, SectionHeader, GlassIconButton).
 */

/** SelectionChip: yellow while selected; `multi` chips can stay on together, single-select is handled by the parent. */
export function SelectionChip({ selected, onClick, children, icon, className, multi, disabled }: {
  selected: boolean; onClick: () => void; children: React.ReactNode; icon?: React.ReactNode; className?: string; multi?: boolean; disabled?: boolean
}) {
  return (
    <button type="button" role={multi ? 'checkbox' : 'radio'} aria-checked={selected} disabled={disabled} onClick={onClick}
      className={cn('press flex h-10 min-h-[44px] shrink-0 items-center gap-1.5 rounded-full text-subhead transition-colors disabled:opacity-40',
        icon ? 'pl-1.5 pr-3.5' : 'px-4',
        selected ? 'bg-action font-semibold text-on-action shadow-cta' : 'bg-card font-medium text-ink-2 shadow-card', className)}>
      {icon}{children}
    </button>
  )
}

/** IconButton: 44 × 44 pt touch target around a smaller visual. */
export function IconButton({ label, onClick, children, className, badge }: { label: string; onClick: () => void; children: React.ReactNode; className?: string; badge?: number }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={cn('press relative grid h-11 w-11 shrink-0 place-items-center rounded-full', className)}>
      {children}
      {!!badge && <span className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-action px-1 text-[10px] font-bold text-on-action ring-2 ring-card">{badge > 99 ? '99+' : badge}</span>}
    </button>
  )
}

/**
 * RatingStars: five stars with half-star support. Display only (recommendation scores), unless `onChange` is given
 * (review form), in which case each star is a button.
 */
export function RatingStars({ value, size = 14, onChange, label }: { value: number; size?: number; onChange?: (v: number) => void; label?: string }) {
  const v = Math.max(0, Math.min(5, Math.round(value * 2) / 2))
  const stars = [1, 2, 3, 4, 5].map((i) => {
    const fill = v >= i ? 1 : v >= i - 0.5 ? 0.5 : 0
    const icon = (
      <span className="relative inline-block" style={{ width: size, height: size }}>
        <Star className="absolute inset-0 text-muted" style={{ width: size, height: size }} strokeWidth={1.5} aria-hidden />
        {fill > 0 && (
          <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: fill === 1 ? size : size / 2 }}>
            <Star className="fill-star text-star" style={{ width: size, height: size }} strokeWidth={1.5} aria-hidden />
          </span>
        )}
      </span>
    )
    return onChange
      ? <button key={i} type="button" role="radio" aria-checked={v === i} aria-label={trf("{0} 星", i)} onClick={() => onChange(i)} className="press grid h-11 w-11 place-items-center">{icon}</button>
      : <span key={i}>{icon}</span>
  })
  return onChange
    ? <div role="radiogroup" aria-label={label} className="flex">{stars}</div>
    : <span role="img" aria-label={label ?? trf("{0} 星（满分 5 星）", v)} className="inline-flex items-center gap-px">{stars}</span>
}
