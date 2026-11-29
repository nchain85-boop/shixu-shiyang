import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { useApp, type Tab } from '@/store/app'
import { SCREENS } from '@/nav/registry'
import { StatusBar } from '@/components/shell'
import { TabBar, ToastHost } from '@/components/tabbar'
import { cn } from '@/lib/utils'
import { CartSheet } from '@/screens/cart/C02'
import { RegionSheet } from '@/screens/jieqi/J03'

const TABS: Tab[] = ['jieqi', 'recipes', 'cart', 'me']

function Skeleton() {
  return (
    <div className="absolute inset-0 bg-bg px-5" style={{ paddingTop: 'calc(var(--safe-top) + 12px)' }}>
      <div className="h-8 w-40 animate-pulse rounded-full bg-[#ECE8F4]" />
      <div className="mt-4 h-48 animate-pulse rounded-hero bg-[#ECE8F4]" />
      <div className="mt-4 grid grid-cols-2 gap-3"><div className="h-40 animate-pulse rounded-card bg-[#ECE8F4]" /><div className="h-40 animate-pulse rounded-card bg-[#ECE8F4]" /></div>
    </div>
  )
}

export default function App() {
  const tab = useApp((s) => s.tab)
  const stacks = useApp((s) => s.stacks)
  const settings = useApp((s) => s.settings)
  const lang = settings.lang ?? 'zh'
  const pop = useApp((s) => s.pop)
  const top = stacks[tab][stacks[tab].length - 1]
  const meta = SCREENS[top.name]?.meta ?? {}

  // Hardware/browser back → pop the current stack
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('[role=dialog]')) pop() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pop])

  return (
    <div key={lang} className={cn('flex min-h-full items-center justify-center bg-[radial-gradient(ellipse_at_top,#3B2390_0%,#160E2E_55%,#0B0718_100%)] p-0 sm:p-6', settings.reduceMotion && 'reduce-motion', settings.reduceTransparency && 'reduce-transparency')}>
      <div id="device" className="device">
        <div className="island" aria-hidden />
        <StatusBar light={meta.lightStatus} />
        {TABS.map((t) => (
          <div key={t} className={cn('absolute inset-0', t !== tab && 'invisible')} aria-hidden={t !== tab} {...(t !== tab ? { inert: '' as any } : {})}>
            {stacks[t].map((r, i) => {
              const S = SCREENS[r.name]?.C
              const isTop = i === stacks[t].length - 1
              return (
                <div key={r.key} className={cn('absolute inset-0', !isTop && 'invisible', i > 0 && 'animate-push-in')} aria-hidden={!isTop} {...(!isTop ? { inert: '' as any } : {})}>
                  <React.Suspense fallback={<Skeleton />}>{S ? <S {...(r.params ?? {})} routeKey={r.key} /> : <div className="p-10">{trf("未知页面 {0}", r.name)}</div>}</React.Suspense>
                </div>
              )
            })}
          </div>
        ))}
        {!meta.hideTabBar && <TabBar />}
        <ToastHost lifted={!meta.hideTabBar} />
        <CartSheet />
        <RegionSheet />
        <div className="pointer-events-none absolute bottom-2 left-1/2 z-[99] h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-ink/80 max-[500px]:hidden" aria-hidden />
      </div>
    </div>
  )
}
