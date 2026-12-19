import { tr, trf, isEn, tSoft } from '@/lib/i18n'
import * as React from 'react'
import { ChevronLeft, Heart, Plus, Minus, Clock, ChefHat, Users, Check, X, Signal, Wifi, BatteryFull } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useApp } from '@/store/app'
import { Dish, Art, IngImg } from '@/art'
import { RECIPE, totalTime, DIFF, type Recipe } from '@/data/recipes'
import { morphTo } from '@/lib/morph'
import { DEMO_NOW } from '@/data/misc'
import { INGREDIENTS } from '@/data/ingredients'

/* ---------- Status bar (device preview only) ---------- */
export function StatusBar({ light }: { light?: boolean }) {
  return (
    <div className={cn('status-bar pointer-events-none absolute inset-x-0 top-0 z-[70] flex h-[54px] items-center transition-colors duration-200 justify-between px-8 pt-1.5 text-headline font-semibold', light ? 'text-white' : 'text-ink')}>
      <span className="w-[54px] text-center tracking-tight">9:41</span>
      <span className="flex items-center gap-1.5"><Signal className="h-4 w-4" strokeWidth={2.6} /><Wifi className="h-4 w-4" strokeWidth={2.6} /><BatteryFull className="h-[18px] w-6" strokeWidth={2} /></span>
    </div>
  )
}

/* ---------- Page scaffolding ---------- */
export const PageCtx = React.createContext<{ scrolled: boolean }>({ scrolled: false })

export function Page({ children, className, tabBar = true, bottom, bg = 'bg-bg', onScroll, innerRef }: {
  children: React.ReactNode; className?: string; tabBar?: boolean; bottom?: React.ReactNode; bg?: string
  onScroll?: (y: number) => void; innerRef?: React.Ref<HTMLDivElement>
}) {
  const [scrolled, setScrolled] = React.useState(false)
  return (
    <PageCtx.Provider value={{ scrolled }}>
      <div className={cn('absolute inset-0 flex flex-col', bg)}>
        <main
          ref={innerRef}
          data-scroll
          className={cn('no-scrollbar relative min-h-0 flex-1 overflow-y-auto overscroll-contain', className)}
          onScroll={(e) => { const y = (e.target as HTMLDivElement).scrollTop; setScrolled(y > 8); onScroll?.(y) }}
        >
          {children}
          <div style={{ height: `calc(${tabBar ? 'var(--bar-space)' : '24px'} + ${bottom ? 84 : 0}px)` }} />
        </main>
        {bottom && (
          <div className={cn('absolute inset-x-0 z-30 px-gutter', tabBar ? 'bottom-[var(--bar-offset)]' : 'bottom-0 pb-[calc(var(--safe-bottom)+6px)]')}>
            {bottom}
          </div>
        )}
      </div>
    </PageCtx.Provider>
  )
}

/** Detail navigation bar: glass back chip, title fades in after scrolling, trailing actions. */
export function NavBar({ title, right, onBack, overlay, light, subtitle }: {
  title?: React.ReactNode; right?: React.ReactNode; onBack?: () => void; overlay?: boolean; light?: boolean; subtitle?: React.ReactNode
}) {
  const pop = useApp((s) => s.pop)
  const { scrolled } = React.useContext(PageCtx)
  const solid = !overlay || scrolled
  return (
    <div className={cn('sticky top-0 z-40 transition-colors duration-200', solid ? 'bg-bg/80 backdrop-blur-xl' : '', solid && scrolled && 'shadow-[0_0.5px_0_rgb(var(--c-ink)/.12)]')}
      style={{ paddingTop: 'var(--safe-top)' }}>
      <div className="flex h-[52px] items-center gap-2 px-3">
        <button onClick={onBack ?? pop} aria-label={tr("返回")} className="press grid h-11 w-11 place-items-center rounded-full">
          <span className={cn('grid h-10 w-10 place-items-center rounded-full', overlay && !scrolled ? 'glass-chip' : 'bg-card shadow-card')}>
            <ChevronLeft className="h-5 w-5 text-ink" strokeWidth={2.6} />
          </span>
        </button>
        <div className={cn('min-w-0 flex-1 text-center transition-opacity duration-200', overlay && !scrolled ? 'opacity-0' : 'opacity-100')}>
          <h1 className={cn('truncate text-headline', light && !scrolled ? 'text-white' : 'text-ink')}>{title}</h1>
          {subtitle && <div className="truncate text-caption text-ink-3">{subtitle}</div>}
        </div>
        <div className="flex min-w-[44px] items-center justify-end gap-1">{right}</div>
      </div>
    </div>
  )
}

export function GlassIconButton({ children, label, onClick, className, badge }: { children: React.ReactNode; label: string; onClick?: () => void; className?: string; badge?: number }) {
  const { scrolled } = React.useContext(PageCtx)
  return (
    <button aria-label={label} onClick={onClick} className={cn('press relative grid h-11 w-11 place-items-center rounded-full', className)}>
      <span className={cn('grid h-10 w-10 place-items-center rounded-full', scrolled ? 'bg-card shadow-card' : 'glass-chip')}>{children}</span>
      {!!badge && <span className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-sun px-1 text-[10px] font-bold text-onlight ring-2 ring-white">{badge}</span>}
    </button>
  )
}

export function LargeTitle({ title, sub, right, titleClassName }: { title: React.ReactNode; sub?: React.ReactNode; right?: React.ReactNode; titleClassName?: string }) {
  return (
    <div className="flex items-end justify-between gap-3 px-gutter pb-3" style={{ paddingTop: 'calc(var(--safe-top) + 6px)' }}>
      <div className="min-w-0">
        <h1 className={cn('font-serif text-large-title text-ink', titleClassName)}>{title}</h1>
        {sub && <p className="mt-0.5 text-footnote text-ink-3">{sub}</p>}
      </div>
      {right && <div className="flex shrink-0 items-center gap-1">{right}</div>}
    </div>
  )
}

/** "See all"-type link (看全部, 调整偏好, 编辑资料, 全部记录): a small yellow pill with dark text, 44pt tap area. */
export function PillLink({ children, onClick, className }: { children: React.ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button onClick={onClick} className={cn('press -my-1.5 flex h-11 shrink-0 items-center', className)}>
      <span className="flex h-8 items-center gap-0.5 text-footnote font-semibold text-ink-2 underline-offset-4 hover:underline">{children}<ChevronLeft className="h-3.5 w-3.5 rotate-180" strokeWidth={2.6} aria-hidden /></span>
    </button>
  )
}

export function SectionHeader({ title, action, onAction, sub, className, id }: { title: React.ReactNode; action?: string; onAction?: () => void; sub?: React.ReactNode; className?: string; id?: string }) {
  return (
    <div id={id} className={cn('flex items-start justify-between gap-3 px-gutter pb-3', className)}>
      <div className="min-w-0">
        <h2 className="font-serif text-title-2 text-ink">{title}</h2>
        {sub && <p className="mt-0.5 text-footnote text-ink-3">{sub}</p>}
      </div>
      {action && <PillLink onClick={onAction}>{action}</PillLink>}
    </div>
  )
}

/* ---------- Atoms ---------- */
export function FavButton({ on, onToggle, className, size = 'md', label, glass }: { on: boolean; onToggle: () => void; className?: string; size?: 'sm' | 'md'; label?: string; glass?: boolean }) {
  const [pop, setPop] = React.useState(0)
  const { scrolled } = React.useContext(PageCtx)
  const chip = glass ? (scrolled ? 'h-10 w-10 bg-card shadow-card' : 'glass-chip h-10 w-10') : cn('bg-card/90 shadow-[0_2px_8px_rgb(var(--c-shadow)/.12)]', size === 'sm' ? 'h-8 w-8' : 'h-9 w-9')
  return (
    <button
      aria-label={on ? trf("取消收藏{0}", label ?? '') : trf("收藏{0}", label ?? '')}
      aria-pressed={on}
      onClick={(e) => { e.stopPropagation(); setPop((x) => x + 1); onToggle() }}
      className={cn('press grid h-11 w-11 shrink-0 place-items-center rounded-full', className)}
    >
      <span key={pop} className={cn('grid place-items-center rounded-full', chip, pop && 'animate-pop')}>
        <Heart className={cn(size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]', on ? 'fill-fav text-fav' : glass ? 'text-ink' : 'text-ink-3', 'transition-colors duration-150')} strokeWidth={2.4} />
      </span>
    </button>
  )
}

export function Stepper({ value, onChange, min = 1, max = 20, step = 1, format, size = 'md', label = tr("数量"), dark }: {
  value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; format?: (v: number) => React.ReactNode; size?: 'sm' | 'md'; label?: string; dark?: boolean
}) {
  const btn = cn('press grid place-items-center rounded-full disabled:opacity-30', size === 'sm' ? 'h-8 w-8' : 'h-10 w-10', dark ? 'bg-white/15 text-white' : 'bg-card text-primary shadow-[0_1px_4px_rgb(var(--c-shadow)/.12)]')
  return (
    <div role="group" aria-label={label} className={cn('flex items-center rounded-full p-1', dark ? 'bg-white/10' : 'bg-fill')}>
      <button aria-label={tr("减少")} className={btn} disabled={value - step < min - 1e-9} onClick={() => onChange(Math.max(min, +(value - step).toFixed(2)))}><Minus className="h-4 w-4" strokeWidth={2.8} /></button>
      <span aria-live="polite" className={cn('tnum min-w-[52px] whitespace-nowrap px-1 text-center font-bold', size === 'sm' ? 'text-footnote' : 'text-callout', dark ? 'text-white' : 'text-ink')}>{format ? format(value) : value}</span>
      <button aria-label={tr("增加")} className={btn} disabled={value + step > max + 1e-9} onClick={() => onChange(Math.min(max, +(value + step).toFixed(2)))}><Plus className="h-4 w-4" strokeWidth={2.8} /></button>
    </div>
  )
}

export function Chip({ active, children, onClick, onRemove, className, icon }: { active?: boolean; children: React.ReactNode; onClick?: () => void; onRemove?: () => void; className?: string; icon?: React.ReactNode }) {
  return (
    <span className={cn('inline-flex h-9 shrink-0 items-center rounded-full border text-footnote transition-all duration-300',
      active ? 'border-ink bg-card font-semibold text-ink' : 'border-line bg-card font-medium text-ink-2', className)}>
      <button onClick={onClick} aria-pressed={active} className={cn('press-soft flex h-full items-center gap-1.5', onRemove ? 'pl-3.5 pr-1' : 'px-3.5')}>
        {icon}{active && !onRemove && !icon && <Check className="h-3.5 w-3.5" strokeWidth={3} />}{children}
      </button>
      {onRemove && <button aria-label={trf("移除 {0}", typeof children === 'string' ? children : '')} onClick={onRemove} className="press-soft grid h-full w-8 place-items-center"><X className="h-3.5 w-3.5" strokeWidth={2.6} /></button>}
    </span>
  )
}

export const Meta = ({ r, className, serves }: { r: Recipe; className?: string; serves?: number }) => (
  <div className={cn('flex flex-wrap items-center gap-x-2.5 gap-y-1 text-caption text-ink-3', className)}>
    <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{trf("{0} 分钟", totalTime(r))}</span>
    <span className="inline-flex items-center gap-1"><ChefHat className="h-3.5 w-3.5" />{DIFF[r.diff]}</span>
    <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{trf("{0} 人", serves ?? r.serves)}</span>
  </div>
)

/** Recipe card: badge, heart, photo, name, reason, difficulty, time + round add. (No star ratings: there is no real rating data yet.) */
export function RecipeCard({ id, badge, width = 160, onAdd, reason }: { id: string; badge?: { text: string; tone: 'night' | 'sun' | 'soft' }; width?: number; onAdd?: () => void; reason?: string }) {
  const r = RECIPE[id]
  const push = useApp((s) => s.push)
  const fav = useApp((s) => s.favRecipes.includes(id))
  const toggle = useApp((s) => s.toggleFavRecipe)
  const showToast = useApp((s) => s.showToast)
  return (
    <div className="relative shrink-0 snap-start overflow-hidden rounded-card bg-card shadow-card" style={{ width }}>
      <button onClick={(e) => morphTo(e.currentTarget.querySelector('img'), () => push('R02', { id }))} className="press block w-full text-left" aria-label={trf("{0}，{1} 分钟", r.name, totalTime(r))}>
        <Dish art={r.art} bg="soft" tall className="h-[176px] w-full" />
        <div className="px-3 pb-3 pt-2.5">
          <div className={cn("font-serif text-headline text-ink", isEn() ? "line-clamp-2 min-h-[44px]" : "truncate")}>{r.name}</div>
          <div className={cn("mt-0.5 text-caption text-ink-3", isEn() ? "line-clamp-2" : "line-clamp-1")}>{reason ?? r.desc}</div>
          {/* Two key facts only; cost, servings and the rest live on the recipe page */}
          <div className="tnum mt-2 pr-10 text-caption font-semibold text-ink-2">{trf("{0} 分钟", totalTime(r))} · {tSoft(DIFF[r.diff])}</div>
        </div>
      </button>
      {badge && <span className={cn('pointer-events-none absolute left-2.5 top-2.5 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide', badge.tone === 'night' ? 'bg-night text-white' : badge.tone === 'sun' ? 'bg-sun text-onlight' : 'bg-violet-soft text-violet-ink')}>{badge.text}</span>}
      <FavButton on={fav} label={r.name} size="sm" className="absolute right-0.5 top-0.5" onToggle={() => { toggle(id); showToast({ msg: fav ? trf("已取消收藏「{0}」", r.name) : trf("已收藏「{0}」", r.name), undo: () => toggle(id) }) }} />
      <button aria-label={trf("把{0}的食材加入购物车", r.name)} onClick={onAdd ?? (() => useApp.getState().openSheet({ name: 'c02', params: { mode: 'recipe', recipeId: id, serves: useApp.getState().prefs.serves } }))}
        className="press absolute bottom-2 right-2 grid h-11 w-11 place-items-center rounded-full">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-sun shadow-sun"><Plus className="h-4 w-4 text-ink" strokeWidth={3} /></span>
      </button>
    </div>
  )
}

/** List row for quick comparison (R01, search, favourites). */
export function RecipeRow({ id, sub, trailing, onClick, highlight }: { id: string; sub?: React.ReactNode; trailing?: React.ReactNode; onClick?: () => void; highlight?: React.ReactNode }) {
  const r = RECIPE[id]
  const push = useApp((s) => s.push)
  const fav = useApp((s) => s.favRecipes.includes(id))
  const toggle = useApp((s) => s.toggleFavRecipe)
  const showToast = useApp((s) => s.showToast)
  return (
    <div className="flex items-center gap-3 py-2.5">
      <button onClick={onClick ?? ((e) => morphTo(e.currentTarget.querySelector('img'), () => push('R02', { id })))} className="press flex min-w-0 flex-1 items-center gap-3 text-left">
        <Dish art={r.art} bg="soft" className="h-[84px] w-[108px] shrink-0" rounded="rounded-thumb" steam={false} />
        <div className="min-w-0 flex-1">
          <div className={cn("font-serif text-headline text-ink", isEn() ? "line-clamp-2" : "truncate")}>{r.name}</div>
          <div className="mt-0.5 text-caption text-ink-3">{trf("{0} 分钟 · {1} 人 · {2}", totalTime(r), r.serves, tr(r.tools[0]))}</div>
          {highlight && <div className="mt-1 text-caption">{highlight}</div>}
          {sub && <div className="mt-1 line-clamp-1 text-caption text-ink-2">{sub}</div>}
        </div>
      </button>
      {trailing ?? <FavButton on={fav} label={r.name} size="sm" onToggle={() => { toggle(id); showToast({ msg: fav ? trf("已取消收藏「{0}」", r.name) : trf("已收藏「{0}」", r.name), undo: () => toggle(id) }) }} />}
    </div>
  )
}

export function IngredientTile({ id, note, className, square = true }: { id: string; note?: React.ReactNode; className?: string; square?: boolean }) {
  const i = INGREDIENTS[id]
  const push = useApp((s) => s.push)
  const fav = useApp((s) => s.favIngs.includes(id))
  const toggle = useApp((s) => s.toggleFavIng)
  return (
    <div className={cn('relative overflow-hidden rounded-card bg-card shadow-card', className)}>
      <button onClick={() => push('J07', { id, from: 'explore' })} className="press block w-full text-left">
        <div className={cn('relative grid place-items-center overflow-hidden bg-violet-mist', square ? 'aspect-[4/5]' : 'h-[104px]')}>
          {i.photo ? <IngImg ing={i} size={64} fill /> : <Art name={i.art} size={square ? 76 : 60} className="drop-shadow-[0_8px_10px_rgb(var(--c-shadow)/.18)]" alt={i.name} />}
        </div>
        <div className="px-2.5 pb-2.5 pt-2">
          <div className="truncate text-subhead font-bold text-ink">{i.name}</div>
          <div className={cn("text-caption text-ink-3", isEn() ? "line-clamp-2" : "truncate")}>{note ?? supplyText(i.supply)}</div>
        </div>
      </button>
      <FavButton on={fav} label={i.name} size="sm" className="absolute right-0 top-0" onToggle={() => toggle(id)} />
    </div>
  )
}
/** "本地当季" only when it is also in season now; a local item out of season is just "本地供应". */
export const supplyText = (s?: string, months?: number[]) => (s === 'local' ? (!months || months.includes(DEMO_NOW.getMonth() + 1) ? tr("本地当季") : tr("本地供应")) : s === 'outside' ? tr("外地供应") : tr("资料待核实"))
export const SupplyBadge = ({ s, months }: { s?: string; months?: number[] }) => (
  <span className={cn('inline-flex h-6 items-center rounded-full px-2 text-micro font-bold', s === 'local' ? 'bg-ok-soft text-ok' : s === 'outside' ? 'bg-sun-soft text-[#8A6100]' : 'bg-fill text-ink-3')}>
    {supplyText(s, months)}
  </span>
)

export function Empty({ art, title, text, children }: { art: string; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-8 py-10 text-center">
      <Art name={art} size={64} className="opacity-90" />
      <div className="mt-3 text-headline text-ink">{title}</div>
      {text && <p className="mt-1 text-footnote text-ink-3">{text}</p>}
      {children && <div className="mt-4 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  )
}

export function Row({ icon, title, sub, right, onClick, className }: { icon?: React.ReactNode; title: React.ReactNode; sub?: React.ReactNode; right?: React.ReactNode; onClick?: () => void; className?: string }) {
  const Comp: any = onClick ? 'button' : 'div'
  return (
    <Comp onClick={onClick} className={cn('flex min-h-[56px] w-full items-center gap-3 py-2.5 text-left', onClick && 'press-soft', className)}>
      {icon && <span className="grid h-10 w-10 shrink-0 place-items-center rounded-thumb bg-violet-mist">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-callout font-bold text-ink">{title}</span>
        {sub && <span className="mt-0.5 block text-caption text-ink-3">{sub}</span>}
      </span>
      {right}
    </Comp>
  )
}
