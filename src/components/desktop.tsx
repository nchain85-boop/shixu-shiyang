import * as React from 'react'
import { Monitor, Smartphone } from 'lucide-react'
import { tr, trf } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { cn } from '@/lib/utils'
import { RECIPE } from '@/data/recipes'
import { BrandLockup } from '@/components/brand'
import { TABS } from '@/components/tabbar'
import { CookingTask } from '@/components/cooking-task'
import { WeekPlanCard } from '@/screens/cook/plan'

/** v2 · F10: which layout the window gets. 'desk' ≥1024 px, 'wide' ≥1280 px (adds the right rail). */
export type Layout = 'phone' | 'desk' | 'wide'
const useMedia = (q: string) => {
  const get = () => typeof matchMedia !== 'undefined' && matchMedia(q).matches
  const [on, setOn] = React.useState(get)
  React.useEffect(() => { if (typeof matchMedia === 'undefined') return; const mq = matchMedia(q); const f = () => setOn(mq.matches); f(); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f) }, [q])
  return on
}
export function useLayout(): { layout: Layout; canDesk: boolean } {
  const pref = useApp((s) => s.settings.desktop ?? 'auto')
  const desk = useMedia('(min-width: 1024px)'), wide = useMedia('(min-width: 1280px)')
  return { layout: !desk || pref === 'phone' ? 'phone' : wide ? 'wide' : 'desk', canDesk: desk }
}
export const LayoutCtx = React.createContext<Layout>('phone')

/** Left sidebar replacing the bottom tab bar on desktop. */
export function Sidebar() {
  const tab = useApp((s) => s.tab)
  const switchTab = useApp((s) => s.switchTab)
  const popToRoot = useApp((s) => s.popToRoot)
  const pending = useApp((s) => s.cart.filter((l) => !l.done && !l.ordered).length)
  const progress = useApp((s) => { const x = s.sessions[s.sessions.length - 1]; const r = x && RECIPE[x.recipeId]; return r ? { step: x.step + 1, n: r.steps.length } : null })
  return (
    <nav aria-label={tr("主导航")} className="flex h-[100dvh] w-[232px] shrink-0 flex-col border-r border-line bg-card/60 px-3 py-6">
      <div className="px-3 pb-6"><BrandLockup size={30} tone="dark" /></div>
      <ul className="space-y-1">
        {TABS.map(({ id, label, Icon }) => {
          const on = id === tab
          return (
            <li key={id}>
              <a href={`#${id}`} aria-current={on ? 'page' : undefined} onClick={(e) => { e.preventDefault(); on ? popToRoot(id) : switchTab(id) }}
                className={cn('press-soft flex h-12 items-center gap-3 rounded-full px-4 text-callout', on ? 'bg-ink font-semibold text-bg' : 'font-medium text-ink-2 hover:bg-fill')}>
                <Icon className="h-5 w-5 shrink-0" strokeWidth={on ? 2.4 : 2} aria-hidden />
                <span className="flex-1">{tr(label)}</span>
                {id === 'cart' && pending > 0 && <span className="tnum rounded-full bg-sun px-2 text-caption font-bold text-onlight" aria-label={trf("待买 {0} 项", pending)}>{pending}</span>}
                {id === 'cook' && progress && <span className="tnum text-caption font-semibold opacity-80">{trf("{0}/{1} 步", progress.step, progress.n)}</span>}
              </a>
            </li>
          )
        })}
      </ul>
      <div className="mt-auto px-1"><LayoutToggle /></div>
    </nav>
  )
}

/** Right rail on wide windows: this week's plan and the cooking task, always in view. */
export function Rail() {
  const last = useApp((s) => s.sessions[s.sessions.length - 1])
  return (
    <aside aria-label={tr("这周与进行中")} className="no-scrollbar h-[100dvh] w-[340px] shrink-0 overflow-y-auto border-l border-line bg-bg pb-8 [--gutter:20px]">
      {last && <div className="px-gutter pt-6"><p className="mb-2 text-footnote font-semibold text-ink-3">{tr("进行中的烹饪")}</p><CookingTask sessionId={last.id} /></div>}
      <WeekPlanCard />
    </aside>
  )
}

/** Switch between the desktop layout and the phone preview frame. */
export function LayoutToggle({ floating }: { floating?: boolean }) {
  const pref = useApp((s) => s.settings.desktop ?? 'auto')
  const setDesktop = useApp((s) => s.setDesktop)
  const toPhone = pref !== 'phone'
  return (
    <button onClick={() => setDesktop(toPhone ? 'phone' : 'auto')}
      className={cn('press flex h-11 items-center gap-2 rounded-full px-4 text-footnote font-semibold', floating ? 'fixed bottom-6 right-6 z-[100] bg-card text-ink shadow-float' : 'w-full border border-line text-ink-2')}>
      {toPhone ? <Smartphone className="h-4 w-4" aria-hidden /> : <Monitor className="h-4 w-4" aria-hidden />}
      {toPhone ? tr("手机预览") : tr("桌面布局")}
    </button>
  )
}
