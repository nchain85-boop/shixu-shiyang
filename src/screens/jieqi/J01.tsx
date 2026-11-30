import { tr, trf, unitLabel, isEn, sep } from '@/lib/i18n'
import * as React from 'react'
import { MapPin, ChevronDown, Search, ArrowRight, Play, ChevronRight, CalendarDays, Leaf, Snowflake, Plus, ShoppingBasket, ShieldCheck, Star, Timer } from 'lucide-react'
import { Page, SectionHeader, RecipeCard, IngredientTile, RecipeRow } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { Art, Dish } from '@/art'
import { useApp } from '@/store/app'
import { useNowTerm } from '@/lib/term'
import { RECIPES, RECIPE, CUISINES, totalTime, type Recipe } from '@/data/recipes'
import { cartUnitFor, linePrice, scaleQty } from '@/lib/cart'
import { PHOTOS } from '@/data/photos'
import { INGREDIENTS } from '@/data/ingredients'
import { LOCAL_DATA, STORY, DEMO_NOW } from '@/data/misc'
import { cn } from '@/lib/utils'
import { fmtMD } from '@/lib/solar'

const SHORTCUTS = [
  { label: tr("时令食材"), art: 'x:daikon', go: ['J06', {}] },
  { label: tr("快手菜"), art: 'stopwatch', go: ['R01', { maxTime: 20, title: tr("快手菜") }] },
  { label: tr("汤炖"), art: 'pot-of-food', go: ['R01', { cats: ['soup', 'braise'], title: tr("汤炖") }] },
  { label: tr("甜品"), art: 'custard', go: ['R01', { cats: ['dessert'], title: tr("甜品") }] },
  { label: tr("日历"), art: 'spiral-calendar', go: ['J04', {}] },
  { label: tr("故事"), art: 'open-book', go: ['J08', {}] },
] as const

/** Ingredient budget for a recipe (seasonal pantry items excluded), as on R02. */
const budgetOf = (r: Recipe, serves: number) => Math.round(r.ings.reduce((sum, x) => { const c = cartUnitFor(x.id, scaleQty(x.q, r.serves, serves, x.u), x.u); return sum + (x.season ? 0 : linePrice(x.id, c.qty, c.unit)) }, 0))
/** Hero: the season's showcase dish, served at a larger crop than the card photos. */
const HERO_ID = 'hui-yipinguo'
// Whole, uncropped landscape photo (the pot is wide), anchored bottom-right so the headline sits on the dark top-left.
const HERO_SRC = PHOTOS['r:' + HERO_ID]?.url?.replace(/&w=\d+&h=\d+&fit=crop&crop=entropy/, '&w=1000')
const STORY_SRC = PHOTOS['r:shiitake-chicken']?.url?.replace(/&w=\d+&h=\d+/, '&w=700&h=392')
const pad = (n: number) => String(n).padStart(2, '0')

/** Live countdown to the next term, ticking from the demo clock. */
function useCountdown(target: Date) {
  const [now, setNow] = React.useState(() => DEMO_NOW.getTime())
  React.useEffect(() => { const t0 = Date.now(), base = DEMO_NOW.getTime(); const id = window.setInterval(() => setNow(base + Date.now() - t0), 1000); return () => window.clearInterval(id) }, [])
  const left = Math.max(0, target.getTime() - now)
  return { h: Math.floor(left / 3600000), m: Math.floor(left / 60000) % 60, s: Math.floor(left / 1000) % 60 }
}

export default function J01() {
  const { term, nextTerm, next, progress, daysLeft, dayOf, today } = useNowTerm()
  const push = useApp((s) => s.push)
  const prefs = useApp((s) => s.prefs)
  const openSheet = useApp((s) => s.openSheet)
  const sessions = useApp((s) => s.sessions)
  const cartCount = useApp((s) => s.cart.filter((l) => !l.done).length)
  const reduceMotion = useApp((s) => s.settings.reduceMotion)
  const [limit, setLimit] = React.useState<'all' | '10' | '20' | '30'>('all')
  const [produce, setProduce] = React.useState<'veg' | 'fruit'>('veg')
  const [cat, setCat] = React.useState(0)
  const [scrollY, setScrollY] = React.useState(0)
  const hasLocal = LOCAL_DATA.has(prefs.city)
  const cd = useCountdown(next.start)

  const seasonal = React.useMemo(() => {
    const order = ['daikon-chicken', 'bamboo-chicken', 'tomato-egg', 'yanduxian', 'pianerchuan', 'shiitake-chicken', 'pickled-bamboo', 'rock-sugar-pear']
    const pool = RECIPES.filter((r) => r.terms.includes(term.id))
    return [...order.map((id) => RECIPE[id]), ...pool.filter((r) => !order.includes(r.id))].filter((r) => limit === 'all' || totalTime(r) <= +limit)
  }, [term.id, limit])
  const badges: Record<string, { text: string; tone: 'night' | 'sun' | 'soft' }> = {
    'daikon-chicken': { text: tr("本地当季"), tone: 'night' }, 'bamboo-chicken': { text: tr("小雪推荐"), tone: 'sun' }, 'tomato-egg': { text: tr("你常做"), tone: 'soft' },
  }
  const produceIds = (produce === 'veg' ? ['daikon', 'bamboo', 'napa', 'bokchoy', 'shiitake'] : ['tangerine', 'apple', 'chestnut', 'persimmon', 'pear'])
  const resume = sessions.find((s) => s.recipeId === 'shiitake-chicken') ?? sessions[0]

  // "Best value combo" → a seasonal meal; "New arrival" → newest seasonal recipe
  const combo = ['daikon-chicken', 'bokchoy-shiitake', 'yam-date-congee'].map((id) => RECIPE[id])
  const comboPrice = combo.reduce((sum, r) => sum + budgetOf(r, prefs.serves), 0)
  const comboTime = Math.max(...combo.map(totalTime))
  const fresh = RECIPE['bamboo-chicken']
  const regions = (['zhe', 'yue', 'chuan', 'lu'] as const).map((id) => {
    const c = CUISINES.find((x) => x.id === id)!
    const rs = RECIPES.filter((r) => r.cuisine === id)
    const times = rs.map(totalTime)
    const top = [...rs].sort((a, b) => b.cooks - a.cooks)[0]
    return { ...c, n: rs.length, inSeason: rs.filter((r) => r.terms.includes(term.id)).length, rating: (rs.reduce((x, r) => x + r.rating, 0) / rs.length).toFixed(1), tMin: Math.min(...times), tMax: Math.max(...times), top }
  })
  const cookedThisTerm = RECIPES.filter((r) => r.terms.includes(term.id)).reduce((x, r) => x + r.cooks, 0)
  const steps = [
    { label: tr("选食材"), art: 'x:daikon', go: () => push('J06', {}) },
    { label: tr("挑做法"), art: 'pot-of-food', go: () => push('R01', { term: term.id, title: trf("{0}推荐", term.name) }) },
    { label: tr("列清单"), art: 'basket', go: () => useApp.getState().switchTab('cart') },
    { label: tr("跟着做"), art: 'cooking', go: () => (resume ? push('R05', { sessionId: resume.id }) : push('R02', { id: 'daikon-chicken' })) },
  ]

  return (
    <>
    <Page onScroll={setScrollY}>
      {/* Hero — full-bleed night panel (QuickBite) */}
      <section className="relative overflow-hidden rounded-b-hero bg-night pb-12 text-white" style={{ paddingTop: 'calc(var(--safe-top) + 2px)' }}>
        {/* Full-bleed hero photograph, faded into the night panel on the left, top and bottom */}
        <button onClick={() => push('R02', { id: HERO_ID })} aria-hidden tabIndex={-1} className="absolute bottom-[24px] right-[-30%] aspect-[3/2] w-[120%]">
          {HERO_SRC ? <img src={HERO_SRC} alt="" {...{ fetchpriority: "high" }} decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
            : <Dish art={RECIPE[HERO_ID].art} bg="night" className="absolute inset-0" />}
        </button>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(var(--c-night))_22%,rgb(var(--c-night)/.55)_38%,transparent_54%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-night/90 to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-night to-transparent" />
        {!reduceMotion && (
          <div className="snowfield pointer-events-none absolute inset-0" aria-hidden>
            {Array.from({ length: 16 }, (_, i) => <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDuration: `${6 + (i % 5)}s`, animationDelay: `${-i * 0.7}s`, opacity: 0.35 + (i % 3) * 0.2, width: 2 + (i % 3), height: 2 + (i % 3) }} />)}
          </div>
        )}
        {/* Brand bar */}
        <header className="relative flex items-center gap-2 px-gutter pt-1">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-sun text-night shadow-sun"><Leaf className="h-5 w-5" strokeWidth={2.6} /></span>
          <span className="min-w-0">
            <span className={cn("block whitespace-nowrap font-display font-black leading-5 tracking-tight", isEn() ? "text-[15px] max-[400px]:hidden" : "text-[19px] max-[360px]:hidden")}>{tr("时序食养")}</span>
            {!isEn() && <span className="block whitespace-nowrap text-[9px] font-bold tracking-[0.14em] text-sun max-[360px]:hidden">{tr("顺时 · 当季 · 好好吃")}</span>}
          </span>
          {!isEn() && <span aria-hidden className="mx-0.5 h-7 w-px bg-white/20 max-[360px]:hidden" />}
          <button onClick={() => openSheet({ name: 'j03', params: { from: 'J01' } })} aria-label={trf("当前地区 {0}，更换地区", tr(prefs.city))} className="press flex min-h-11 min-w-0 flex-1 items-center gap-1 text-left">
            <MapPin className="h-4 w-4 shrink-0 text-sun" strokeWidth={2.6} />
            <span className="min-w-0">{!isEn() && <span className="block whitespace-nowrap text-[10px] leading-3 text-white/60 max-[360px]:hidden">{tr("所在地区")}</span>}<span className="flex items-center gap-0.5 text-footnote font-bold"><span className="truncate">{tr(prefs.city)}</span><ChevronDown className="h-3.5 w-3.5 shrink-0 text-white/70" /></span></span>
          </button>
          <span className="flex shrink-0 gap-2">
            <button onClick={() => push('J02', {})} aria-label={tr("搜食谱、食材或节气")} className="press grid h-10 w-10 place-items-center rounded-full bg-primary shadow-cta"><Search className="h-[18px] w-[18px]" strokeWidth={2.6} /></button>
            <button onClick={() => useApp.getState().switchTab('cart')} aria-label={trf("购物车，{0} 项待买", cartCount)} className="press relative grid h-10 w-10 place-items-center rounded-full bg-sun text-night shadow-sun">
              <ShoppingBasket className="h-[18px] w-[18px]" strokeWidth={2.6} />
              {cartCount > 0 && <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-white px-1 text-[10px] font-black text-night ring-2 ring-night">{cartCount}</span>}
            </button>
          </span>
        </header>

        {/* Headline + plated dish */}
        <div className="relative mt-5 min-h-[252px] px-gutter">
          <button onClick={() => push('R02', { id: HERO_ID })} className="press glass-dark absolute right-gutter top-0 flex max-w-[46%] items-center gap-1.5 rounded-full py-1 pl-1 pr-3 text-left">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sun text-night"><Star className="h-3.5 w-3.5 fill-night" /></span>
            <span className="min-w-0"><span className="block text-[9px] font-bold leading-3 text-white/70">{tr("今日主推")}</span><span className="block truncate text-[12px] font-black leading-4">{RECIPE[HERO_ID].name}</span></span>
          </button>
          <div className="relative w-[64%] pt-7">
            <span className={cn('block font-bold text-white/60', isEn() ? 'text-[10px] tracking-[0.12em]' : 'text-caption tracking-[0.2em]')}>{trf("{0} · 第 {1} 天", tr("二十四节气 · 冬"), dayOf)}</span>
            <h1 className={cn('mt-1 font-display font-black tracking-tight drop-shadow-[0_2px_12px_rgba(0,0,0,.55)]', isEn() ? 'text-[36px] leading-[38px] max-[360px]:text-[30px] max-[360px]:leading-[34px]' : 'whitespace-nowrap text-[46px] leading-[50px] max-[360px]:text-[38px] max-[360px]:leading-[44px]')}>
              <span className="block">{term.name}</span>
              <span className="block text-sun drop-shadow-[0_2px_14px_rgba(255,199,44,.35)]">{tr("吃点暖的")}</span>
            </h1>
            <p className="mt-2 text-footnote text-white/85 [text-shadow:0_1px_6px_rgba(0,0,0,.7)]">{hasLocal ? term.hint : tr("通用时令：") + term.hint}<br /><span className="text-white/60">{trf("{0} · 今日 6° 小雨转阴", fmtMD(today))}</span></p>
            <button onClick={() => push('J05', { id: term.id })} className="press mt-3.5 inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full bg-sun pl-5 pr-1.5 text-subhead font-black text-night shadow-sun">
              {trf("看{0}", term.name)}<span className="grid h-8 w-8 place-items-center rounded-full bg-night"><ArrowRight className="h-4 w-4 text-white" strokeWidth={2.6} /></span>
            </button>
          </div>
          {/* "ETA" badge → days to next term */}
          <button onClick={() => push('J05', { id: nextTerm.id })} aria-label={trf("距{0}还有 {1} 天", nextTerm.name, daysLeft)} className="press glass-dark absolute bottom-[-6px] right-gutter flex w-[86px] flex-col items-center rounded-[14px] border border-white/25 px-2 py-2 text-center">
            <Snowflake className="h-4 w-4 text-sun" strokeWidth={2.6} />
            <span className="mt-0.5 whitespace-nowrap text-[11px] font-bold text-white/85">{trf("距{0}", nextTerm.name)}</span>
            <span className="flex items-baseline gap-0.5"><span className="tnum text-[30px] font-black leading-8 text-sun">{daysLeft}</span><span className="text-[11px] font-bold text-white/80">{tr("天")}</span></span>
            <span className="relative mt-1 h-1 w-full overflow-hidden rounded-full bg-white/20"><span className="absolute inset-y-0 left-0 rounded-full bg-sun" style={{ width: `${progress * 100}%` }} /></span>
          </button>
        </div>
      </section>

      {/* Category panel overlapping the hero */}
      <nav aria-label={tr("快捷入口")} className="relative z-10 mx-gutter -mt-8 rounded-panel bg-card p-2.5 shadow-float">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {SHORTCUTS.map((s, i) => (
            <button key={s.label} onClick={() => { setCat(i); push(s.go[0], s.go[1] as any) }} aria-current={cat === i ? 'true' : undefined}
              className={cn('press flex h-[80px] shrink-0 flex-col items-center justify-center gap-1 rounded-[12px] border transition-colors', isEn() ? 'w-[66px]' : 'w-[58px]', cat === i ? 'border-transparent bg-primary text-white shadow-cta' : 'border-line bg-card text-ink')}>
              <Art name={s.art} size={36} />
              <span className="whitespace-nowrap text-[12px] font-bold leading-4">{tr(s.label)}</span>
            </button>
          ))}
        </div>
      </nav>
      {!hasLocal && (
        <div className="px-gutter pt-2.5">
          <button onClick={() => push('J06', {})} className="press flex w-full items-center gap-2 rounded-input bg-sun-soft px-3.5 py-2.5 text-footnote text-[#6B4C00]">
            <MapPin className="h-4 w-4" />{trf("{0}时令资料暂缺 · 查看通用食材", tr(prefs.city))}<ChevronRight className="ml-auto h-4 w-4" />
          </button>
        </div>
      )}

      {/* Two-up feature cards */}
      <div className="grid grid-cols-2 gap-2.5 px-gutter pt-3.5">
        <article className="relative h-[212px] overflow-hidden rounded-card bg-card p-3 shadow-card">
          <div className="flex items-center justify-between gap-1">
            <h2 className="truncate text-[12px] font-black uppercase tracking-tight text-ink">{tr("节气套餐")}</h2>
            <button onClick={() => push('R01', { term: term.id, title: trf("{0}推荐", term.name) })} className="press h-6 shrink-0 rounded-full bg-primary px-2 text-[10px] font-bold text-white">{tr("看全部")}</button>
          </div>
          <button onClick={() => push('R02', { id: combo[0].id })} className="press absolute inset-x-0 bottom-0 top-10 text-left" aria-label={trf("{0}一餐：{1}", term.name, combo.map((r) => r.name).join(sep()))}>
            <span className={cn("w-[68%] px-3 font-black leading-5 text-ink line-clamp-2", isEn() ? "text-callout" : "text-subhead")}>{tr("一汤一菜一粥")}</span>
            <ul className={cn("mt-1 space-y-0.5 px-3 text-[11px] leading-[14px] text-ink-2", isEn() ? "w-[50%]" : "w-[62%]")}>
              {combo.map((r) => <li key={r.id} className="flex gap-1"><span className="text-primary">•</span><span className="line-clamp-1">{r.name}</span></li>)}
            </ul>
            <span className="absolute bottom-3 left-3 flex items-baseline gap-0.5"><span className="tnum text-[24px] font-black leading-7 text-primary">¥{comboPrice}</span><span className="text-[10px] font-bold text-ink-3">{trf("/{0}人", prefs.serves)}</span></span>
            <span className="absolute bottom-0 right-0 h-[100px] w-[52%] overflow-hidden rounded-tl-[12px]"><Dish art={combo[0].art} steam={false} className="absolute inset-0" /></span>
          </button>
          <span className="pointer-events-none absolute right-2.5 top-10 flex h-[50px] w-[50px] flex-col items-center justify-center rounded-[10px] bg-sun text-center text-night shadow-sun">
            <span className="text-[9px] font-black leading-3">{tr("共")}</span><span className="tnum text-[17px] font-black leading-5">{comboTime}</span><span className="text-[9px] font-black leading-3">{tr("分钟")}</span>
          </span>
        </article>

        <article className="relative h-[212px] overflow-hidden rounded-card bg-card p-3 shadow-card">
          <div className="flex items-center justify-between gap-1">
            <h2 className="truncate text-[12px] font-black uppercase tracking-tight text-ink">{tr("新上架")}</h2>
            <button onClick={() => push('R01', { term: term.id, title: trf("{0}推荐", term.name) })} className="press h-6 shrink-0 rounded-full bg-primary px-2 text-[10px] font-bold text-white">{tr("看全部")}</button>
          </div>
          <button onClick={() => push('R02', { id: fresh.id })} className="press absolute inset-x-0 bottom-0 top-10 text-left" aria-label={fresh.name}>
            <span className="ml-3 inline-block rounded-full bg-violet-soft px-2 py-0.5 text-[10px] font-black tracking-wider text-primary-700">NEW</span>
            <span className="mt-1.5 w-[52%] px-3 text-callout font-black leading-5 text-ink line-clamp-2">{fresh.name}</span>
            <span className="mt-0.5 block px-3 text-[10px] font-bold text-ink-3">{trf("{0} 分钟 · ★ {1}", totalTime(fresh), fresh.rating)}</span>
            <span className="absolute bottom-3 left-3 tnum text-[24px] font-black leading-7 text-primary">¥{budgetOf(fresh, prefs.serves)}</span>
            <span className="absolute bottom-0 right-0 top-0 w-[48%] overflow-hidden rounded-tl-[12px]"><Dish art={fresh.art} steam={false} className="absolute inset-0" /></span>
          </button>
          <button onClick={() => openSheet({ name: 'c02', params: { mode: 'recipe', recipeId: fresh.id, serves: prefs.serves } })} aria-label={trf("把{0}的食材加入购物车", fresh.name)}
            className="press absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-sun text-night shadow-sun"><Plus className="h-5 w-5" strokeWidth={3} /></button>
        </article>
      </div>

      {/* Four-step band (Build your own meal) */}
      <section className="px-gutter pt-3.5">
        <div className="rounded-panel bg-night p-4 text-white shadow-float">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-headline font-black uppercase">{tr("做一顿节气饭")}</h2>
              <p className="text-caption text-white/65">{tr("顺着节气，四步上桌")}</p>
            </div>
            <button onClick={() => push('J06', {})} className="press flex h-10 shrink-0 items-center gap-1 rounded-full bg-sun pl-4 pr-2 text-footnote font-black text-night shadow-sun">{tr("开始做")}<ChevronRight className="h-4 w-4" strokeWidth={3} /></button>
          </div>
          <ol className="mt-3.5 flex items-start justify-between">
            {steps.map((st, i) => (
              <React.Fragment key={st.label}>
                {i > 0 && <li aria-hidden className="mt-[26px] h-px flex-1 border-t border-dashed border-white/30" />}
                <li className="w-[64px] shrink-0">
                  <button onClick={st.go} className="press flex w-full flex-col items-center gap-1">
                    <span className="relative grid h-[52px] w-[52px] place-items-center rounded-full border border-white/20 bg-white/[.08]">
                      <Art name={st.art} size={30} />
                      <span className="absolute -left-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-white text-[11px] font-black text-night">{i + 1}</span>
                    </span>
                    <span className="whitespace-nowrap text-[11px] font-bold text-white/85">{st.label}</span>
                  </button>
                </li>
              </React.Fragment>
            ))}
          </ol>
        </div>
      </section>

      {/* Regional cuisines (Popular restaurants) */}
      <section className="pt-5">
        <SectionHeader title={tr("热门地方菜")} action={tr("看全部")} onAction={() => useApp.getState().switchTab('recipes')} />
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-gutter pb-1">
          {regions.map((c) => (
            <button key={c.id} onClick={() => push('R01', { cuisine: c.id, title: c.label })} className="press flex w-[196px] shrink-0 items-center gap-2.5 rounded-card bg-card p-2 pr-2.5 text-left shadow-card">
              <span className="relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-[10px] bg-night">
                <Dish art={c.top.art} bg="night" rounded="rounded-[10px]" steam={false} className="absolute inset-0" />
                <span aria-hidden className="absolute inset-x-0 bottom-0 bg-night/75 py-px text-center text-[10px] font-black text-sun">{c.label}</span>
              </span>
              <span className="min-w-0">
                <span className="block truncate text-footnote font-black text-ink">{c.label}</span>
                <span className="flex items-center gap-0.5 text-[11px] font-bold text-ink-2"><Star className="h-3 w-3 fill-sun text-sun" />{c.rating}<span className="font-normal text-ink-3">{trf(" · {0} 道", c.n)}</span></span>
                <span className="block text-[11px] text-ink-3">{trf("{0}–{1} 分钟", c.tMin, c.tMax)}</span>
                <span className="block text-[11px] font-bold text-ok">{c.inSeason ? trf("{0} 道当季", c.inSeason) : c.sub}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Countdown band (Flash offers) */}
      <section className="px-gutter pt-4">
        <div className="flex items-stretch gap-3 rounded-panel bg-primary p-3 text-white shadow-cta">
          <div className="flex shrink-0 flex-col justify-center pl-1">
            <span className="flex items-center gap-1 whitespace-nowrap text-footnote font-black uppercase"><Timer className="h-4 w-4 text-sun" strokeWidth={2.6} />{tr("节气倒计时")}</span>
            <span className="mt-2 flex items-start gap-1" role="timer" aria-label={trf("还有 {0} 小时 {1} 分", cd.h, cd.m)}>
              {[[cd.h, tr("时")], [cd.m, tr("分")], [cd.s, tr("秒")]].map(([v, l], i) => (
                <React.Fragment key={i}>
                  {i > 0 && <span className="pt-1 text-headline font-black text-white/70">:</span>}
                  <span className="flex flex-col items-center"><span className="tnum grid h-9 min-w-[36px] place-items-center rounded-[10px] border border-white/35 bg-white/10 px-1 text-headline font-black">{pad(v as number)}</span><span className="mt-0.5 text-[9px] font-bold text-white/70">{l}</span></span>
                </React.Fragment>
              ))}
            </span>
          </div>
          <button onClick={() => push('J05', { id: nextTerm.id })} className="press relative flex min-w-0 flex-1 flex-col justify-center rounded-[12px] bg-card p-3 pr-11 text-left text-ink">
            <span className="text-[11px] font-bold text-ink-3">{trf("{0} · {1}", nextTerm.name, fmtMD(next.start))}</span>
            <span className="text-headline font-black leading-5">{tr("提前备好")} <span className="text-primary">{nextTerm.foods.length}</span> {tr("样")}</span>
            <span className="mt-1.5 w-fit max-w-full truncate rounded-full bg-sun px-2 py-0.5 text-[10px] font-black text-night">{nextTerm.foods.map((id) => INGREDIENTS[id]?.name).filter(Boolean).join(sep())}</span>
            <span className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-primary text-white"><ArrowRight className="h-4 w-4" strokeWidth={2.6} /></span>
          </button>
        </div>
      </section>

      {/* Seasonal shelf */}
      <section className="pt-6" aria-labelledby="eat">
        <SectionHeader id="eat" title={tr("这个节气吃什么")} action={tr("看全部")} onAction={() => push('R01', { term: term.id, title: trf("{0}推荐", term.name) })} />
        <div className="px-gutter pb-3">
          <Segmented size="sm" value={limit} onChange={setLimit} options={[{ value: 'all', label: tr("不限") }, { value: '10', label: tr("10 分钟") }, { value: '20', label: tr("20 分钟") }, { value: '30', label: tr("30 分钟") }]} />
        </div>
        {seasonal.length ? (
          <div className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-gutter pb-2 scroll-px-gutter">
            {seasonal.slice(0, 8).map((r) => <RecipeCard key={r.id} id={r.id} width={160} badge={badges[r.id]} reason={r.reason} />)}
          </div>
        ) : (
          <div className="mx-gutter flex items-center justify-between rounded-card bg-card px-4 py-3 shadow-card">
            <span className="text-footnote text-ink-2">{trf("{0} 分钟内暂时没有{1}菜", limit, term.name)}</span>
            <button onClick={() => setLimit(limit === '10' ? '20' : '30')} className="press h-9 rounded-full bg-violet-soft px-3 text-footnote font-bold text-primary-700">{trf("放宽到 {0} 分钟", limit === '10' ? 20 : 30)}</button>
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
              <span className="block text-caption text-ink-3">{trf("第 {0}/{1} 步 · 昨日 20:16 暂停", resume.step + 1, RECIPE[resume.recipeId].steps.length)}</span>
            </span>
            <span className="flex h-9 items-center gap-1 rounded-full bg-primary px-3.5 text-footnote font-bold text-white"><Play className="h-3.5 w-3.5 fill-white" />{tr("继续")}</span>
          </button>
        </div>
      )}

      {/* Seasonal dietary advice — styled like the reference's offer banner */}
      <div className="px-gutter pt-5">
        <div className="relative overflow-hidden rounded-panel bg-gradient-to-br from-violet-soft via-violet-mist to-[#FFF3D1] p-4 shadow-card">
          <span className="text-micro font-black tracking-[0.18em] text-primary">{trf("{0}食养", term.name)}</span>
          <h3 className="mt-1 pr-[64px] text-title-2 text-ink">{tr("温润为主，少生冷")}</h3>
          <ul className="mt-2 space-y-1.5 pr-[96px] text-footnote text-ink-2">
            <li className="flex gap-1.5"><span className="text-primary">●</span>{tr("白萝卜、冬笋、白菜清甜应季，炖煮更易消化")}</li>
            <li className="flex gap-1.5"><span className="text-primary">●</span>{tr("橘子每 100 g 含维生素 C 约 19 mg，干燥时多补充")}</li>
            <li className="flex gap-1.5"><span className="text-primary">●</span>{tr("按你的「清淡」偏好，本周少油少盐")}</li>
          </ul>
          <div className="absolute bottom-3 right-2 flex items-end">
            <Art name="tangerine" size={46} className="-mr-3 drop-shadow-lg" /><Art name="x:daikon" size={62} className="drop-shadow-lg" />
          </div>
          <span className="absolute right-3 top-3 grid h-[58px] w-[58px] place-items-center rounded-full bg-primary text-center text-white shadow-cta">
            <span className="text-[11px] font-bold leading-3">{tr("宜")}<br /><span className="text-[17px] font-black leading-5">{tr("温补")}</span></span>
          </span>
        </div>
      </div>

      {/* Seasonal produce */}
      <section className="pt-6">
        <SectionHeader title={tr("当季食材")} sub={hasLocal ? trf("{0} · 本地当季优先", tr(prefs.city)) : tr("通用时令 · 本地资料暂缺")} action={tr("看全部")} onAction={() => push('J06', { kind: produce })} />
        <div className="px-gutter">
          <Segmented size="sm" value={produce} onChange={setProduce} options={[{ value: 'veg', label: tr("蔬菜") }, { value: 'fruit', label: tr("水果") }]} className="w-[180px]" />
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {produceIds.slice(0, 3).map((id) => <IngredientTile key={id} id={id} note={INGREDIENTS[id].supply === 'local' ? trf("本地 · {0} 元/{1}", INGREDIENTS[id].price?.v, unitLabel(INGREDIENTS[id].price?.per ?? '')) : undefined} />)}
          </div>
        </div>
      </section>

      {/* Personalised */}
      <section className="pt-6">
        <SectionHeader title={tr("为你推荐")} sub={trf("清淡 · {0} 人份 · 常用炒锅和汤锅", prefs.serves)} action={tr("调整偏好")} onAction={() => { useApp.getState().switchTab('me'); useApp.getState().push('M02') }} />
        <div className="mx-gutter divide-y divide-line rounded-card bg-card px-3 shadow-card">
          <RecipeRow id="yanduxian" highlight={<span className="font-bold text-ok">{tr("冬笋本地当季 · 你收藏过")}</span>} />
          <RecipeRow id="bokchoy-shiitake" highlight={<span className="font-bold text-ok">{tr("13 分钟 · 清淡素菜")}</span>} />
          <RecipeRow id="yam-date-congee" highlight={<span className="font-bold text-ok">{tr("明早可做 · 健脾养胃")}</span>} />
        </div>
      </section>

      {/* Popular in city */}
      <section className="pt-6">
        <SectionHeader title={trf("{0}本周热门", tr(prefs.city))} sub={tr("按本周保存的下厨记录排序")} />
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
                  <span className="block text-caption text-ink-3">{trf("{0} 分钟 · {1} 人做过", totalTime(r), r.cooks.toLocaleString())}</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Social proof strip */}
      <section className="px-gutter pt-6">
        <button onClick={() => push('R01', { term: term.id, title: trf("{0}推荐", term.name) })} className="press flex w-full items-center gap-2.5 rounded-panel bg-night px-3.5 py-3 text-left text-white shadow-float">
          <ShieldCheck className="h-8 w-8 shrink-0 text-sun" strokeWidth={2} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-footnote font-bold">{tr("大家都在做")}</span>
            <span className="block truncate text-[10px] text-white/60">{tr("来自真实下厨记录")}</span>
          </span>
          <span className="h-8 w-px bg-white/20" />
          <span className="shrink-0">
            <span className="flex items-center gap-1"><span className="text-title-3 font-black">4.8</span><span className="flex">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-3 w-3 fill-sun text-sun" />)}</span></span>
            <span className="block text-[10px] text-white/60">{trf("{0} 人做过", cookedThisTerm.toLocaleString())}</span>
          </span>
          <span className="flex shrink-0 -space-x-2">
            {['林', '周', '陈'].map((n, i) => <span key={n} className="grid h-7 w-7 place-items-center rounded-full text-[11px] font-black text-white ring-2 ring-night" style={{ background: ['rgb(var(--c-primary))', '#1F9A8A', '#D9622B'][i] }}>{isEn() ? ['L', 'Z', 'C'][i] : n}</span>)}
            <span className="grid h-7 w-7 place-items-center rounded-full bg-primary ring-2 ring-night"><Plus className="h-4 w-4" strokeWidth={3} /></span>
          </span>
        </button>
      </section>

      {/* Editorial story + calendar */}
      <section className="px-gutter pt-6">
        <button onClick={() => push('J08', {})} className="press relative block h-[196px] w-full overflow-hidden rounded-panel bg-night text-left shadow-float">
          {STORY_SRC ? <img src={STORY_SRC} alt="" width={700} height={392} decoding="async" draggable={false} className="absolute left-0 top-0 block h-[196px] w-full object-cover" />
            : <Dish art={{ ...RECIPE['shiitake-chicken'].art, v: 'bowl' }} bg="night" className="absolute inset-0" />}
          <span aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgb(var(--c-night))_8%,rgb(var(--c-night)/.75)_38%,transparent_72%)]" />
          <span className="glass-dark absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-black tracking-[0.12em] text-sun">{trf("{0} · 3 幕", STORY.category)}</span>
          <span className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-4">
            <span className="min-w-0 flex-1">
              <span className={cn('block font-serif text-white', isEn() ? 'text-title-3 line-clamp-2' : 'text-title-2')}>{STORY.title}</span>
              <span className="mt-0.5 block truncate text-caption text-white/75">{tr("外婆说，经过第一场寒潮的萝卜，只剩清甜。")}</span>
            </span>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sun text-night shadow-sun"><ArrowRight className="h-4 w-4" strokeWidth={2.6} /></span>
          </span>
        </button>
        <button onClick={() => push('J04', {})} className="press mt-2.5 flex h-14 w-full items-center gap-3 rounded-card bg-card px-4 shadow-card">
          <CalendarDays className="h-5 w-5 text-primary" /><span className="flex-1 text-left text-callout font-bold text-ink">{tr("查看全年 24 节气")}</span>
          <span className="text-caption text-ink-3">{tr("2026 · 第 21/24")}</span><ChevronRight className="h-4 w-4 text-ink-3" />
        </button>
      </section>
    </Page>
    {/* Night scrim keeps the light status bar legible once the hero scrolls away */}
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[54px] bg-night/90 backdrop-blur-md transition-opacity" style={{ opacity: Math.min(1, Math.max(0, (scrollY - 200) / 80)) }} />
    </>
  )
}
