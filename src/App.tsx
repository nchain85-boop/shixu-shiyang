import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { useApp, type Tab } from '@/store/app'
import { SCREENS } from '@/nav/registry'
import { StatusBar } from '@/components/shell'
import { TabBar, ToastHost } from '@/components/tabbar'
import { cn } from '@/lib/utils'
import { CartSheet } from '@/screens/cart/C02'
import { RegionSheet } from '@/screens/jieqi/J03'
import { ScreenBoundary, NotFound } from '@/components/errors'
import { useNowTerm } from '@/lib/term'
import { AuthGate, authVisible } from '@/screens/auth/Auth'
import { useLayout, LayoutCtx, Sidebar, Rail, LayoutToggle } from '@/components/desktop'

const TABS: Tab[] = ['jieqi', 'recipes', 'cook', 'cart', 'me']

function Skeleton() {
  return (
    <div className="absolute inset-0 bg-bg px-5" style={{ paddingTop: 'calc(var(--safe-top) + 12px)' }}>
      <div className="h-8 w-40 animate-pulse rounded-full bg-fill" />
      <div className="mt-4 h-48 animate-pulse rounded-hero bg-fill" />
      <div className="mt-4 grid grid-cols-2 gap-3"><div className="h-40 animate-pulse rounded-card bg-fill" /><div className="h-40 animate-pulse rounded-card bg-fill" /></div>
    </div>
  )
}

export default function App() {
  const tab = useApp((s) => s.tab)
  const stacks = useApp((s) => s.stacks)
  const settings = useApp((s) => s.settings)
  const lang = settings.lang ?? 'zh'
  const pop = useApp((s) => s.pop)
  const authShown = useApp(authVisible)
  const heroScrolled = useApp((s) => s.heroScrolled)
  // The sign-in page opens on a photograph (light status bar); the profile step is a plain light page.
  const authHero = useApp((s) => (s.account.status === 'new' || !!s.auth) && !(s.account.status === 'user' && s.account.user && !s.account.user.profileDone))
  const top = stacks[tab][stacks[tab].length - 1]
  const { layout, canDesk } = useLayout()
  const desk = layout !== 'phone'
  // Mount a tab's screens only once it has been opened, so hidden tabs don't load their images at startup.
  const [visited, setVisited] = React.useState<Tab[]>([tab])
  React.useEffect(() => { setVisited((v) => (v.includes(tab) ? v : [...v, tab])) }, [tab])
  const topEntry = SCREENS[top.name]
  const meta = topEntry && (!topEntry.valid || topEntry.valid(top.params ?? {})) ? topEntry.meta ?? {} : { hideTabBar: true }

  // Seasonal colour theme: follows the current solar term unless overridden in M07
  const nowSeason = useNowTerm().term.season
  const season = !settings.seasonTheme || settings.seasonTheme === 'auto' ? nowSeason : settings.seasonTheme
  React.useLayoutEffect(() => {
    const el = document.documentElement
    if (el.dataset.season && el.dataset.season !== season) { el.classList.add('theme-fade'); window.setTimeout(() => el.classList.remove('theme-fade'), 600) }
    el.dataset.season = season
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(el).getPropertyValue('--c-night').trim().split(/\s+/).reduce((h, n) => h + (+n).toString(16).padStart(2, '0'), '#'))
  }, [season])

  // Appearance: follow the system unless set in M07; the dark palette lives in index.css under [data-theme="dark"]
  const appearance = settings.appearance ?? 'system'
  const [systemDark, setSystemDark] = React.useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches)
  React.useEffect(() => {
    if (typeof matchMedia === 'undefined') return
    const mq = matchMedia('(prefers-color-scheme: dark)'); const on = () => setSystemDark(mq.matches)
    mq.addEventListener('change', on); return () => mq.removeEventListener('change', on)
  }, [])
  const dark = appearance === 'dark' || (appearance === 'system' && systemDark)
  React.useLayoutEffect(() => {
    const el = document.documentElement
    if (!!el.dataset.theme !== dark && el.dataset.season) { el.classList.add('theme-fade'); window.setTimeout(() => el.classList.remove('theme-fade'), 600) }
    if (dark) el.dataset.theme = 'dark'; else delete el.dataset.theme
  }, [dark])

  // Hardware/browser back → pop the current stack
  React.useEffect(() => {
    // Capture phase: runs before a sheet/dialog handles Escape and unmounts, so closing a sheet never also pops the screen.
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('[role=dialog],[role=alertdialog]')) pop() }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [pop])

  return (
    <LayoutCtx.Provider value={layout}>
    <div key={lang} className={cn('flex min-h-full', desk ? 'desk-root justify-center bg-bg' : 'items-center justify-center app-backdrop p-0 sm:p-6', settings.reduceMotion && 'reduce-motion', settings.reduceTransparency && 'reduce-transparency')}>
      {desk && !authShown && <Sidebar />}
      <div className={cn(desk && 'min-w-0 max-w-[820px] flex-1')}>
      <div id="device" className="device">
        <div className="island" aria-hidden />
        <StatusBar light={authHero || (!authShown && meta.lightStatus && !((top.name === 'J01' || top.name === 'R02' || top.name === 'J07') && heroScrolled))} />
        {TABS.filter((t) => visited.includes(t)).map((t) => (
          <div key={t} className={cn('absolute inset-0', t !== tab && 'invisible')} aria-hidden={t !== tab || authShown} {...(t !== tab || authShown ? { inert: '' as any } : {})}>
            {stacks[t].map((r, i) => {
              const entry = SCREENS[r.name]
              const S = entry?.C
              const ok = !!S && (!entry.valid || entry.valid(r.params ?? {}))
              const isTop = i === stacks[t].length - 1
              return (
                <div key={r.key} className={cn('absolute inset-0', !isTop && 'invisible', i > 0 && 'animate-push-in')} aria-hidden={!isTop} {...(!isTop ? { inert: '' as any } : {})}>
                  <ScreenBoundary name={r.name}>
                    <React.Suspense fallback={<Skeleton />}>{ok ? <S {...(r.params ?? {})} routeKey={r.key} /> : <NotFound />}</React.Suspense>
                  </ScreenBoundary>
                </div>
              )
            })}
          </div>
        ))}
        {!desk && !meta.hideTabBar && !authShown && <TabBar />}
        <ToastHost lifted={!desk && !meta.hideTabBar} />
        <CartSheet />
        <RegionSheet />
        <AuthGate />
        {!desk && <div className="pointer-events-none absolute bottom-2 left-1/2 z-[99] h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-ink/80 max-[500px]:hidden" aria-hidden />}
      </div>
      </div>
      {layout === 'wide' && !authShown && <Rail />}
      {!desk && canDesk && <LayoutToggle floating />}
    </div>
    </LayoutCtx.Provider>
  )
}
