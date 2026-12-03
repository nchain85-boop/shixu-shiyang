import { tr, trf } from '@/lib/i18n'
import { Sprout, BookOpenText, ShoppingBasket, CircleUserRound, Undo2 } from 'lucide-react'
import * as React from 'react'
import { useApp, type Tab } from '@/store/app'
import { cn } from '@/lib/utils'

const TABS: { id: Tab; label: string; Icon: typeof Sprout }[] = [
  { id: 'jieqi', label: tr("节气"), Icon: Sprout },
  { id: 'recipes', label: tr("食谱"), Icon: BookOpenText },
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
  const pending = useApp((s) => s.cart.filter((l) => !l.done).length)
  const idx = TABS.findIndex((t) => t.id === tab)
  return (
    <nav aria-label={tr("主导航")} className="absolute inset-x-4 z-50" style={{ bottom: 'calc(var(--safe-bottom) - 8px)' }}>
      <div className="glass relative flex h-[64px] items-stretch rounded-full p-1">
        <span
          aria-hidden
          className="lens absolute bottom-1 top-1 z-[2] rounded-full transition-transform duration-300 ease-[cubic-bezier(.3,1.3,.5,1)]"
          style={{ width: `calc((100% - 8px) / 4)`, transform: `translateX(calc(${idx} * 100%))`, left: 4 }}
        />
        {TABS.map(({ id, label, Icon }) => {
          const on = id === tab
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
