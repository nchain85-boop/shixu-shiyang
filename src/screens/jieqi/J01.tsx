import { tr, trf, tSoft, unitLabel, isEn, sep } from '@/lib/i18n'
import * as React from 'react'
import { MapPin, ChevronDown, Search, ArrowRight, Play, ChevronRight, CalendarDays, Plus, ShieldCheck, Star, Timer, Carrot, Soup, CakeSlice, BookOpen, Clock, Flame, Users, Wallet, Heart, ChefHat, ClipboardList, CookingPot  , X } from 'lucide-react'
import { Page, SectionHeader, RecipeCard, IngredientTile, RecipeRow } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { Art, Dish } from '@/art'
import { useApp } from '@/store/app'
import { useNowTerm } from '@/lib/term'
import { RECIPES, RECIPE, CUISINES, totalTime, DIFF } from '@/data/recipes'
import { SET_MEAL, NEW_IN, TODAY_PICK_ORDER, mealFacts, cutout, type MealFacts } from '@/data/meal-info'
import { BrandLockup, Avatar } from '@/components/brand'
import { photoFor } from '@/data/photos'
import { INGREDIENTS } from '@/data/ingredients'
import { LOCAL_DATA, STORY, DEMO_NOW } from '@/data/misc'
import { cn } from '@/lib/utils'
import { morphTo } from '@/lib/morph'
import { fmtMD, fmtTime } from '@/lib/solar'
import { TermSeal } from '@/components/term-seal'
import { RatingStars } from '@/components/ds'
import { Icon3D, type Icon3DName } from '@/art/icons3d'
import { RESTAURANTS } from '@/data/restaurants'
import { stats } from '@/lib/stats'
import { remainingOf } from '@/lib/timer'

const SHORTCUTS: { label: string; icon: Icon3DName; go: [string, Record<string, any>] }[] = [
  { label: "时令食材", icon: 'basket', go: ['J06', {}] },
  { label: "快手菜", icon: 'pan', go: ['R01', { maxTime: 20, title: tr("快手菜") }] },
  { label: "汤炖", icon: 'stewpot', go: ['R01', { cats: ['soup', 'braise'], title: tr("汤炖") }] },
  { label: "甜品", icon: 'pudding', go: ['R01', { cats: ['dessert'], title: tr("甜品") }] },
  { label: "日历", icon: 'calendar', go: ['J04', {}] },
  { label: "故事", icon: 'book', go: ['J08', {}] },
]

/** Hero: the season's showcase dish, shown as a full-bleed photograph that fades into the page. */
const HERO_ID = 'hui-yipinguo'
// Owner photo (bundled, full 2400px so 3x screens stay sharp)
const HERO_SRC = import.meta.env.BASE_URL + 'photos/dishes/hui-yipinguo-hero.jpg'
// The story is about daikon and chicken soup: use the owner's photo of that dish (bundled locally)
const STORY_SRC = photoFor('r:daikon-chicken')
const pad = (n: number) => String(n).padStart(2, '0')

/** Live countdown to the next term, ticking from the demo clock. */
function useCountdown(target: Date) {
  const [now, setNow] = React.useState(() => DEMO_NOW.getTime())
  React.useEffect(() => { const t0 = Date.now(), base = DEMO_NOW.getTime(); const id = window.setInterval(() => setNow(base + Date.now() - t0), 1000); return () => window.clearInterval(id) }, [])
  const left = Math.max(0, target.getTime() - now)
  return { h: Math.floor(left / 3600000), m: Math.floor(left / 60000) % 60, s: Math.floor(left / 1000) % 60 }
}

/** The season's signature over the hero: snow in winter, petals in spring, light motes in summer, leaves in autumn. */
function SeasonMotif({ season }: { season: string }) {
  const n = season === 'summer' ? 12 : 14
  if (season === 'winter') return (
    <div className="snowfield pointer-events-none absolute inset-x-0 top-0 h-[300px]" aria-hidden>
      {Array.from({ length: n }, (_, i) => <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDuration: `${6 + (i % 5)}s`, animationDelay: `${-i * 0.7}s`, opacity: 0.3 + (i % 3) * 0.18, width: 2 + (i % 3), height: 2 + (i % 3) }} />)}
    </div>
  )
  return (
    <div className={`motif motif-${season} pointer-events-none absolute inset-x-0 top-0 h-[330px] overflow-hidden`} aria-hidden>
      {Array.from({ length: n }, (_, i) => <span key={i} style={{ left: `${(i * 37 + 5) % 96}%`, animationDuration: `${(season === 'summer' ? 7 : 9) + (i % 5) * 1.3}s`, animationDelay: `${-i * 1.1}s`, opacity: 0.55 + (i % 3) * 0.15, transform: `scale(${0.8 + (i % 3) * 0.2})` }} />)}
    </div>
  )
}

/** Photo with a same-size shimmer placeholder, so the layout never jumps when it arrives. */
function Photo({ src, className, imgClassName, alt = '', priority }: { src?: string; className?: string; imgClassName?: string; alt?: string; priority?: boolean }) {
  const [loaded, setLoaded] = React.useState(false)
  return (
    <span className={cn('block overflow-hidden', !loaded && 'img-skel', className)}>
      {src && <img src={src} alt={alt} decoding="async" draggable={false} {...(priority ? { fetchpriority: 'high' } : { loading: 'lazy' as const })} onLoad={() => setLoaded(true)} data-loaded={loaded || undefined} className={cn('fade-img food-grade h-full w-full object-cover', imgClassName)} />}
    </span>
  )
}

/** Small line-icon fact: a clock, people, cost… */
function Fact({ Icon, children }: { Icon: typeof Clock; children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1 whitespace-nowrap"><Icon className="h-3.5 w-3.5 shrink-0 text-ink-3" aria-hidden />{children}</span>
}

/** Dish card for the 节气套餐 / 新上架 row: transparent dish on the page colour, then facts in four levels. */
function MealCard({ eyebrow, title, lines, ariaLines, facts, servesLabel, tag, img, onOpen, extra }: {
  eyebrow: string; title: string; lines: React.ReactNode; ariaLines: string; facts: MealFacts; servesLabel?: string; tag?: string; img?: string; onOpen: () => void; extra?: React.ReactNode
}) {
  // Six shared rows (subgrid) so both cards line up: eyebrow · image · title · lines · facts · rating
  return (
    <article className="relative row-span-6 grid min-w-0 grid-rows-subgrid gap-0">
      <h3 className="text-micro font-bold tracking-[0.14em] text-ink-3">{eyebrow}</h3>
      <button onClick={onOpen} className="press-card row-span-5 grid grid-rows-subgrid gap-0 text-left" aria-label={`${title}：${ariaLines}`}>
        <span className="relative block aspect-square w-full">
          <span aria-hidden className="absolute inset-x-[8%] bottom-[6%] h-[14%] rounded-[50%] bg-[rgb(var(--c-shadow)/.10)] blur-[10px]" />
          {img && <img src={img} alt="" loading="lazy" decoding="async" draggable={false} className="relative h-full w-full object-contain drop-shadow-[0_10px_14px_rgb(var(--c-shadow)/.18)]" />}
        </span>
        <span className={cn('mt-1 block font-serif font-bold leading-[21px] text-ink line-clamp-2', isEn() ? 'text-callout' : 'text-headline')}>{title}</span>
        <span className="mt-0.5 block text-caption leading-4 text-ink-2">{lines}</span>
        {/* 准备 · 适合 on one row, 烹饪 · 成本 on the next */}
        <span className="mt-2 grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-x-1.5 gap-y-1 self-start text-caption leading-4 text-ink-2 [&>span]:min-w-0 [&>span]:overflow-hidden">
          <Fact Icon={Clock}>{trf("准备 {0}min", facts.prep)}</Fact>
          <Fact Icon={Users}>{trf("适合 {0} 人", servesLabel ?? facts.serves)}</Fact>
          <Fact Icon={Flame}>{trf("烹饪 {0}min", facts.cook)}</Fact>
          <Fact Icon={Wallet}>{trf("约 ¥{0}–{1}", facts.cost[0], facts.cost[1])}</Fact>
        </span>
        <span className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 self-start text-micro leading-4">
          <span className="inline-flex items-center gap-1 whitespace-nowrap"><RatingStars value={facts.score} size={13} label={trf("推荐指数 {0}，满分 5（系统估算，不是用户评分）", facts.score.toFixed(1))} /><span className="tnum font-semibold text-ink-2">{facts.score.toFixed(1)}</span></span>
          {tag && <span className="whitespace-nowrap rounded-full bg-[rgb(var(--c-soft))] px-1.5 py-px font-semibold text-violet-ink">{tag}</span>}
        </span>
      </button>
      {extra}
    </article>
  )
}

export default function J01() {
  const { term, nextTerm, next, dayOf, today, start } = useNowTerm()
  // Whole days left to the next term (rounded down, as the old countdown showed: 8 天 16:07:54 → 8)
  const daysLeft = Math.max(0, Math.floor((next.start.getTime() - DEMO_NOW.getTime()) / 864e5))
  const jjKey = term.id + start.getFullYear()
  const showJiaojie = useApp((s) => dayOf === 1 && !s.seenJiaojie.includes(jjKey))
  const push = useApp((s) => s.push)
  const prefs = useApp((s) => s.prefs)
  const sessions = useApp((s) => s.sessions)
  const favs = useApp((s) => s.favRecipes)
  const toggleFav = useApp((s) => s.toggleFavRecipe)
  const signedIn = useApp((s) => s.account.status === 'user')
  const reduceMotion = useApp((s) => s.settings.reduceMotion)
  const themeSetting = useApp((s) => s.settings.seasonTheme)
  const motifSeason = !themeSetting || themeSetting === 'auto' ? term.season : themeSetting
  const [limit, setLimit] = React.useState<'all' | '10' | '20' | '30'>('all')
  const [produce, setProduce] = React.useState<'veg' | 'fruit'>('veg')
  const [scrollY, setScrollY] = React.useState(0)
  const [favBump, setFavBump] = React.useState(0)
  // 今日主推 buttons turn yellow while pressed
  const [pressed, setPressed] = React.useState<'view' | 'cook' | null>(null)
  const [picksTab, setPicksTab] = React.useState<'you' | 'city'>('you')
  const hasLocal = LOCAL_DATA.has(prefs.city)
  const cd = useCountdown(next.start)

  const seasonal = React.useMemo(() => {
    const order = ['daikon-chicken', 'bamboo-chicken', 'tomato-egg', 'yanduxian', 'pianerchuan', 'shiitake-chicken', 'pickled-bamboo', 'rock-sugar-pear']
    const pool = RECIPES.filter((r) => r.terms.includes(term.id))
    return [...order.map((id) => RECIPE[id]), ...pool.filter((r) => !order.includes(r.id))].filter((r) => limit === 'all' || totalTime(r) <= +limit)
  }, [term.id, limit])
  const badges: Record<string, { text: string; tone: 'night' | 'sun' | 'soft' }> = {
    'daikon-chicken': { text: tr("本地当季"), tone: 'night' }, 'bamboo-chicken': { text: trf("{0}推荐", term.name), tone: 'sun' }, 'tomato-egg': { text: tr("你常做"), tone: 'soft' },
  }
  const produceIds = (produce === 'veg' ? ['daikon', 'bamboo', 'napa', 'bokchoy', 'shiitake'] : ['tangerine', 'apple', 'chestnut', 'persimmon', 'pear'])
  // The unfinished cooking task shown in the floating bar: the most recently active session
  const task = [...sessions].filter((x) => RECIPE[x.recipeId]).sort((a, b) => (b.pausedAt ?? b.startedAt) - (a.pausedAt ?? a.startedAt))[0]

  // 节气套餐 (one soup, one vegetable, one congee) and 新上架; facts come from meal-info.ts
  const combo = SET_MEAL.recipes.map((id) => RECIPE[id])
  const comboFacts = mealFacts(SET_MEAL.recipes, term.id, { ...prefs, serves: SET_MEAL.servesFor })
  const fresh = RECIPE[NEW_IN]
  const freshFacts = mealFacts([NEW_IN], term.id, prefs)
  // 今日主推菜品: first in-season candidate not already shown in the hero or the cards above
  const shown = new Set([HERO_ID, ...SET_MEAL.recipes, NEW_IN])
  const pick = RECIPE[TODAY_PICK_ORDER.find((id) => RECIPE[id] && !shown.has(id) && RECIPE[id].terms.includes(term.id)) ?? TODAY_PICK_ORDER[0]]
  const pickFacts = mealFacts([pick.id], term.id, prefs)
  const pickFav = favs.includes(pick.id)
  const pictured = new Set([HERO_ID, ...SET_MEAL.recipes, NEW_IN, pick.id, ...seasonal.slice(0, 8).map((r) => r.id), 'yanduxian', 'bokchoy-shiitake', 'yam-date-congee', 'shiitake-chicken'])
  const regions = (['zhe', 'yue', 'chuan', 'lu'] as const).map((id) => {
    const c = CUISINES.find((x) => x.id === id)!
    const rs = RECIPES.filter((r) => r.cuisine === id)
    const times = rs.map(totalTime)
    // Representative photo: the most-cooked dish not already pictured higher up the page (no repeated images)
    const byCooks = [...rs].sort((a, b) => b.cooks - a.cooks)
    const top = byCooks.find((r) => !pictured.has(r.id) && r.art.photo) ?? byCooks[0]
    pictured.add(top.id)
    return { ...c, n: rs.length, inSeason: rs.filter((r) => r.terms.includes(term.id)).length, rating: (rs.reduce((x, r) => x + r.rating, 0) / rs.length).toFixed(1), tMin: Math.min(...times), tMax: Math.max(...times), top }
  })
  const cookedThisTerm = RECIPES.filter((r) => r.terms.includes(term.id)).reduce((x, r) => x + r.cooks, 0)

  return (
    <>
    <Page onScroll={(y) => { setScrollY(y); useApp.getState().setHeroScrolled(y > 300) }} bottom={task ? <CookingTask sessionId={task.id} /> : undefined}>
      {/* Hero — full-bleed photograph that dissolves into the page colour (no card, no rounded corners).
          The photo runs under the status bar; padding (not margin, which would collapse) clears it. */}
      <section className="relative" style={{ paddingTop: 'calc(var(--safe-top) - 2px)' }}>
        <button onClick={(e) => morphTo(e.currentTarget.querySelector('img'), () => push('R02', { id: HERO_ID }))} aria-hidden tabIndex={-1} className="absolute inset-x-0 top-0 block h-[492px] w-full">
          {HERO_SRC ? <Photo src={HERO_SRC} priority className="h-full w-full" imgClassName="object-[50%_50%]" />
            : <Dish art={RECIPE[HERO_ID].art} bg="night" className="absolute inset-0" />}
        </button>
        {/* Top scrim for the status bar and top bar; bottom fade starts at ~58% and ends exactly on the page colour */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/55 via-black/20 to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[492px] bg-[linear-gradient(180deg,rgb(var(--c-bg)/0)_0%,rgb(var(--c-bg)/0)_55%,rgb(var(--c-bg)/.62)_64%,rgb(var(--c-bg)/.93)_74%,rgb(var(--c-bg))_86%)]" />
        {!reduceMotion && <SeasonMotif season={motifSeason} />}

        {/* Top bar — compact: mark, name, region, search, avatar on one centre line */}
        <header className="relative flex h-11 items-center gap-1.5 px-gutter text-white">
          <BrandLockup size={26} hideNameBelow="max-[340px]:hidden" />
          <button onClick={() => useApp.getState().openSheet({ name: 'j03', params: { from: 'J01' } })} aria-label={trf("当前地区 {0}，更换地区", tr(prefs.city))}
            className="press ml-1 flex h-11 min-w-0 items-center">
            <span className="glass-dark flex h-7 min-w-0 items-center gap-1 rounded-full pl-2 pr-1.5 text-footnote font-semibold">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden /><span className="truncate">{tr(prefs.city)}</span><ChevronDown className="h-3 w-3 shrink-0 opacity-80" aria-hidden />
            </span>
          </button>
          <span className="ml-auto flex shrink-0 items-center">
            <button onClick={() => push('J02', {})} aria-label={tr("搜食谱、食材或节气")} className="press grid h-11 w-11 place-items-center">
              <span className="glass-dark grid h-8 w-8 place-items-center rounded-full"><Search className="h-[18px] w-[18px]" aria-hidden /></span>
            </button>
            <button onClick={() => { const st = useApp.getState(); if (signedIn) { st.switchTab('me'); st.popToRoot('me') } else st.openAuth() }}
              aria-label={signedIn ? tr("我的主页") : tr("登录或注册")} className="press -mr-1.5 grid h-11 w-11 place-items-center rounded-full">
              <Avatar size={28} ring />
            </button>
          </span>
        </header>

        {/* Headline sits in the faded lower part of the photograph */}
        <div className="relative px-gutter pt-[214px]">
          {/* Countdown to the next solar term (moved from 本节气), from the solar-term dates */}
          <button onClick={() => push('J05', { id: nextTerm.id })} className="press -ml-0.5 mb-2 flex h-11 items-center" aria-label={trf("距{0}还有 {1} 天 {2} 小时，查看{0}", nextTerm.name, Math.floor(cd.h / 24), cd.h % 24)}>
            <span className="glass-dark inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-footnote font-semibold text-white">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden />{trf("距{0}", nextTerm.name)}<span className="tnum" role="timer" aria-live="off">{trf("{0}天", Math.floor(cd.h / 24))} {`${pad(cd.h % 24)}:${pad(cd.m)}:${pad(cd.s)}`}</span>
            </span>
          </button>
          <h1 className={cn('font-editorial font-bold tracking-tight text-ink [text-shadow:0_1px_18px_rgb(var(--c-bg)/.9)]', isEn() ? 'text-[34px] leading-[42px] max-[360px]:text-[29px] max-[360px]:leading-[37px]' : 'whitespace-nowrap text-[44px] leading-[55px] max-[360px]:text-[36px] max-[360px]:leading-[48px]')}>
            <span className="block">{term.name}</span>
            <span className="block text-primary">{tr("吃点暖的")}</span>
          </h1>
          <p className="mt-2.5 max-w-[320px] text-footnote text-ink-2">{hasLocal ? term.hint : tr("通用时令：") + term.hint}<span className="block text-ink-3">{trf("{0} · {1}第 {2} 天 · 今日 6° 小雨转阴", fmtMD(today), term.name, dayOf)}</span></p>
          <button onClick={() => push('J05', { id: term.id })} className="press -ml-0.5 mt-2 flex h-11 items-center">
            <span className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-sun pl-3.5 pr-3 text-caption font-bold text-night shadow-[0_4px_14px_rgba(233,168,0,.28)]">
              {trf("了解更多的{0}故事", term.name)}<ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </span>
          </button>
        </div>
      </section>

      {/* 今日交节 — shown once, on the first day of a new solar term */}
      {showJiaojie && (
        <div className="px-gutter pt-4">
          <div className="relative flex animate-fade-up items-center gap-3.5 overflow-hidden rounded-panel bg-night p-4 pr-12 text-white shadow-float">
            <TermSeal id={term.id} size={52} onDark />
            <button onClick={() => push('J05', { id: term.id })} className="press-soft min-w-0 flex-1 text-left">
              <span className="block text-micro font-bold tracking-[0.14em] text-sun">{tr("今日交节")}</span>
              <span className="block font-serif text-title-3">{trf("{0}到了", term.name)}</span>
              <span className="block text-caption text-white/70">{trf("北京时间 {0} 交节 · {1}", fmtTime(start), term.hint)}</span>
            </button>
            <button onClick={() => useApp.getState().markJiaojie(jjKey)} aria-label={tr("关闭")} className="press absolute right-1 top-1 grid h-11 w-11 place-items-center"><X className="h-4 w-4 text-white/70" aria-hidden /></button>
          </div>
        </div>
      )}

      {/* Shortcuts — line icons, no container card */}
      <nav aria-label={tr("快捷入口")} className="pt-4">
        <div className="no-scrollbar flex justify-between gap-1 overflow-x-auto px-gutter max-[370px]:justify-start">
          {SHORTCUTS.map((s) => (
            <button key={s.label} onClick={() => push(s.go[0], s.go[1])} className="press flex w-[56px] shrink-0 flex-col items-center gap-1.5">
              <span className="grid h-[52px] w-[52px] place-items-center rounded-[16px] bg-card shadow-[0_1px_2px_rgb(var(--c-shadow)/.06),0_4px_12px_rgb(var(--c-shadow)/.06)]"><Icon3D name={s.icon} size={38} /></span>
              <span className="whitespace-nowrap text-caption font-medium leading-4 text-ink-2">{tr(s.label)}</span>
            </button>
          ))}
        </div>
      </nav>
      {!hasLocal && (
        <div className="px-gutter pt-3">
          <button onClick={() => push('J06', {})} className="press flex w-full items-center gap-2 rounded-input bg-sun-soft px-3.5 py-2.5 text-footnote text-[#6B4C00]">
            <MapPin className="h-4 w-4" />{trf("{0}时令资料暂缺 · 查看通用食材", tr(prefs.city))}<ChevronRight className="ml-auto h-4 w-4" />
          </button>
        </div>
      )}

      {/* 今日主推菜品 — full-bleed photograph, dark gradient, content on top */}
      <section className="pt-8" aria-labelledby="todays-pick">
        <h2 id="todays-pick" className="px-gutter pb-3 font-serif text-title-2 text-ink">{tr("今日主推菜品")}</h2>
        <div className="relative h-[440px] overflow-hidden">
          <button onClick={(e) => morphTo(e.currentTarget.querySelector('img'), () => push('R02', { id: pick.id }))} aria-hidden tabIndex={-1} className="absolute inset-0 block"><Photo src={pick.art.photoTall ?? pick.art.photo} className="h-full w-full" /></button>
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.32)_0%,rgba(0,0,0,0)_26%,rgba(0,0,0,0)_42%,rgba(0,0,0,.62)_72%,rgba(0,0,0,.82)_100%)]" />
          <span className="absolute left-gutter top-5 rounded-full bg-white/90 px-2.5 py-1 text-micro font-bold tracking-[0.08em] text-onlight">{trf("今日主推 · {0}", term.name)}</span>
          <button onClick={() => { toggleFav(pick.id); setFavBump((n) => n + 1) }} aria-pressed={pickFav} aria-label={pickFav ? trf("取消收藏{0}", pick.name) : trf("收藏{0}", pick.name)}
            className="press absolute right-[12px] top-[10px] grid h-11 w-11 place-items-center">
            <span key={favBump} className={cn('grid h-9 w-9 place-items-center rounded-full bg-black/30 backdrop-blur-md', favBump > 0 && 'fav-pop')}><Heart className={cn('h-[18px] w-[18px] transition-colors duration-150', pickFav ? 'fill-fav text-fav' : 'text-white')} aria-hidden /></span>
          </button>
          <div className="absolute inset-x-0 bottom-0 px-gutter pb-5 text-white">
            <p className="font-serif text-title-1 font-bold leading-9">{pick.name}</p>
            <p className="mt-1.5 max-w-[330px] text-footnote text-white/85 line-clamp-2">{pick.reason ? trf("{0}：{1}", term.name, pick.reason) : pick.desc}</p>
            <p className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-caption text-white/80">
              <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden />{trf("准备 {0} · 烹饪 {1} 分钟", pick.prep, pick.cook)}</span>
              <span className="inline-flex items-center gap-1"><ChefHat className="h-3.5 w-3.5" aria-hidden />{trf("难度 {0}", DIFF[pick.diff])}</span>
              <span className="inline-flex items-center gap-1"><Wallet className="h-3.5 w-3.5" aria-hidden />{trf("约 ¥{0}–{1}", pickFacts.cost[0], pickFacts.cost[1])}</span>
            </p>
            <div className="mt-4 flex gap-2">
              <button onPointerDown={() => setPressed('view')} onPointerUp={() => setPressed(null)} onPointerLeave={() => setPressed(null)} onPointerCancel={() => setPressed(null)} onClick={() => push('R02', { id: pick.id })}
                className={cn('press h-11 flex-1 rounded-full border text-subhead font-bold transition-colors duration-150', pressed === 'view' ? 'border-action bg-action text-on-action' : 'border-white bg-white text-onlight')}>{tr("查看食谱")}</button>
              <button onPointerDown={() => setPressed('cook')} onPointerUp={() => setPressed(null)} onPointerLeave={() => setPressed(null)} onPointerCancel={() => setPressed(null)} onClick={() => push('R03', { id: pick.id, serves: prefs.serves })}
                className={cn('press flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border text-subhead font-bold transition-colors duration-150', pressed === 'cook' ? 'border-action bg-action text-on-action' : 'border-white/60 text-white')}><Play className="h-4 w-4" aria-hidden />{tr("开始跟做")}</button>
            </div>
          </div>
        </div>
      </section>

      {/* 食材文化 (moved from 本节气) — the term's story, opens the 3-scene reader */}
      <section className="px-gutter pt-8" aria-labelledby="culture">
        <h2 id="culture" className="pb-3 text-title-2 text-ink">{tr("食材文化")}</h2>
        <div className="overflow-hidden rounded-panel bg-card">
          <button onClick={() => push('J08', {})} className="press-card relative block h-[188px] w-full text-left">
            <Photo src={STORY_SRC} className="absolute inset-0 h-full w-full" />
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.72)_0%,rgba(0,0,0,.35)_45%,rgba(0,0,0,0)_75%)]" />
            <span className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-4 text-white">
              <span className="min-w-0 flex-1">
                <span className={cn('block font-serif', isEn() ? 'text-title-3 line-clamp-2' : 'text-title-2')}>{STORY.title}</span>
                <span className="mt-0.5 block truncate text-caption text-white/80">{tr("外婆说，经过第一场寒潮的萝卜，只剩清甜。")}</span>
              </span>
              <ArrowRight className="mb-1 h-5 w-5 shrink-0" aria-hidden />
            </span>
          </button>
        </div>
      </section>

      {/* 提前备好 3 样 (moved from 本节气): what to stock up on for the next term, plus the year's calendar */}
      <section className="px-gutter pt-4">
        <div className="overflow-hidden rounded-panel bg-card">
          <button onClick={() => push('J05', { id: nextTerm.id })} className="press-soft flex w-full items-center gap-3.5 px-4 py-3.5 text-left">
            <span className="flex -space-x-2">{nextTerm.foods.slice(0, 3).map((id) => <span key={id} className="relative h-10 w-10 overflow-hidden rounded-full bg-fill ring-2 ring-card"><img src={INGREDIENTS[id]?.photo} alt="" className="food-grade h-full w-full object-cover" /></span>)}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-headline text-ink">{trf("提前备好 {0} 样", nextTerm.foods.length)}</span>
              <span className="mt-0.5 block truncate text-caption text-ink-3">{trf("为{0}准备 · {1}", nextTerm.name, nextTerm.foods.map((id) => INGREDIENTS[id]?.name).filter(Boolean).join(sep()))}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-ink-3" aria-hidden />
          </button>
          <button onClick={() => push('J04', {})} className="press-soft flex h-[52px] w-full items-center gap-3 border-t border-line px-4 text-left">
            <CalendarDays className="h-5 w-5 text-ink" aria-hidden /><span className="flex-1 text-callout text-ink">{tr("24节气非遗科普")}</span>
            <span className="text-caption text-ink-3">{tr("2026 · 第 21/24")}</span><ChevronRight className="h-4 w-4 text-ink-3" aria-hidden />
          </button>
        </div>
      </section>

      {/* 节气套餐 · 新上架 — one section heading, two cards with small eyebrows */}
      <SectionHeader className="pt-10" title={trf("{0}餐桌", term.name)} action={tr("看全部")} onAction={() => push('R01', { term: term.id, title: trf("{0}推荐", term.name) })} />
      <div className="grid grid-cols-2 grid-rows-[repeat(6,auto)] gap-x-4 px-gutter">
        <MealCard eyebrow={tr("节气套餐")} title={trf("{0}暖胃{1}人餐", term.name, SET_MEAL.serves)} servesLabel={SET_MEAL.serves}
          lines={<span className="grid grid-cols-2 gap-x-2 gap-y-0.5">{combo.map((r) => <span key={r.id} className={isEn() ? 'line-clamp-2 leading-4' : 'truncate'}>{r.name}</span>)}</span>} ariaLines={combo.map((r) => r.name).join('、')} facts={comboFacts} tag={trf("{0}宜温补", term.name)}
          img={cutout(SET_MEAL.key)} onOpen={() => push('R02', { id: combo[0].id })} />
        <MealCard eyebrow={tr("新上架")} title={fresh.name} lines={<span className="line-clamp-2">{fresh.reason ?? fresh.desc}</span>} ariaLines={fresh.reason ?? fresh.desc} facts={freshFacts} tag={tr("当季冬笋")}
          img={cutout(NEW_IN)} onOpen={() => push('R02', { id: fresh.id })}
          extra={<button onClick={() => useApp.getState().openSheet({ name: 'c02', params: { mode: 'recipe', recipeId: fresh.id, serves: prefs.serves } })} aria-label={trf("把{0}的食材加入购物车", fresh.name)}
            className="press absolute right-[-6px] top-[20px] grid h-11 w-11 place-items-center"><span className="grid h-8 w-8 place-items-center rounded-full bg-card text-ink shadow-card"><Plus className="h-4 w-4" aria-hidden /></span></button>} />
      </div>
      <p className="px-gutter pt-3 text-micro leading-4 text-ink-3">{tr("成本按价格表估算 · 推荐指数由节气、时长、难度与你的偏好计算，不是用户评分")}</p>

      {/* 依据节气为你个性化推荐 (was 这个节气吃什么) */}
      <section className="pt-9" aria-labelledby="eat">
        <SectionHeader id="eat" title={tr("依据节气为你个性化推荐")} action={tr("看全部")} onAction={() => push('R01', { term: term.id, title: trf("{0}推荐", term.name) })} />
        <div className="px-gutter pb-3.5">
          <Segmented size="sm" value={limit} onChange={setLimit} options={[{ value: 'all', label: tr("不限") }, { value: '10', label: tr("10 分钟") }, { value: '20', label: tr("20 分钟") }, { value: '30', label: tr("30 分钟") }]} />
        </div>
        {seasonal.length ? (
          <div className="no-scrollbar flex snap-x snap-mandatory items-start gap-3.5 overflow-x-auto px-gutter pb-1 scroll-px-gutter">
            {seasonal.slice(0, 8).map((r) => (
              <button key={r.id} onClick={(e) => morphTo(e.currentTarget.querySelector('img'), () => push('R02', { id: r.id }))} className="press-card w-[156px] shrink-0 snap-start text-left" aria-label={trf("{0}，{1} 分钟", r.name, totalTime(r))}>
                <span className="relative block h-[196px] overflow-hidden rounded-card bg-fill">
                  <Photo src={r.art.photoTall ?? r.art.photo} className="h-full w-full" />
                  {badges[r.id] && <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-micro font-semibold text-onlight">{badges[r.id].text}</span>}
                </span>
                <span className={cn('mt-2 block font-serif text-headline text-ink', isEn() ? 'line-clamp-2 min-h-[44px]' : 'truncate')}>{r.name}</span>
                <span className="mt-0.5 block text-caption text-ink-3 line-clamp-1">{r.reason ?? r.desc}</span>
                <span className="mt-1 flex gap-2.5 text-caption text-ink-2"><Fact Icon={Clock}>{trf("{0} 分钟", totalTime(r))}</Fact><Fact Icon={ChefHat}>{tSoft(DIFF[r.diff])}</Fact></span>
              </button>
            ))}
          </div>
        ) : (
          <div className="mx-gutter flex items-center justify-between rounded-panel bg-card px-4 py-3">
            <span className="text-footnote text-ink-2">{trf("{0} 分钟内暂时没有{1}菜", limit, term.name)}</span>
            <button onClick={() => setLimit(limit === '10' ? '20' : '30')} className="press h-9 rounded-full bg-violet-soft px-3 text-footnote font-bold text-violet-ink">{trf("放宽到 {0} 分钟", limit === '10' ? 20 : 30)}</button>
          </div>
        )}
      </section>

      {/* 热门节气餐 (was 为你挑选): 为你推荐 and the city's weekly favourites, one section with two tabs (was two sections + an activity strip) */}
      <section className="pt-10">
        <SectionHeader title={tr("热门节气餐")} sub={picksTab === 'you' ? trf("清淡 · {0} 人份 · 常用炒锅和汤锅", prefs.serves) : tr("按本周保存的下厨记录排序 · 演示数据")}
          action={picksTab === 'you' ? tr("调整偏好") : undefined} onAction={() => { useApp.getState().switchTab('me'); useApp.getState().push('M02') }} />
        <div className="px-gutter">
          <Segmented size="sm" value={picksTab} onChange={setPicksTab} options={[{ value: 'you', label: tr("为你推荐") }, { value: 'city', label: trf("{0}本周热门", tr(prefs.city)) }]} />
          <ol className="mt-2">
            {(picksTab === 'you'
              ? [['yanduxian', tr("冬笋本地当季 · 你收藏过")], ['bokchoy-shiitake', tr("13 分钟 · 清淡素菜")], ['yam-date-congee', tr("明早可做 · 健脾养胃")]]
              : ['pianerchuan', 'dongpo', 'longjing-shrimp', 'osmanthus-lotus'].map((id) => [id, trf("{0} 人做过", RECIPE[id].cooks.toLocaleString())])
            ).map(([id, why], i) => {
              const r = RECIPE[id]
              return (
                <li key={id} className="border-b border-line last:border-0">
                  <button onClick={(e) => morphTo(e.currentTarget.querySelector('img'), () => push('R02', { id }))} className="press-soft flex w-full items-center gap-3.5 py-3 text-left">
                    {picksTab === 'city' && <span className="w-4 shrink-0 text-center font-serif text-title-3 text-ink-3">{i + 1}</span>}
                    <Photo src={r.art.photo} className="h-[72px] w-[92px] shrink-0 rounded-thumb" />
                    <span className="min-w-0 flex-1">
                      <span className={cn('block font-serif text-headline text-ink', isEn() ? 'line-clamp-2' : 'truncate')}>{r.name}</span>
                      <span className="mt-0.5 flex gap-2.5 text-caption text-ink-3"><Fact Icon={Clock}>{trf("{0} 分钟", totalTime(r))}</Fact><Fact Icon={ChefHat}>{tSoft(DIFF[r.diff])}</Fact></span>
                      <span className="mt-0.5 block truncate text-caption text-ink-2">{why}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      {/* 当季食材, with the term's dietary advice as a short editorial note (was a separate banner) */}
      <section className="pt-10">
        <SectionHeader title={tr("当季食材")} action={tr("看全部")} onAction={() => push('J06', { kind: produce })} />
        <div className="px-gutter">
          <div className="border-l-2 border-[rgb(var(--c-accent))] pl-3.5">
            <p className="text-micro font-semibold tracking-[0.12em] text-violet-ink">{trf("{0}食养 · 宜温补", term.name)}</p>
            <p className="mt-0.5 font-serif text-title-3 text-ink">{tr("温润为主，少生冷")}</p>
            <ul className="mt-1.5 space-y-1 text-footnote text-ink-2">
              {[tr("白萝卜、冬笋、白菜清甜应季，炖煮更易消化"), tr("橘子每 100 g 含维生素 C 约 19 mg，干燥时多补充"), tr("按你的「清淡」偏好，本周少油少盐")].map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
          <Segmented size="sm" value={produce} onChange={setProduce} options={[{ value: 'veg', label: tr("蔬菜") }, { value: 'fruit', label: tr("水果") }]} className="mt-5 w-[180px]" />
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {produceIds.slice(0, 3).map((id) => <IngredientTile key={id} id={id} note={INGREDIENTS[id].supply === 'local' ? trf("本地 · {0} 元/{1}", INGREDIENTS[id].price?.v, unitLabel(INGREDIENTS[id].price?.per ?? '')) : undefined} />)}
          </div>
        </div>
      </section>

      {/* 热门地方餐厅推荐 (was 热门地方菜) — demo restaurants built on the app's regional recipes; see data/restaurants.ts */}
      <section className="pt-10">
        <SectionHeader title={tr("热门地方餐厅推荐")} action={tr("看全部菜系")} onAction={() => useApp.getState().switchTab('recipes')} />
        <div className="no-scrollbar flex items-start gap-3.5 overflow-x-auto px-gutter pb-1">
          {RESTAURANTS.map((rs) => {
            const top = RECIPE[rs.dishes[0]]
            const inSeason = rs.dishes.filter((d) => RECIPE[d]?.terms.includes(term.id)).length
            return (
              <button key={rs.id} onClick={() => push('J09', { id: rs.id })} className="press-card w-[208px] shrink-0 text-left">
                <span className="relative block">
                  <Photo src={top.art.photo} className="h-[136px] w-full rounded-card" />
                  <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-micro font-semibold text-onlight">{tr("示例")}</span>
                </span>
                <span className={cn('mt-2 block text-headline text-ink', isEn() ? 'line-clamp-2' : 'truncate')}>{isEn() ? rs.nameEn : rs.name}</span>
                <span className="mt-0.5 block text-caption text-ink-3">{isEn() ? rs.regionEn : rs.region}</span>
                <span className="mt-0.5 block truncate text-caption text-ink-2">{trf("招牌：{0}", rs.dishes.slice(0, 2).map((d) => RECIPE[d].name).join(sep()))}</span>
                {inSeason > 0 && <span className="mt-1.5 inline-block rounded-full bg-violet-soft px-2 py-0.5 text-micro font-semibold text-violet-ink">{trf("{0} 道当季", inSeason)}</span>}
              </button>
            )
          })}
        </div>
      </section>

      {/* 下厨回顾 (moved from 我的): a short summary; the full review with all charts and filters is M14 */}
      <CookingSummary termId={term.id} termName={term.name} />
    </Page>
    {/* Once the hero scrolls away, a frosted page-colour bar sits behind the status bar (status text turns dark; see App) */}
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[54px] bg-bg/85 shadow-[0_0.5px_0_rgb(var(--c-ink)/.1)] backdrop-blur-xl transition-opacity" style={{ opacity: Math.min(1, Math.max(0, (scrollY - 240) / 60)) }} />
    </>
  )
}

/** Records keep the Chinese term name; map ids to it regardless of the UI language. */
const ZH_TERM_NAME: Record<string, string> = { lichun: '立春', yushui: '雨水', jingzhe: '惊蛰', chunfen: '春分', qingming: '清明', guyu: '谷雨', lixia: '立夏', xiaoman: '小满', mangzhong: '芒种', xiazhi: '夏至', xiaoshu: '小暑', dashu: '大暑', liqiu: '立秋', chushu: '处暑', bailu: '白露', qiufen: '秋分', hanlu: '寒露', shuangjiang: '霜降', lidong: '立冬', xiaoxue: '小雪', daxue: '大雪', dongzhi: '冬至', xiaohan: '小寒', dahan: '大寒' }

/** 下厨回顾 summary on 节气 (V2). Same source as the full page (store records + lib/stats). */
function CookingSummary({ termId, termName }: { termId: string; termName: string }) {
  const records = useApp((s) => s.records)
  const signedIn = useApp((s) => s.account.status === 'user')
  const push = useApp((s) => s.push)
  const week = React.useMemo(() => stats(records, 7), [records])
  const month = React.useMemo(() => stats(records, 30), [records])
  const recent = [...records].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  const seasonal = records.filter((r) => r.term === termId || r.term === ZH_TERM_NAME[termId]).length
  return (
    <section className="px-gutter pt-10" aria-labelledby="review">
      <SectionHeader className="px-0" id="review" title={tr("下厨回顾")} />
      {signedIn ? (
        <div className="rounded-panel bg-card p-4">
          <div className="grid grid-cols-4 gap-2">
            {([[week.count, tr("近 7 天")], [month.count, tr("近 30 天")], [records.length, tr("累计完成")], [seasonal, trf("{0}做过", termName)]] as const).map(([v, l]) => (
              <span key={l} className="min-w-0"><span className="tnum block text-title-2 text-ink">{v}</span><span className="block text-caption text-ink-3">{l}</span></span>
            ))}
          </div>
          <ul className="mt-3 space-y-2 border-t border-line pt-3">
            {recent.map((r) => (
              <li key={r.id}><button onClick={() => push('R02', { id: r.recipeId })} className="press-soft flex min-h-[44px] w-full items-center gap-3 text-left">
                <img src={RECIPE[r.recipeId]?.art.photo} alt="" className="food-grade h-10 w-10 shrink-0 rounded-thumb object-cover" />
                <span className="min-w-0 flex-1"><span className="block truncate text-subhead font-semibold text-ink">{r.name}</span><span className="block text-caption text-ink-3">{trf("{0} 月 {1} 日{2}", +r.date.slice(5, 7), +r.date.slice(8), r.minutes ? trf(" · {0} 分钟", r.minutes) : '')}</span></span>
              </button></li>
            ))}
          </ul>
          <button onClick={() => push('M14')} className="press mt-3 flex h-11 w-full items-center justify-center gap-1 rounded-full bg-action-soft text-subhead font-semibold text-on-action [[data-theme=dark]_&]:text-[#FFF3C4]">{tr("查看完整下厨回顾")}<ChevronRight className="h-4 w-4" aria-hidden /></button>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-panel bg-card p-4">
          <span className="min-w-0 flex-1 text-subhead text-ink-2">{tr("登录后查看你的下厨次数、常做菜和营养回顾")}</span>
          <button onClick={() => useApp.getState().openAuth(tr("查看下厨回顾"))} className="press h-11 shrink-0 rounded-full bg-action px-4 text-subhead font-semibold text-on-action">{tr("登录")}</button>
        </div>
      )}
    </section>
  )
}

/**
 * Floating cooking task (V2): merges 做一顿节气饭 and the 继续 row into one translucent bar above the tab bar.
 * Reads the real session (recipe, step, timer); opens the resume check (R05), which restores the step and timer.
 */
function CookingTask({ sessionId }: { sessionId: string }) {
  const s = useApp((st) => st.sessions.find((x) => x.id === sessionId))
  const push = useApp((st) => st.push)
  const [, tick] = React.useState(0)
  React.useEffect(() => { if (!s?.timer?.running) return; const t = window.setInterval(() => tick((n) => n + 1), 1000); return () => window.clearInterval(t) }, [s?.timer?.running])
  if (!s) return null
  const r = RECIPE[s.recipeId]
  const left = s.timer ? remainingOf(s.timer) : null
  const status = s.timer?.running ? trf("计时中 {0}", mmss(left ?? 0)) : s.pausedAt ? trf("{0} 暂停", pausedLabel(s.pausedAt)) : tr("进行中")
  const open = () => push('R05', { sessionId: s.id })
  return (
    <div role="region" aria-label={tr("进行中的烹饪")} className="live-activity flex h-[72px] items-center gap-3 rounded-[22px] border border-white/40 bg-card/80 py-2 pl-2 pr-2 shadow-float backdrop-blur-xl [[data-theme=dark]_&]:border-white/10">
      <button onClick={open} className="press-soft flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={trf("继续做{0}，第 {1}/{2} 步", r.name, s.step + 1, r.steps.length)}>
        <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[16px] bg-fill">
          {r.art.photo && <img src={r.art.photo} alt="" className="food-grade h-full w-full object-cover" />}
          <span className="absolute inset-x-1 bottom-1 h-1 overflow-hidden rounded-full bg-black/30"><span className="block h-full rounded-full bg-action" style={{ width: `${((s.step + 1) / r.steps.length) * 100}%` }} /></span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-caption font-semibold text-ink-3">{tr("做一顿节气饭")}</span>
          <span className="block truncate text-headline text-ink">{r.name}</span>
          <span className="tnum block truncate text-caption text-ink-2">{trf("第 {0}/{1} 步 · {2}", s.step + 1, r.steps.length, status)}</span>
        </span>
      </button>
      <button onClick={open} className="press flex h-11 shrink-0 items-center gap-1 rounded-full bg-action px-4 text-subhead font-semibold text-on-action shadow-cta"><Play className="h-4 w-4 fill-current" aria-hidden />{tr("继续")}</button>
    </div>
  )
}
const mmss = (sec: number) => `${pad(Math.floor(sec / 60))}:${pad(Math.floor(sec % 60))}`
function pausedLabel(t: number) {
  // Beijing time, whatever the device's time zone
  const bj = (x: number) => new Date(x + 8 * 36e5)
  const d = bj(t), now = bj(DEMO_NOW.getTime())
  const hm = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
  const days = Math.round((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())) / 864e5)
  return days <= 0 ? trf("今天 {0}", hm) : days === 1 ? trf("昨天 {0}", hm) : trf("{0} 月 {1} 日 {2}", d.getUTCMonth() + 1, d.getUTCDate(), hm)
}
