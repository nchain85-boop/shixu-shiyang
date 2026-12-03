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

const SHORTCUTS = [
  { label: tr("时令食材"), Icon: Carrot, go: ['J06', {}] },
  { label: tr("快手菜"), Icon: Timer, go: ['R01', { maxTime: 20, title: tr("快手菜") }] },
  { label: tr("汤炖"), Icon: Soup, go: ['R01', { cats: ['soup', 'braise'], title: tr("汤炖") }] },
  { label: tr("甜品"), Icon: CakeSlice, go: ['R01', { cats: ['dessert'], title: tr("甜品") }] },
  { label: tr("日历"), Icon: CalendarDays, go: ['J04', {}] },
  { label: tr("故事"), Icon: BookOpen, go: ['J08', {}] },
] as const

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
function MealCard({ eyebrow, title, lines, facts, tag, img, onOpen, extra }: {
  eyebrow: string; title: string; lines: string; facts: MealFacts; tag?: string; img?: string; onOpen: () => void; extra?: React.ReactNode
}) {
  return (
    <article className="relative flex min-w-0 flex-col">
      <h3 className="text-micro font-bold tracking-[0.14em] text-ink-3">{eyebrow}</h3>
      <button onClick={onOpen} className="press-card flex flex-1 flex-col text-left" aria-label={`${title}：${lines}`}>
        <span className="relative block aspect-square w-full">
          <span aria-hidden className="absolute inset-x-[8%] bottom-[6%] h-[14%] rounded-[50%] bg-[rgb(var(--c-shadow)/.10)] blur-[10px]" />
          {img && <img src={img} alt="" loading="lazy" decoding="async" draggable={false} className="relative h-full w-full object-contain drop-shadow-[0_10px_14px_rgb(var(--c-shadow)/.18)]" />}
        </span>
        <span className={cn('mt-1 block font-serif font-bold leading-[21px] text-ink line-clamp-2', isEn() ? 'text-callout' : 'text-headline')}>{title}</span>
        <span className="mt-0.5 block text-caption leading-4 text-ink-2 line-clamp-2">{lines}</span>
        <span className="mt-2 flex flex-wrap gap-x-2.5 gap-y-1 text-caption leading-4 text-ink-2">
          <Fact Icon={Clock}>{trf("准备 {0}min", facts.prep)}</Fact>
          <Fact Icon={Flame}>{trf("烹饪 {0}min", facts.cook)}</Fact>
          <Fact Icon={Users}>{trf("适合 {0} 人", facts.serves)}</Fact>
          <Fact Icon={Wallet}>{trf("约 ¥{0}–{1}", facts.cost[0], facts.cost[1])}</Fact>
        </span>
        <span className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-micro leading-4">
          <span className="whitespace-nowrap font-semibold text-ink">{trf("推荐指数 {0}/5", facts.score.toFixed(1))}</span>
          {tag && <span className="whitespace-nowrap rounded-full bg-[rgb(var(--c-soft))] px-1.5 py-px font-semibold text-violet-ink">{tag}</span>}
        </span>
      </button>
      {extra}
    </article>
  )
}

export default function J01() {
  const { term, nextTerm, next, dayOf, today, start } = useNowTerm()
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
  const resume = sessions.find((s) => s.recipeId === 'shiitake-chicken') ?? sessions[0]

  // 节气套餐 (one soup, one vegetable, one congee) and 新上架; facts come from meal-info.ts
  const combo = SET_MEAL.recipes.map((id) => RECIPE[id])
  const comboFacts = mealFacts(SET_MEAL.recipes, term.id, prefs)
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
  const steps = [
    { label: tr("选食材"), Icon: Carrot, go: () => push('J06', {}) },
    { label: tr("挑做法"), Icon: BookOpen, go: () => push('R01', { term: term.id, title: trf("{0}推荐", term.name) }) },
    { label: tr("列清单"), Icon: ClipboardList, go: () => useApp.getState().switchTab('cart') },
    { label: tr("跟着做"), Icon: CookingPot, go: () => (resume ? push('R05', { sessionId: resume.id }) : push('R02', { id: 'daikon-chicken' })) },
  ]

  return (
    <>
    <Page onScroll={(y) => { setScrollY(y); useApp.getState().setHeroScrolled(y > 300) }}>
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
          <BrandLockup size={27} hideNameBelow="max-[340px]:hidden" />
          <button onClick={() => useApp.getState().openSheet({ name: 'j03', params: { from: 'J01' } })} aria-label={trf("当前地区 {0}，更换地区", tr(prefs.city))}
            className="press ml-1 flex h-11 min-w-0 items-center">
            <span className="glass-dark flex h-[29px] min-w-0 items-center gap-1 rounded-full pl-2 pr-1.5 text-caption font-semibold">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden /><span className="truncate">{tr(prefs.city)}</span><ChevronDown className="h-3 w-3 shrink-0 opacity-80" aria-hidden />
            </span>
          </button>
          <span className="ml-auto flex shrink-0 items-center">
            <button onClick={() => push('J02', {})} aria-label={tr("搜食谱、食材或节气")} className="press grid h-11 w-11 place-items-center">
              <span className="glass-dark grid h-8 w-8 place-items-center rounded-full"><Search className="h-4 w-4" aria-hidden /></span>
            </button>
            <button onClick={() => { const st = useApp.getState(); if (signedIn) { st.switchTab('me'); st.popToRoot('me') } else st.openAuth() }}
              aria-label={signedIn ? tr("我的主页") : tr("登录或注册")} className="press -mr-1.5 grid h-11 w-11 place-items-center rounded-full">
              <Avatar size={32} ring />
            </button>
          </span>
        </header>

        {/* Headline sits in the faded lower part of the photograph */}
        <div className="relative px-gutter pt-[262px]">
          <h1 className={cn('font-serif font-bold tracking-tight text-ink [text-shadow:0_1px_18px_rgb(var(--c-bg)/.9)]', isEn() ? 'text-[34px] leading-[42px] max-[360px]:text-[29px] max-[360px]:leading-[37px]' : 'whitespace-nowrap text-[44px] leading-[55px] max-[360px]:text-[36px] max-[360px]:leading-[48px]')}>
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
            <button key={s.label} onClick={() => push(s.go[0], s.go[1] as any)} className="press flex w-[52px] shrink-0 flex-col items-center gap-1.5">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-card text-ink shadow-[0_1px_2px_rgb(var(--c-shadow)/.06)]"><s.Icon className="h-[22px] w-[22px]" aria-hidden /></span>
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

      {/* 节气套餐 · 新上架 — one section heading, two cards with small eyebrows */}
      <SectionHeader className="pt-7" title={trf("{0}餐桌", term.name)} sub={tr("节气套餐与本周新上架")} action={tr("看全部")} onAction={() => push('R01', { term: term.id, title: trf("{0}推荐", term.name) })} />
      <div className="grid grid-cols-2 gap-4 px-gutter">
        <MealCard eyebrow={tr("节气套餐")} title={trf("{0}暖胃{1}人套餐", term.name, prefs.serves)} lines={combo.map((r) => r.name).join(' · ')} facts={comboFacts} tag={trf("{0}宜温补", term.name)}
          img={cutout(SET_MEAL.key)} onOpen={() => push('R02', { id: combo[0].id })} />
        <MealCard eyebrow={tr("新上架")} title={fresh.name} lines={fresh.reason ?? fresh.desc} facts={freshFacts} tag={tr("当季冬笋")}
          img={cutout(NEW_IN)} onOpen={() => push('R02', { id: fresh.id })}
          extra={<button onClick={() => useApp.getState().openSheet({ name: 'c02', params: { mode: 'recipe', recipeId: fresh.id, serves: prefs.serves } })} aria-label={trf("把{0}的食材加入购物车", fresh.name)}
            className="press absolute right-[-6px] top-[20px] grid h-11 w-11 place-items-center"><span className="grid h-8 w-8 place-items-center rounded-full bg-card text-ink shadow-card"><Plus className="h-4 w-4" aria-hidden /></span></button>} />
      </div>
      <p className="px-gutter pt-3 text-micro leading-4 text-ink-3">{tr("成本按价格表估算 · 推荐指数由节气、时长、难度与你的偏好计算，不是用户评分")}</p>

      {/* 今日主推菜品 — full-bleed photograph, dark gradient, content on top */}
      <section className="pt-8" aria-labelledby="todays-pick">
        <h2 id="todays-pick" className="px-gutter pb-3 font-serif text-title-2 text-ink">{tr("今日主推菜品")}</h2>
        <div className="relative h-[440px] overflow-hidden">
          <button onClick={(e) => morphTo(e.currentTarget.querySelector('img'), () => push('R02', { id: pick.id }))} aria-hidden tabIndex={-1} className="absolute inset-0 block"><Photo src={pick.art.photoTall ?? pick.art.photo} className="h-full w-full" /></button>
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.32)_0%,rgba(0,0,0,0)_26%,rgba(0,0,0,0)_42%,rgba(0,0,0,.62)_72%,rgba(0,0,0,.82)_100%)]" />
          <span className="absolute left-gutter top-5 rounded-full bg-white/90 px-2.5 py-1 text-micro font-bold tracking-[0.08em] text-onlight">{trf("今日主推 · {0}", term.name)}</span>
          <button onClick={() => { toggleFav(pick.id); setFavBump((n) => n + 1) }} aria-pressed={pickFav} aria-label={pickFav ? trf("取消收藏{0}", pick.name) : trf("收藏{0}", pick.name)}
            className="press absolute right-[12px] top-[10px] grid h-11 w-11 place-items-center">
            <span key={favBump} className={cn('grid h-9 w-9 place-items-center rounded-full bg-black/30 backdrop-blur-md', favBump > 0 && 'fav-pop')}><Heart className={cn('h-[18px] w-[18px] text-white transition-colors', pickFav && 'fill-white')} aria-hidden /></span>
          </button>
          <div className="absolute inset-x-0 bottom-0 px-gutter pb-5 text-white">
            <p className="font-serif text-[30px] font-bold leading-9">{pick.name}</p>
            <p className="mt-1.5 max-w-[330px] text-footnote text-white/85 line-clamp-2">{pick.reason ? trf("{0}：{1}", term.name, pick.reason) : pick.desc}</p>
            <p className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-caption text-white/80">
              <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden />{trf("准备 {0} · 烹饪 {1} 分钟", pick.prep, pick.cook)}</span>
              <span className="inline-flex items-center gap-1"><ChefHat className="h-3.5 w-3.5" aria-hidden />{trf("难度 {0}", DIFF[pick.diff])}</span>
              <span className="inline-flex items-center gap-1"><Wallet className="h-3.5 w-3.5" aria-hidden />{trf("约 ¥{0}–{1}", pickFacts.cost[0], pickFacts.cost[1])}</span>
            </p>
            <div className="mt-4 flex gap-2">
              <button onClick={() => push('R02', { id: pick.id })} className="press h-11 flex-1 rounded-full bg-white text-subhead font-bold text-onlight">{tr("查看食谱")}</button>
              <button onClick={() => push('R03', { id: pick.id, serves: prefs.serves })} className="press flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-white/60 text-subhead font-bold text-white"><Play className="h-4 w-4" aria-hidden />{tr("开始跟做")}</button>
            </div>
          </div>
        </div>
      </section>

      {/* 做一顿节气饭 — the cooking task (choose → plan → list → cook), line icons */}
      <section className="px-gutter pt-8">
        <div className="rounded-panel bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="font-serif text-title-3 text-ink">{tr("做一顿节气饭")}</h2>
              <p className="text-caption text-ink-3">{tr("顺着节气，四步上桌")}</p>
            </div>
            <button onClick={() => push('J06', {})} className="press flex h-11 shrink-0 items-center gap-1 rounded-full bg-ink pl-4 pr-3 text-footnote font-bold text-bg">{tr("开始做")}<ChevronRight className="h-4 w-4" aria-hidden /></button>
          </div>
          <ol className="mt-4 flex items-start justify-between">
            {steps.map((st, i) => (
              <React.Fragment key={st.label}>
                {i > 0 && <li aria-hidden className="mt-[24px] h-px flex-1 border-t border-dashed border-ink/20" />}
                <li className="w-[64px] shrink-0">
                  <button onClick={st.go} className="press flex w-full flex-col items-center gap-1.5">
                    <span className="relative grid h-12 w-12 place-items-center rounded-full border border-ink/15 text-ink">
                      <st.Icon className="h-[22px] w-[22px]" aria-hidden />
                      <span className="absolute -right-1 -top-1 grid h-[18px] w-[18px] place-items-center rounded-full bg-ink text-[10px] font-bold text-bg">{i + 1}</span>
                    </span>
                    <span className="whitespace-nowrap text-caption font-medium text-ink-2">{st.label}</span>
                  </button>
                </li>
              </React.Fragment>
            ))}
          </ol>
        </div>
      </section>

      {/* 这个节气吃什么 — photo cards, no star ratings */}
      <section className="pt-9" aria-labelledby="eat">
        <SectionHeader id="eat" title={tr("这个节气吃什么")} action={tr("看全部")} onAction={() => push('R01', { term: term.id, title: trf("{0}推荐", term.name) })} />
        <div className="px-gutter pb-3.5">
          <Segmented size="sm" value={limit} onChange={setLimit} options={[{ value: 'all', label: tr("不限") }, { value: '10', label: tr("10 分钟") }, { value: '20', label: tr("20 分钟") }, { value: '30', label: tr("30 分钟") }]} />
        </div>
        {seasonal.length ? (
          <div className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-gutter pb-1 scroll-px-gutter">
            {seasonal.slice(0, 8).map((r) => (
              <button key={r.id} onClick={(e) => morphTo(e.currentTarget.querySelector('img'), () => push('R02', { id: r.id }))} className="press-card w-[156px] shrink-0 snap-start text-left" aria-label={trf("{0}，{1} 分钟", r.name, totalTime(r))}>
                <span className="relative block h-[196px] overflow-hidden rounded-card bg-fill">
                  <Photo src={r.art.photoTall ?? r.art.photo} className="h-full w-full" />
                  {badges[r.id] && <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-micro font-semibold text-onlight">{badges[r.id].text}</span>}
                </span>
                <span className={cn('mt-2 block font-serif text-headline text-ink', isEn() ? 'line-clamp-2' : 'truncate')}>{r.name}</span>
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
        {resume && (
          <div className="px-gutter pt-4">
            <button onClick={() => push('R05', { sessionId: resume.id })} className="press-card flex h-[64px] w-full items-center gap-3 rounded-panel bg-card px-3.5">
              <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink">
                <CookingPot className="h-5 w-5" aria-hidden />
                <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90" aria-hidden><circle cx="22" cy="22" r="20" fill="none" stroke="rgb(var(--c-line))" strokeWidth="2" /><circle cx="22" cy="22" r="20" fill="none" stroke="rgb(var(--c-primary))" strokeWidth="2" strokeDasharray={`${(resume.step / Math.max(1, RECIPE[resume.recipeId].steps.length)) * 125.6} 125.6`} strokeLinecap="round" /></svg>
              </span>
              <span className="min-w-0 flex-1 text-left">
                <span className="block truncate text-callout font-semibold text-ink">{RECIPE[resume.recipeId].name}</span>
                <span className="block text-caption text-ink-3">{trf("第 {0}/{1} 步 · 昨日 20:16 暂停", resume.step + 1, RECIPE[resume.recipeId].steps.length)}</span>
              </span>
              <span className="flex h-9 items-center gap-1 rounded-full bg-primary px-3.5 text-footnote font-bold text-on-primary"><Play className="h-3.5 w-3.5" aria-hidden />{tr("继续")}</span>
            </button>
          </div>
        )}
      </section>

      {/* 当季食材, with the term's dietary advice as a short editorial note (was a separate banner) */}
      <section className="pt-10">
        <SectionHeader title={tr("当季食材")} sub={hasLocal ? trf("{0} · 本地当季优先", tr(prefs.city)) : tr("通用时令 · 本地资料暂缺")} action={tr("看全部")} onAction={() => push('J06', { kind: produce })} />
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

      {/* 为你推荐 and the city's weekly favourites, one section with two tabs (was two sections + an activity strip) */}
      <section className="pt-10">
        <SectionHeader title={tr("为你挑选")} sub={picksTab === 'you' ? trf("清淡 · {0} 人份 · 常用炒锅和汤锅", prefs.serves) : tr("按本周保存的下厨记录排序 · 演示数据")}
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

      {/* 热门地方菜 — full photo on top, facts below; no star ratings */}
      <section className="pt-10">
        <SectionHeader title={tr("热门地方菜")} action={tr("看全部")} onAction={() => useApp.getState().switchTab('recipes')} />
        <div className="no-scrollbar flex gap-3.5 overflow-x-auto px-gutter pb-1">
          {regions.map((c) => (
            <button key={c.id} onClick={() => push('R01', { cuisine: c.id, title: c.label })} className="press-card w-[208px] shrink-0 text-left">
              <Photo src={c.top.art.photo} className="h-[136px] w-full rounded-card" />
              <span className="mt-2 block font-serif text-headline text-ink">{c.label}</span>
              <span className="mt-0.5 block text-caption text-ink-3">{trf("{0} 道 · {1}–{2} 分钟", c.n, c.tMin, c.tMax)}</span>
              {c.inSeason > 0 && <span className="mt-1.5 inline-block rounded-full bg-violet-soft px-2 py-0.5 text-micro font-semibold text-violet-ink">{trf("{0} 道当季", c.inSeason)}</span>}
            </button>
          ))}
        </div>
      </section>

      {/* 本节气 — story, countdown to the next term and the year's calendar in one module (were three blocks) */}
      <section className="px-gutter pt-10" aria-labelledby="this-term">
        <h2 id="this-term" className="pb-3 font-serif text-title-2 text-ink">{tr("本节气")}</h2>
        <div className="overflow-hidden rounded-panel bg-card">
          <button onClick={() => push('J08', {})} className="press-card relative block h-[188px] w-full text-left">
            <Photo src={STORY_SRC} className="absolute inset-0 h-full w-full" />
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.72)_0%,rgba(0,0,0,.35)_45%,rgba(0,0,0,0)_75%)]" />
            <span className="absolute left-4 top-3.5 rounded-full bg-white/90 px-2.5 py-0.5 text-micro font-semibold text-onlight">{trf("{0} · 3 幕", STORY.category)}</span>
            <span className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-4 text-white">
              <span className="min-w-0 flex-1">
                <span className={cn('block font-serif', isEn() ? 'text-title-3 line-clamp-2' : 'text-title-2')}>{STORY.title}</span>
                <span className="mt-0.5 block truncate text-caption text-white/80">{tr("外婆说，经过第一场寒潮的萝卜，只剩清甜。")}</span>
              </span>
              <ArrowRight className="mb-1 h-5 w-5 shrink-0" aria-hidden />
            </span>
          </button>
          <button onClick={() => push('J05', { id: nextTerm.id })} className="press-soft flex w-full items-center gap-4 px-4 py-3.5 text-left">
            <span className="shrink-0">
              <span className="block text-micro font-semibold text-ink-3">{trf("距{0} · {1}", nextTerm.name, fmtMD(next.start))}</span>
              <span className="mt-0.5 flex items-baseline gap-1.5" role="timer" aria-label={trf("还有 {0} 天 {1} 小时", Math.floor(cd.h / 24), cd.h % 24)}>
                <span className="tnum font-serif text-[26px] font-bold leading-8 text-ink">{Math.floor(cd.h / 24)}</span><span className="text-caption text-ink-2">{tr("天")}</span>
                <span className="tnum text-caption text-ink-3">{`${pad(cd.h % 24)}:${pad(cd.m)}:${pad(cd.s)}`}</span>
              </span>
            </span>
            <span className="h-10 w-px shrink-0 bg-line" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block text-callout font-semibold leading-5 text-ink">{trf("提前备好 {0} 样", nextTerm.foods.length)}</span>
              <span className="mt-0.5 block truncate text-caption text-ink-3">{nextTerm.foods.map((id) => INGREDIENTS[id]?.name).filter(Boolean).join(sep())}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-ink-3" aria-hidden />
          </button>
          <button onClick={() => push('J04', {})} className="press-soft flex h-[52px] w-full items-center gap-3 border-t border-line px-4 text-left">
            <CalendarDays className="h-5 w-5 text-ink" aria-hidden /><span className="flex-1 text-callout text-ink">{tr("查看全年 24 节气")}</span>
            <span className="text-caption text-ink-3">{tr("2026 · 第 21/24")}</span><ChevronRight className="h-4 w-4 text-ink-3" aria-hidden />
          </button>
        </div>
      </section>
    </Page>
    {/* Once the hero scrolls away, a frosted page-colour bar sits behind the status bar (status text turns dark; see App) */}
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[54px] bg-bg/85 shadow-[0_0.5px_0_rgb(var(--c-ink)/.1)] backdrop-blur-xl transition-opacity" style={{ opacity: Math.min(1, Math.max(0, (scrollY - 240) / 60)) }} />
    </>
  )
}
