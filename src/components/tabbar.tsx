import { tr, trf } from '@/lib/i18n'
import { Sprout, BookOpenText, ShoppingBasket, CircleUserRound, Undo2, ChefHat } from 'lucide-react'
import * as React from 'react'
import { useApp, type Tab } from '@/store/app'
import { cn } from '@/lib/utils'
import { RECIPE } from '@/data/recipes'

const TABS: { id: Tab; label: string; Icon: typeof Sprout }[] = [
  { id: 'jieqi', label: tr("节气"), Icon: Sprout },
  { id: 'recipes', label: tr("食谱"), Icon: BookOpenText },
  { id: 'cook', label: tr("开始做"), Icon: ChefHat },
  { id: 'cart', label: tr("购物车"), Icon: ShoppingBasket },
  { id: 'me', label: tr("我的"), Icon: CircleUserRound },
]

/**
 * Liquid Glass tab bar. Floats in its own layer above content (HIG: "Liquid Glass forms a distinct
 * functional layer for controls and navigation"), lets content colour show through, and marks the
 * current tab with a tinted glass lens that glides between items (≈300 ms, spec).
 */
export function TabBar() {
  const tab = useApp((s) => s.tab)
  const switchTab = useApp((s) => s.switchTab)
  const pending = useApp((s) => s.cart.filter((l) => !l.done && !l.ordered).length)
  const cooking = useApp((s) => s.sessions.length > 0)
  // v2 · section 6: a progress ring (steps done of the most recent session) instead of a red dot
  const progress = useApp((s) => { const x = s.sessions[s.sessions.length - 1]; const r = x && RECIPE[x.recipeId]; return r ? (x.step + 1) / r.steps.length : 0 })
  const idx = TABS.findIndex((t) => t.id === tab)
  return (
    <nav aria-label={tr("主导航")} className="absolute inset-x-4 z-50" style={{ bottom: 'calc(var(--safe-bottom) - 8px)' }}>
      <div className="glass relative flex h-[64px] items-stretch rounded-full p-1">
        <span
          aria-hidden
          className={cn('lens absolute bottom-1 top-1 z-[2] rounded-full transition-[transform,opacity] duration-300 ease-[cubic-bezier(.3,1.3,.5,1)]', tab === 'cook' && 'opacity-0')}
          style={{ width: `calc((100% - 8px) / ${TABS.length})`, transform: `translateX(calc(${idx} * 100%))`, left: 4 }}
        />
        {TABS.map(({ id, label, Icon }) => {
          const on = id === tab
          // 开始做: the centre action, a raised yellow button that opens the cooking hub (K01)
          if (id === 'cook') return (
            <a key={id} href="#cook" aria-current={on ? 'page' : undefined} aria-label={cooking ? tr("开始做，有进行中的烹饪") : tr("开始做")}
              onClick={(e) => { e.preventDefault(); switchTab(id) }}
              className="press relative z-[3] flex flex-1 flex-col items-center justify-end gap-0.5 rounded-full pb-[5px]">
              <span className={cn('absolute -top-[18px] grid h-[52px] w-[52px] place-items-center rounded-full bg-action text-on-action shadow-[0_6px_16px_rgba(201,150,0,.38)] ring-4 ring-bg transition-transform duration-300', on && 'scale-105 bg-action-pressed')}>
                <ChefHat className="h-[25px] w-[25px]" strokeWidth={2.3} aria-hidden />
                {cooking && <svg aria-hidden viewBox="0 0 52 52" className="pointer-events-none absolute -inset-[4px] h-[60px] w-[60px] -rotate-90"><circle cx="26" cy="26" r="24" fill="none" strokeWidth="3" className="stroke-ink/15" /><circle cx="26" cy="26" r="24" fill="none" strokeWidth="3" strokeLinecap="round" className="stroke-ok" pathLength={100} strokeDasharray={`${Math.round(progress * 100)} 100`} /></svg>}
              </span>
              <span className={cn('text-[11px] leading-[14px]', on ? 'font-semibold text-ink' : 'font-medium text-ink-2')}>{tr(label)}</span>
            </a>
          )
          return (
            <a
              key={id}
              href={`#${id}`}
              aria-current={on ? 'page' : undefined}
              onClick={(e) => { e.preventDefault(); switchTab(id) }}
              className="press relative z-[3] flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full"
            >
              <span className="relative">
                <Icon className={cn('h-[23px] w-[23px] transition-colors duration-300', on ? 'text-on-action' : 'text-ink-2')} strokeWidth={on ? 2.5 : 2} />
                {id === 'cart' && pending > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-sun px-1 text-[10px] font-bold text-onlight ring-2 ring-white/80" aria-label={trf("待买 {0} 项", pending)}>{pending}</span>
                )}
              </span>
              <span className={cn('text-[11px] leading-[14px] transition-colors duration-300', on ? 'font-semibold text-on-action' : 'font-medium text-ink-2')}>{tr(label)}</span>
            </a>
          )
        })}
      </div>
    </nav>
  )
}

export function ToastHost({ lifted }: { lifted: boolean }) {
  const toast = useApp((s) => s.toast)
  const clear = useApp((s) => s.clearToast)
  React.useEffect(() => {
    if (!toast) return
    const t = setTimeout(clear, toast.undo || toast.action ? 4500 : 2400)
    return () => clearTimeout(t)
  }, [toast, clear])
  if (!toast) return null
  return (
    <div role="status" aria-live="polite" key={toast.id}
      className="absolute inset-x-4 z-[60] flex animate-fade-up items-center gap-3 rounded-[18px] bg-night/95 px-4 py-3 text-white shadow-float"
      style={{ bottom: lifted ? 'calc(var(--safe-bottom) + 66px)' : 'calc(var(--safe-bottom) + 12px)' }}>
      <span className="min-w-0 flex-1 text-footnote font-medium">{toast.msg}</span>
      {toast.undo && (
        <button className="press flex h-9 items-center gap-1 rounded-full bg-white/15 px-3 text-footnote font-bold text-sun" onClick={() => { toast.undo!(); clear() }}>
          <Undo2 className="h-4 w-4" />{tr("撤销")}</button>
      )}
      {toast.action && (
        <button className="press h-9 rounded-full bg-sun px-3 text-footnote font-bold text-onlight" onClick={() => { toast.action!.run(); clear() }}>{toast.action.label}</button>
      )}
    </div>
  )
}
