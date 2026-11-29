import * as React from 'react'
import { MapPin, ChevronDown, Search, ArrowRight, Play, ChevronRight, CalendarDays, Leaf, Clock, Snowflake, Flame, X } from 'lucide-react'
import { Page, SectionHeader, RecipeCard, IngredientTile, RecipeRow } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { Art, Dish } from '@/art'
import { useApp } from '@/store/app'
import { useNowTerm } from '@/lib/term'
import { RECIPES, RECIPE, totalTime } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import { LOCAL_DATA, STORY } from '@/data/misc'
import { cn } from '@/lib/utils'
import { fmtMD } from '@/lib/solar'

const SHORTCUTS = [
  { label: '时令食材', art: 'x:daikon', go: ['J06', {}] },
  { label: '快手菜', art: 'stopwatch', go: ['R01', { maxTime: 20, title: '快手菜' }] },
  { label: '汤炖', art: 'pot-of-food', go: ['R01', { cats: ['soup', 'braise'], title: '汤炖' }] },
  { label: '日历', art: 'spiral-calendar', go: ['J04', {}] },
  { label: '故事', art: 'open-book', go: ['J08', {}] },
] as const

export default function J01() {
  const { term, nextTerm, progress, daysLeft, dayOf, today } = useNowTerm()
  const push = useApp((s) => s.push)
  const prefs = useApp((s) => s.prefs)
  const openSheet = useApp((s) => s.openSheet)
  const sessions = useApp((s) => s.sessions)
  const reduceMotion = useApp((s) => s.settings.reduceMotion)
  const [quickOpen, setQuickOpen] = React.useState(false)
  const [limit, setLimit] = React.useState<'all' | '10' | '20' | '30'>('all')
  const [produce, setProduce] = React.useState<'veg' | 'fruit'>('veg')
  const arrowRef = React.useRef<HTMLButtonElement>(null)
  const hasLocal = LOCAL_DATA.has(prefs.city)

  const seasonal = React.useMemo(() => {
    const order = ['daikon-chicken', 'bamboo-chicken', 'tomato-egg', 'yanduxian', 'pianerchuan', 'shiitake-chicken', 'pickled-bamboo', 'rock-sugar-pear']
    const pool = RECIPES.filter((r) => r.terms.includes(term.id))
    return [...order.map((id) => RECIPE[id]), ...pool.filter((r) => !order.includes(r.id))].filter((r) => limit === 'all' || totalTime(r) <= +limit)
  }, [term.id, limit])
  const badges: Record<string, { text: string; tone: 'night' | 'sun' | 'soft' }> = {
    'daikon-chicken': { text: '本地当季', tone: 'night' }, 'bamboo-chicken': { text: '小雪推荐', tone: 'sun' }, 'tomato-egg': { text: '你常做', tone: 'soft' },
  }
  const produceIds = (produce === 'veg' ? ['daikon', 'bamboo', 'napa', 'bokchoy', 'shiitake'] : ['tangerine', 'apple', 'chestnut', 'persimmon', 'pear'])
  const resume = sessions.find((s) => s.recipeId === 'shiitake-chicken') ?? sessions[0]

  const quick = (q: string, kind: 'search' | 'time' | 'cat') => {
    setQuickOpen(false)
    if (kind === 'time') push('R01', { maxTime: +q, title: `${q} 分钟内` })
    else if (kind === 'cat') push('R01', { cats: ['soup', 'braise'], title: '汤炖' })
    else push('J02', { q })
    arrowRef.current?.focus()
  }

  return (
    <Page>
      {/* Brand bar */}
      <header className="flex items-start justify-between gap-3 px-gutter pb-3" style={{ paddingTop: 'calc(var(--safe-top) + 4px)' }}>
        <div className="min-w-0">
          <p className="text-footnote font-medium text-ink-2">林一，晚上好 👋</p>
          <h1 className="mt-0.5 font-display text-[28px] font-black leading-8 tracking-tight text-primary">时序食养</h1>
          <p className="mt-0.5 text-caption text-ink-3">{fmtMD(today)} · {term.name}第 {dayOf} 天</p>
        </div>
        <button onClick={() => openSheet({ name: 'j03', params: { from: 'J01' } })} aria-label={`当前地区 ${prefs.city}，更换地区`}
          className="press mt-1 flex h-11 items-center gap-1.5 rounded-[16px] bg-card px-3.5 shadow-card">
          <MapPin className="h-4 w-4 text-primary" strokeWidth={2.6} /><span className="text-subhead font-bold text-ink">{prefs.city}</span><ChevronDown className="h-4 w-4 text-ink-3" />
        </button>
      </header>

      {/* Search + quick words */}
      <div className="relative z-20 px-gutter">
        <div className="flex gap-2">
          <button onClick={() => push('J02', {})} className="press flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-input bg-card px-4 text-left shadow-card">
            <Snowflake className={cn('h-5 w-5 shrink-0 text-violet', !reduceMotion && 'animate-[spin_12s_linear_infinite]')} strokeWidth={2.2} />
            <span className="truncate text-callout text-ink-3">搜食谱、食材或节气</span>
            <Search className="ml-auto h-[18px] w-[18px] shrink-0 text-ink-3" />
          </button>
          <button ref={arrowRef} onClick={() => setQuickOpen((o) => !o)} aria-expanded={quickOpen} aria-label="快捷词"
            className={cn('press grid h-12 w-12 shrink-0 place-items-center rounded-input shadow-card transition-colors', quickOpen ? 'bg-primary text-white' : 'bg-card text-ink-2')}>
            <ChevronDown className={cn('h-5 w-5 transition-transform duration-200', quickOpen && 'rotate-180')} strokeWidth={2.4} />
          </button>
        </div>
        {quickOpen && (
          <>
            <button aria-label="收起快捷词" className="fixed inset-0 z-0 cursor-default" onClick={() => setQuickOpen(false)} />
            <div className="absolute inset-x-gutter top-[56px] z-10 animate-fade-up rounded-panel bg-card p-4 shadow-float">
              <div className="flex items-center justify-between"><span className="text-footnote font-bold text-ink-3">{term.name}时令</span><button onClick={() => setQuickOpen(false)} aria-label="关闭" className="press-soft grid h-8 w-8 place-items-center"><X className="h-4 w-4 text-ink-3" /></button></div>
              <div className="mt-1 flex flex-wrap gap-2">
                {['白萝卜', '冬笋', '大白菜', '橘子', '小雪'].map((w) => (
                  <button key={w} onClick={() => quick(w, 'search')} className="press flex h-9 items-center gap-1.5 rounded-full bg-violet-mist px-3 text-footnote font-medium text-primary"><Leaf className="h-3.5 w-3.5" />{w}</button>
                ))}
              </div>
              <div className="mt-3 text-footnote font-bold text-ink-3">快手做饭</div>
              <div className="mt-1 flex flex-wrap gap-2">
                {['10', '20', '30'].map((m) => (
                  <button key={m} onClick={() => quick(m, 'time')} className="press flex h-9 items-center gap-1.5 rounded-full bg-sun-soft px-3 text-footnote font-medium text-[#7A5600]"><Clock className="h-3.5 w-3.5" />{m} 分钟</button>
                ))}
                <button onClick={() => quick('汤炖', 'cat')} className="press flex h-9 items-center gap-1.5 rounded-full bg-sun-soft px-3 text-footnote font-medium text-[#7A5600]"><Flame className="h-3.5 w-3.5" />汤炖</button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Hero — QuickBite night palette, Taco Bell banner geometry */}
      <div className="px-gutter pt-4">
        <button onClick={() => push('J05', { id: term.id })} className="press relative block h-[204px] w-full overflow-hidden rounded-hero bg-night text-left shadow-float" aria-label={`${term.name}，${term.hint}，查看节气详情`}>
          <Dish art={{ v: 'pot', items: ['x:daikon', 'poultry-leg', 'x:daikon', 'x:goji'], liquid: '#F1DDB0' }} bg="night" className="absolute inset-y-0 right-[-36px] w-[250px]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#160E2E] via-[#160E2E]/85 to-transparent" />
          {!reduceMotion && (
            <div className="snowfield pointer-events-none absolute inset-0" aria-hidden>
              {Array.from({ length: 14 }, (_, i) => <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDuration: `${6 + (i % 5)}s`, animationDelay: `${-i * 0.7}s`, opacity: 0.35 + (i % 3) * 0.2, width: 2 + (i % 3), height: 2 + (i % 3) }} />)}
            </div>
          )}
          <div className="relative flex h-full w-[60%] flex-col px-5 pb-4 pt-5">
            <span className="text-caption font-bold tracking-[0.2em] text-white/60">二十四节气 · 冬</span>
            <span className="mt-1 font-serif text-[44px] font-black leading-[48px] text-sun drop-shadow-[0_2px_12px_rgba(255,199,44,.35)]">{term.name}</span>
            <span className="mt-1 text-subhead font-medium text-white">{hasLocal ? term.hint : '通用时令：' + term.hint}</span>
            <span className="mt-3 inline-flex h-9 w-fit items-center gap-1.5 rounded-full bg-sun pl-4 pr-1 text-footnote font-black text-ink shadow-sun">
              看{term.name}<span className="grid h-7 w-7 place-items-center rounded-full bg-night"><ArrowRight className="h-4 w-4 text-white" strokeWidth={2.6} /></span>
            </span>
            <div className="mt-auto flex items-center gap-2">
              <span className="relative h-1 w-16 overflow-hidden rounded-full bg-white/20"><span className="absolute inset-y-0 left-0 rounded-full bg-sun" style={{ width: `${progress * 100}%` }} /></span>
              <span className="text-caption text-white/70">{nextTerm.name} · {daysLeft} 天后</span>
            </div>
          </div>
          <span className="glass-dark absolute right-3 top-3 rounded-[14px] px-2.5 py-1.5 text-center">
            <span className="block text-[10px] font-bold text-white/70">今日</span>
            <span className="tnum block text-headline leading-5 text-sun">6°</span>
            <span className="block text-[10px] text-white/70">小雨转阴</span>
          </span>
        </button>
        {!hasLocal && (
          <button onClick={() => push('J06', {})} className="press mt-2 flex w-full items-center gap-2 rounded-input bg-sun-soft px-3.5 py-2.5 text-footnote text-[#6B4C00]">
            <MapPin className="h-4 w-4" />{prefs.city}时令资料暂缺 · 查看通用食材<ChevronRight className="ml-auto h-4 w-4" />
          </button>
        )}
      </div>

      {/* Round shortcuts (Taco Bell category row) */}
      <nav aria-label="快捷入口" className="grid grid-cols-5 gap-2 px-gutter pt-5">
        {SHORTCUTS.map((s, i) => (
          <button key={s.label} onClick={() => push(s.go[0], s.go[1] as any)} className="press flex flex-col items-center gap-1.5">
            <span className={cn('grid h-[58px] w-[58px] place-items-center rounded-full shadow-card', i === 0 ? 'bg-gradient-to-b from-[#FFE9A8] to-sun' : 'bg-card')}>
              <Art name={s.art} size={34} />
            </span>
            <span className={cn('whitespace-nowrap text-[12px] leading-4 tracking-tight', i === 0 ? 'font-bold text-ink' : 'font-medium text-ink-2')}>{s.label}</span>
          </button>
        ))}
      </nav>

      {/* Seasonal shelf */}
      <section className="pt-6" aria-labelledby="eat">
        <SectionHeader id="eat" title="这个节气吃什么" action="看全部" onAction={() => push('R01', { term: term.id, title: `${term.name}推荐` })} />
        <div className="px-gutter pb-3">
          <Segmented size="sm" value={limit} onChange={setLimit} options={[{ value: 'all', label: '不限' }, { value: '10', label: '10 分钟' }, { value: '20', label: '20 分钟' }, { value: '30', label: '30 分钟' }]} />
        </div>
        {seasonal.length ? (
          <div className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-gutter pb-2 scroll-px-gutter">
            {seasonal.slice(0, 8).map((r) => <RecipeCard key={r.id} id={r.id} width={152} badge={badges[r.id]} reason={r.reason} />)}
          </div>
        ) : (
          <div className="mx-gutter flex items-center justify-between rounded-card bg-card px-4 py-3 shadow-card">
            <span className="text-footnote text-ink-2">{limit} 分钟内暂时没有{term.name}菜</span>
            <button onClick={() => setLimit(limit === '10' ? '20' : '30')} className="press h-9 rounded-full bg-violet-soft px-3 text-footnote font-bold text-primary">放宽到 {limit === '10' ? 20 : 30} 分钟</button>
          </div>
        )}
      </section>

      {/* Resume cooking */}
      {resume && (
        <div className="px-gutter pt-3">
          <button onClick={() => push('R05', { sessionId: resume.id })} className="press flex h-[64px] w-full items-center gap-3 rounded-card bg-card px-3 shadow-card">
            <span className="relative grid h-11 w-11 place-items-center rounded-thumb bg-night">
              <Art name="pot-of-food" size={28} />
              <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90"><circle cx="22" cy="22" r="20" fill="none" stroke="#FFC72C" strokeWidth="2.5" strokeDasharray={`${(3 / 6) * 125.6} 125.6`} strokeLinecap="round" /></svg>
            </span>
            <span className="min-w-0 flex-1 text-left">
              <span className="block truncate text-callout font-bold text-ink">{RECIPE[resume.recipeId].name}</span>
              <span className="block text-caption text-ink-3">第 {resume.step + 1}/{RECIPE[resume.recipeId].steps.length} 步 · 昨日 20:16 暂停</span>
            </span>
            <span className="flex h-9 items-center gap-1 rounded-full bg-primary px-3.5 text-footnote font-bold text-white"><Play className="h-3.5 w-3.5 fill-white" />继续</span>
          </button>
        </div>
      )}

      {/* Seasonal dietary advice — styled like the reference's offer banner */}
      <div className="px-gutter pt-5">
        <div className="relative overflow-hidden rounded-panel bg-gradient-to-br from-[#EFE9FF] via-[#F3EEFF] to-[#FFF3D1] p-4 shadow-card">
          <span className="text-micro font-black tracking-[0.18em] text-primary">{term.name}食养</span>
          <h3 className="mt-1 text-title-2 text-ink">温润为主，少生冷</h3>
          <ul className="mt-2 space-y-1.5 pr-[96px] text-footnote text-ink-2">
            <li className="flex gap-1.5"><span className="text-primary">●</span>白萝卜、冬笋、白菜清甜应季，炖煮更易消化</li>
            <li className="flex gap-1.5"><span className="text-primary">●</span>橘子每 100 g 含维生素 C 约 19 mg，干燥时多补充</li>
            <li className="flex gap-1.5"><span className="text-primary">●</span>按你的「清淡」偏好，本周少油少盐</li>
          </ul>
          <div className="absolute bottom-3 right-2 flex items-end">
            <Art name="tangerine" size={46} className="-mr-3 drop-shadow-lg" /><Art name="x:daikon" size={62} className="drop-shadow-lg" />
          </div>
          <span className="absolute right-3 top-3 grid h-[58px] w-[58px] place-items-center rounded-full bg-primary text-center text-white shadow-cta">
            <span className="text-[11px] font-bold leading-3">宜<br /><span className="text-[17px] font-black leading-5">温补</span></span>
          </span>
        </div>
      </div>

      {/* Seasonal produce */}
      <section className="pt-6">
        <SectionHeader title="当季食材" sub={hasLocal ? `${prefs.city} · 本地当季优先` : '通用时令 · 本地资料暂缺'} action="看全部" onAction={() => push('J06', { kind: produce })} />
        <div className="px-gutter">
          <Segmented size="sm" value={produce} onChange={setProduce} options={[{ value: 'veg', label: '蔬菜' }, { value: 'fruit', label: '水果' }]} className="w-[180px]" />
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {produceIds.slice(0, 3).map((id) => <IngredientTile key={id} id={id} note={INGREDIENTS[id].supply === 'local' ? `本地 · ${INGREDIENTS[id].price?.v} 元/${INGREDIENTS[id].price?.per}` : undefined} />)}
          </div>
        </div>
      </section>

      {/* Personalised */}
      <section className="pt-6">
        <SectionHeader title="为你推荐" sub={`清淡 · ${prefs.serves} 人份 · 常用炒锅和汤锅`} action="调整偏好" onAction={() => { useApp.getState().switchTab('me'); useApp.getState().push('M02') }} />
        <div className="mx-gutter divide-y divide-line rounded-card bg-card px-3 shadow-card">
          <RecipeRow id="yanduxian" highlight={<span className="font-bold text-ok">冬笋本地当季 · 你收藏过</span>} />
          <RecipeRow id="bokchoy-shiitake" highlight={<span className="font-bold text-ok">13 分钟 · 清淡素菜</span>} />
          <RecipeRow id="yam-date-congee" highlight={<span className="font-bold text-ok">明早可做 · 健脾养胃</span>} />
        </div>
      </section>

      {/* Popular in city */}
      <section className="pt-6">
        <SectionHeader title={`${prefs.city}本周热门`} sub="按本周保存的下厨记录排序" />
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-gutter pb-1">
          {['pianerchuan', 'dongpo', 'longjing-shrimp', 'osmanthus-lotus'].map((id, i) => {
            const r = RECIPE[id]
            return (
              <button key={id} onClick={() => push('R02', { id })} className="press flex w-[236px] shrink-0 items-center gap-3 rounded-card bg-card p-2 pr-3 text-left shadow-card">
                <span className="relative">
                  <Dish art={r.art} bg="night" className="h-[60px] w-[60px]" rounded="rounded-thumb" steam={false} />
                  <span className="absolute -left-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-sun text-caption font-black text-ink ring-2 ring-white">{i + 1}</span>
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-callout font-bold text-ink">{r.name}</span>
                  <span className="block text-caption text-ink-3">{totalTime(r)} 分钟 · {r.cooks.toLocaleString()} 人做过</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Editorial story + calendar */}
      <section className="px-gutter pt-6">
        <button onClick={() => push('J08', {})} className="press flex h-[148px] w-full overflow-hidden rounded-panel bg-night text-left shadow-float">
          <span className="relative w-[56%] shrink-0">
            <Dish art={{ v: 'bowl', items: ['x:daikon', 'poultry-leg', 'x:goji'], liquid: '#F1DDB0' }} bg="night" className="absolute inset-0" />
          </span>
          <span className="flex min-w-0 flex-col justify-center gap-1 px-4">
            <span className="text-micro font-bold tracking-[0.16em] text-sun">{STORY.category} · 3 幕</span>
            <span className="font-serif text-title-2 text-white">{STORY.title}</span>
            <span className="line-clamp-2 text-caption text-white/70">外婆说，经过第一场寒潮的萝卜，只剩清甜。</span>
          </span>
        </button>
        <button onClick={() => push('J04', {})} className="press mt-2.5 flex h-14 w-full items-center gap-3 rounded-card bg-card px-4 shadow-card">
          <CalendarDays className="h-5 w-5 text-primary" /><span className="flex-1 text-left text-callout font-bold text-ink">查看全年 24 节气</span>
          <span className="text-caption text-ink-3">2026 · 第 21/24</span><ChevronRight className="h-4 w-4 text-ink-3" />
        </button>
      </section>
    </Page>
  )
}
