import { tr, trf, tSoft, unitLabel, isEn, sep } from '@/lib/i18n'
import * as React from 'react'
import { MapPin, ChevronDown, Search, ArrowRight, Play, ChevronRight, CalendarDays, Plus, ShieldCheck, Star, Timer, Carrot, Soup, CakeSlice, BookOpen, Clock, Flame, Users, Wallet, Heart, ChefHat, ClipboardList, CookingPot  , X } from 'lucide-react'
import { Page, SectionHeader, RecipeCard, IngredientTile, RecipeRow, PillLink } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { Art, Dish } from '@/art'
import { useApp } from '@/store/app'
import { useNowTerm } from '@/lib/term'
import { RECIPES, RECIPE, CUISINES, totalTime, DIFF } from '@/data/recipes'
import { SET_MEAL, NEW_IN, TODAY_PICK_ORDER, mealFacts, cutout, type MealFacts } from '@/data/meal-info'
import { BrandLockup } from '@/components/brand'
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
import { TERMS } from '@/data/terms'
import { CookingTask } from '@/components/cooking-task'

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
  const reduceMotion = useApp((s) => s.settings.reduceMotion)
  const themeSetting = useApp((s) => s.settings.seasonTheme)
  const motifSeason = !themeSetting || themeSetting === 'auto' ? term.season : themeSetting
  const [limit, setLimit] = React.useState<'all' | '10' | '20' | '30'>('all')
  const [produce, setProduce] = React.useState<'veg' | 'fruit'>('veg')
  const [scrollY, setScrollY] = React.useState(0)
  const [favBump, setFavBump] = React.useState(0)
  // 今日主推 buttons turn yellow while pressed
  const [pressed, setPressed] = React.useState<'view' | 'cook' | null>(null)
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
  const hiddenTasks = useApp((s) => s.hiddenTasks)
  const latest = [...sessions].filter((x) => RECIPE[x.recipeId]).sort((a, b) => (b.pausedAt ?? b.startedAt) - (a.pausedAt ?? a.startedAt))[0]
  const task = latest && !hiddenTasks.includes(latest.id) ? latest : undefined
  const closeTask = (id: string) => {
    const st = useApp.getState(); st.hideTask(id)
    st.showToast({ msg: tr("已收起，可在底部「开始做」继续"), action: { label: tr("去开始做"), run: () => useApp.getState().switchTab('cook') } })
  }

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
    <Page onScroll={(y) => { setScrollY(y); useApp.getState().setHeroScrolled(y > 300) }} bottom={task ? <CookingTask sessionId={task.id} floating onClose={() => closeTask(task.id)} /> : undefined}>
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


      {/* ===== Main section A · 为你推荐: 今日推荐 · 更多推荐 · 当季食材推荐 · 饮食文化 ===== */}
      <MainHeader id="for-you" eyebrow={trf("{0} · 按节气与你的偏好", term.name)} title={tr("为你推荐")} />
      {/* 今日主推菜品 — full-bleed photograph, dark gradient, content on top */}
      <section aria-labelledby="todays-pick">
        <SubHeader id="todays-pick" title={tr("今日推荐")} />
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

      {/* 节气套餐 · 新上架 — part of 今日推荐: a small label, two cards with eyebrows */}
      <div className="flex items-start justify-between gap-3 px-gutter pb-2 pt-6">
        <p className="pt-1 text-subhead font-semibold text-ink-2">{trf("{0}餐桌", term.name)}</p>
        <PillLink onClick={() => push('R01', { term: term.id, title: trf("{0}推荐", term.name) })}>{tr("看全部")}</PillLink>
      </div>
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

      {/* 更多推荐 — in-season dishes filtered by cooking time */}
      <section className="pt-10" aria-labelledby="eat">
        <SubHeader id="eat" title={tr("更多推荐")} action={tr("看全部")} onAction={() => push('R01', { term: term.id, title: trf("{0}推荐", term.name) })} />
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

      {/* 当季食材推荐, with the term's dietary advice and what to stock up on for the next term */}
      <section className="pt-10" aria-labelledby="produce">
        <SubHeader id="produce" title={tr("当季食材推荐")} action={tr("看全部")} onAction={() => push('J06', { kind: produce })} />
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
          <div className="mt-3 overflow-hidden rounded-panel bg-card">
          <button onClick={() => push('J05', { id: nextTerm.id })} className="press-soft flex w-full items-center gap-3.5 px-4 py-3.5 text-left">
            <span className="flex -space-x-2">{nextTerm.foods.slice(0, 3).map((id) => <span key={id} className="relative h-10 w-10 overflow-hidden rounded-full bg-fill ring-2 ring-card"><img src={INGREDIENTS[id]?.photo} alt="" className="food-grade h-full w-full object-cover" /></span>)}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-headline text-ink">{trf("提前备好 {0} 样", nextTerm.foods.length)}</span>
              <span className="mt-0.5 block truncate text-caption text-ink-3">{trf("为{0}准备 · {1}", nextTerm.name, nextTerm.foods.map((id) => INGREDIENTS[id]?.name).filter(Boolean).join(sep()))}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-ink-3" aria-hidden />
          </button>
          </div>
        </div>
      </section>

      {/* 饮食文化 — the term's story, then every one of the 24 solar terms */}
      <section className="pt-10" aria-labelledby="culture">
        <SubHeader id="culture" title={tr("饮食文化")} />
        <div className="mx-gutter overflow-hidden rounded-panel bg-card">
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
        <TermStrip current={term.id} />
        <div className="px-gutter pt-1">
          <button onClick={() => push('J04', {})} className="press-soft flex h-[52px] w-full items-center gap-3 rounded-panel bg-card px-4 text-left">
            <CalendarDays className="h-5 w-5 text-ink" aria-hidden /><span className="flex-1 text-callout text-ink">{tr("24节气非遗科普")}</span>
            <span className="text-caption text-ink-3">{trf("2026 · 第 {0}/24", TERM_IDS.indexOf(term.id as any) + 1)}</span><ChevronRight className="h-4 w-4 text-ink-3" aria-hidden />
          </button>
        </div>
      </section>

      {/* ===== Main section B · 热门节气餐: 本地热门食谱推荐 · 餐厅推荐 (a tinted band, so the two groups read apart) ===== */}
      <div className="mx-2.5 mt-12 rounded-[28px] bg-[rgb(var(--c-mist))] pb-6 pt-1 [&_.px-gutter]:px-[calc(var(--gutter)-10px)] [&_.mx-gutter]:mx-[calc(var(--gutter)-10px)]">
        <MainHeader id="hot" eyebrow={trf("{0} · 大家都在做", term.name)} title={tr("热门节气餐")} tone="season" inset />
      {/* 本地热门食谱推荐 — the city's weekly favourites */}
      <section className="pt-2" aria-labelledby="city-hot">
        <SubHeader id="city-hot" title={tr("本地热门食谱推荐")} sub={trf("{0} · 按本周保存的下厨记录排序 · 演示数据", tr(prefs.city))} />
        <ol className="mx-gutter rounded-panel bg-card px-3.5">
          {['pianerchuan', 'dongpo', 'longjing-shrimp', 'osmanthus-lotus'].map((id, i) => {
            const r = RECIPE[id]
            return (
              <li key={id} className="border-b border-line last:border-0">
                <button onClick={(e) => morphTo(e.currentTarget.querySelector('img'), () => push('R02', { id }))} className="press-soft flex w-full items-center gap-3.5 py-3 text-left">
                  <span className="w-4 shrink-0 text-center font-serif text-title-3 text-ink-3">{i + 1}</span>
                  <Photo src={r.art.photo} className="h-[72px] w-[92px] shrink-0 rounded-thumb" />
                  <span className="min-w-0 flex-1">
                    <span className={cn('block font-serif text-headline text-ink', isEn() ? 'line-clamp-2' : 'truncate')}>{r.name}</span>
                    <span className="mt-0.5 flex gap-2.5 text-caption text-ink-3"><Fact Icon={Clock}>{trf("{0} 分钟", totalTime(r))}</Fact><Fact Icon={ChefHat}>{tSoft(DIFF[r.diff])}</Fact></span>
                    <span className="mt-0.5 block truncate text-caption text-ink-2">{trf("{0} 人做过", r.cooks.toLocaleString())}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </section>

      {/* 餐厅推荐 — demo restaurants built on the app's regional recipes; see data/restaurants.ts */}
      <section className="pt-10" aria-labelledby="restaurants">
        <SubHeader id="restaurants" title={tr("餐厅推荐")} action={tr("看全部菜系")} onAction={() => useApp.getState().switchTab('recipes')} />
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
      </div>
    </Page>
    {/* Once the hero scrolls away, a frosted page-colour bar sits behind the status bar (status text turns dark; see App) */}
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[54px] bg-bg/85 shadow-[0_0.5px_0_rgb(var(--c-ink)/.1)] backdrop-blur-xl transition-opacity" style={{ opacity: Math.min(1, Math.max(0, (scrollY - 240) / 60)) }} />
    </>
  )
}

const TERM_IDS = Object.keys(TERMS) as (keyof typeof TERMS)[]

/** Main section heading (为你推荐 / 热门节气餐): large editorial title with an accent bar — one level above SubHeader. */
function MainHeader({ id, eyebrow, title, tone = 'action', inset }: { id: string; eyebrow: string; title: string; tone?: 'action' | 'season'; inset?: boolean }) {
  return (
    <header className={cn('flex items-stretch gap-3 px-gutter pb-5', inset ? 'pt-5' : 'pt-12')}>
      <span aria-hidden className={cn('w-1.5 shrink-0 rounded-full', tone === 'action' ? 'bg-action' : 'bg-[rgb(var(--c-accent))]')} />
      <span className="min-w-0">
        <span className="block text-micro font-bold tracking-[0.14em] text-ink-3">{eyebrow}</span>
        <h2 id={id} className="font-editorial text-[28px] font-bold leading-[34px] tracking-tight text-ink">{title}</h2>
      </span>
    </header>
  )
}

/** Subsection heading inside a main section (今日推荐, 更多推荐…): smaller serif title, optional yellow 看全部 pill. */
function SubHeader({ id, title, sub, action, onAction }: { id?: string; title: string; sub?: string; action?: string; onAction?: () => void }) {
  return (
    <div className="flex items-start justify-between gap-3 px-gutter pb-3">
      <span className="min-w-0">
        <h3 id={id} className="font-serif text-title-3 text-ink">{title}</h3>
        {sub && <p className="mt-0.5 text-caption text-ink-3">{sub}</p>}
      </span>
      {action && <PillLink onClick={onAction}>{action}</PillLink>}
    </div>
  )
}

/** All 24 solar terms as a scrollable strip of seals; the current term is marked and scrolled into view. */
function TermStrip({ current }: { current: string }) {
  const push = useApp((s) => s.push)
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const el = ref.current, on = el?.querySelector<HTMLElement>('[aria-current="true"]')
    if (el && on) el.scrollLeft = Math.max(0, on.offsetLeft - el.clientWidth / 2 + on.clientWidth / 2)
  }, [current])
  return (
    <nav aria-label={tr("二十四节气")} className="pt-4">
      <p className="px-gutter pb-2 text-subhead font-semibold text-ink-2">{tr("二十四节气")}</p>
      <div ref={ref} className="no-scrollbar flex items-stretch gap-2 overflow-x-auto px-gutter pb-3 pt-1">
        {TERM_IDS.map((id) => {
          const on = id === current
          return (
            <button key={id} onClick={() => push('J05', { id })} aria-current={on ? 'true' : undefined} aria-label={on ? trf("{0}（当前节气）", TERMS[id].name) : TERMS[id].name}
              className={cn('press flex shrink-0 flex-col items-center gap-1 rounded-inner py-2', isEn() ? 'w-[76px] px-1' : 'w-[60px]', on ? 'bg-action-soft ring-2 ring-action-pressed' : 'bg-card')}>
              <TermSeal id={id} size={40} />
              <span className={cn('text-caption leading-4', isEn() ? 'text-center text-micro' : 'whitespace-nowrap', on ? 'font-semibold text-on-action [[data-theme=dark]_&]:text-[#FFF3C4]' : 'text-ink-2')}>{TERMS[id].name}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
