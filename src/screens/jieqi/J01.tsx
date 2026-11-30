import { tr, trf, unitLabel, isEn, sep } from '@/lib/i18n'
import * as React from 'react'
import { MapPin, ChevronDown, Search, ArrowRight, Play, ChevronRight, CalendarDays, Plus, ShieldCheck, Star, Timer, Carrot, Soup, CakeSlice, BookOpen, Clock, Flame, Users, Wallet, Heart, ChefHat, ClipboardList, CookingPot } from 'lucide-react'
import { Page, SectionHeader, RecipeCard, IngredientTile, RecipeRow } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { Art, Dish } from '@/art'
import { useApp } from '@/store/app'
import { useNowTerm } from '@/lib/term'
import { RECIPES, RECIPE, CUISINES, totalTime, DIFF } from '@/data/recipes'
import { SET_MEAL, NEW_IN, TODAY_PICK_ORDER, mealFacts, cutout, type MealFacts } from '@/data/meal-info'
import { BrandMark, Avatar } from '@/components/brand'
import { PHOTOS } from '@/data/photos'
import { INGREDIENTS } from '@/data/ingredients'
import { LOCAL_DATA, STORY, DEMO_NOW } from '@/data/misc'
import { cn } from '@/lib/utils'
import { fmtMD } from '@/lib/solar'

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
const HERO_SRC = PHOTOS['r:' + HERO_ID]?.url?.replace(/&w=\d+&h=\d+&fit=crop&crop=entropy/, '&w=1100')
const STORY_SRC = PHOTOS['r:shiitake-chicken']?.url?.replace(/&w=\d+&h=\d+/, '&w=700&h=392')
const pad = (n: number) => String(n).padStart(2, '0')

/** Live countdown to the next term, ticking from the demo clock. */
function useCountdown(target: Date) {
  const [now, setNow] = React.useState(() => DEMO_NOW.getTime())
  React.useEffect(() => { const t0 = Date.now(), base = DEMO_NOW.getTime(); const id = window.setInterval(() => setNow(base + Date.now() - t0), 1000); return () => window.clearInterval(id) }, [])
  const left = Math.max(0, target.getTime() - now)
  return { h: Math.floor(left / 3600000), m: Math.floor(left / 60000) % 60, s: Math.floor(left / 1000) % 60 }
}

/** Photo with a same-size shimmer placeholder, so the layout never jumps when it arrives. */
function Photo({ src, className, imgClassName, alt = '', priority }: { src?: string; className?: string; imgClassName?: string; alt?: string; priority?: boolean }) {
  const [loaded, setLoaded] = React.useState(false)
  return (
    <span className={cn('block overflow-hidden', !loaded && 'img-skel', className)}>
      {src && <img src={src} alt={alt} decoding="async" draggable={false} {...(priority ? { fetchpriority: 'high' } : { loading: 'lazy' as const })} onLoad={() => setLoaded(true)} data-loaded={loaded || undefined} className={cn('fade-img h-full w-full object-cover', imgClassName)} />}
    </span>
  )
}

/** Small line-icon fact: a clock, people, cost… */
function Fact({ Icon, children }: { Icon: typeof Clock; children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1 whitespace-nowrap"><Icon className="h-3.5 w-3.5 shrink-0 text-ink-3" aria-hidden />{children}</span>
}

/** Dish card for the 节气套餐 / 新上架 row: transparent dish on the page colour, then facts in four levels. */
function MealCard({ eyebrow, title, lines, facts, tag, img, onOpen, onAll, extra }: {
  eyebrow: string; title: string; lines: string; facts: MealFacts; tag?: string; img?: string; onOpen: () => void; onAll: () => void; extra?: React.ReactNode
}) {
  return (
    <article className="relative flex min-w-0 flex-col">
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-bold tracking-[0.14em] text-ink-3">{eyebrow}</h2>
        <button onClick={onAll} className="press-soft -mr-2 flex h-11 items-center px-2 text-[12px] font-semibold text-primary">{tr("看全部")}</button>
      </div>
      <button onClick={onOpen} className="press-card flex flex-1 flex-col text-left" aria-label={`${title}：${lines}`}>
        <span className="relative block aspect-square w-full">
          <span aria-hidden className="absolute inset-x-[8%] bottom-[6%] h-[14%] rounded-[50%] bg-[rgb(var(--c-shadow)/.10)] blur-[10px]" />
          {img && <img src={img} alt="" loading="lazy" decoding="async" draggable={false} className="relative h-full w-full object-contain drop-shadow-[0_10px_14px_rgb(var(--c-shadow)/.18)]" />}
        </span>
        <span className={cn('mt-1 block font-bold leading-[21px] text-ink line-clamp-2', isEn() ? 'text-[15px]' : 'text-[16px]')}>{title}</span>
        <span className="mt-0.5 block text-[12px] leading-4 text-ink-2 line-clamp-2">{lines}</span>
        <span className="mt-2 flex flex-wrap gap-x-2.5 gap-y-1 text-[11.5px] leading-4 text-ink-2">
          <Fact Icon={Clock}>{trf("准备 {0}min", facts.prep)}</Fact>
          <Fact Icon={Flame}>{trf("烹饪 {0}min", facts.cook)}</Fact>
          <Fact Icon={Users}>{trf("适合 {0} 人", facts.serves)}</Fact>
          <Fact Icon={Wallet}>{trf("约 ¥{0}–{1}", facts.cost[0], facts.cost[1])}</Fact>
        </span>
        <span className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] leading-4">
          <span className="whitespace-nowrap font-semibold text-ink">{trf("推荐指数 {0}/5", facts.score.toFixed(1))}</span>
          {tag && <span className="whitespace-nowrap rounded-full bg-[rgb(var(--c-soft))] px-1.5 py-px font-semibold text-primary-700">{tag}</span>}
        </span>
      </button>
      {extra}
    </article>
  )
}

export default function J01() {
  const { term, nextTerm, next, dayOf, today } = useNowTerm()
  const push = useApp((s) => s.push)
  const prefs = useApp((s) => s.prefs)
  const sessions = useApp((s) => s.sessions)
  const favs = useApp((s) => s.favRecipes)
  const toggleFav = useApp((s) => s.toggleFavRecipe)
  const signedIn = useApp((s) => s.account.status === 'user')
  const reduceMotion = useApp((s) => s.settings.reduceMotion)
  const [limit, setLimit] = React.useState<'all' | '10' | '20' | '30'>('all')
  const [produce, setProduce] = React.useState<'veg' | 'fruit'>('veg')
  const [scrollY, setScrollY] = React.useState(0)
  const [favBump, setFavBump] = React.useState(0)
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
  const regions = (['zhe', 'yue', 'chuan', 'lu'] as const).map((id) => {
    const c = CUISINES.find((x) => x.id === id)!
    const rs = RECIPES.filter((r) => r.cuisine === id)
    const times = rs.map(totalTime)
    const top = [...rs].sort((a, b) => b.cooks - a.cooks)[0]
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
    <Page onScroll={setScrollY}>
      {/* Hero — full-bleed photograph that dissolves into the page colour (no card, no rounded corners) */}
      <section className="relative">
        <button onClick={() => push('R02', { id: HERO_ID })} aria-hidden tabIndex={-1} className="absolute inset-x-0 top-0 block h-[492px] w-full">
          {HERO_SRC ? <Photo src={HERO_SRC} priority className="h-full w-full" imgClassName="object-[58%_50%]" />
            : <Dish art={RECIPE[HERO_ID].art} bg="night" className="absolute inset-0" />}
        </button>
        {/* Top scrim for the status bar and top bar; bottom fade starts at ~58% and ends exactly on the page colour */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/55 via-black/20 to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[492px] bg-[linear-gradient(180deg,rgb(var(--c-bg)/0)_0%,rgb(var(--c-bg)/0)_55%,rgb(var(--c-bg)/.62)_64%,rgb(var(--c-bg)/.93)_74%,rgb(var(--c-bg))_86%)]" />
        {!reduceMotion && (
          <div className="snowfield pointer-events-none absolute inset-x-0 top-0 h-[300px]" aria-hidden>
            {Array.from({ length: 14 }, (_, i) => <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDuration: `${6 + (i % 5)}s`, animationDelay: `${-i * 0.7}s`, opacity: 0.3 + (i % 3) * 0.18, width: 2 + (i % 3), height: 2 + (i % 3) }} />)}
          </div>
        )}

        {/* Top bar — compact: mark, name, region, search, avatar on one centre line */}
        <header className="relative flex h-11 items-center gap-1.5 px-gutter text-white" style={{ marginTop: 'calc(var(--safe-top) - 2px)' }}>
          <BrandMark size={27} className="shrink-0 drop-shadow-[0_1px_4px_rgba(0,0,0,.35)]" />
          <span className={cn('whitespace-nowrap font-display font-bold tracking-tight [text-shadow:0_1px_6px_rgba(0,0,0,.35)]', isEn() ? 'text-[14px] max-[400px]:hidden' : 'text-[16px] max-[340px]:hidden')}>{tr("时序食养")}</span>
          <button onClick={() => useApp.getState().openSheet({ name: 'j03', params: { from: 'J01' } })} aria-label={trf("当前地区 {0}，更换地区", tr(prefs.city))}
            className="press ml-1 flex h-11 min-w-0 items-center">
            <span className="glass-dark flex h-[29px] min-w-0 items-center gap-1 rounded-full pl-2 pr-1.5 text-[12px] font-semibold">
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
          <h1 className={cn('font-display font-black tracking-tight text-ink [text-shadow:0_1px_18px_rgb(var(--c-bg)/.9)]', isEn() ? 'text-[34px] leading-[42px] max-[360px]:text-[29px] max-[360px]:leading-[37px]' : 'whitespace-nowrap text-[44px] leading-[55px] max-[360px]:text-[36px] max-[360px]:leading-[48px]')}>
            <span className="block">{term.name}</span>
            <span className="block text-primary">{tr("吃点暖的")}</span>
          </h1>
          <p className="mt-2.5 max-w-[320px] text-footnote text-ink-2">{hasLocal ? term.hint : tr("通用时令：") + term.hint}<span className="block text-ink-3">{trf("{0} · {1}第 {2} 天 · 今日 6° 小雨转阴", fmtMD(today), term.name, dayOf)}</span></p>
          <button onClick={() => push('J05', { id: term.id })} className="press -ml-0.5 mt-2 flex h-11 items-center">
            <span className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-sun pl-3.5 pr-3 text-[12.5px] font-bold text-night shadow-[0_4px_14px_rgba(233,168,0,.28)]">
              {trf("了解更多的{0}故事", term.name)}<ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </span>
          </button>
        </div>
      </section>

      {/* Shortcuts — line icons, no container card */}
      <nav aria-label={tr("快捷入口")} className="pt-4">
        <div className="no-scrollbar flex justify-between gap-1 overflow-x-auto px-gutter max-[370px]:justify-start">
          {SHORTCUTS.map((s) => (
            <button key={s.label} onClick={() => push(s.go[0], s.go[1] as any)} className="press flex w-[52px] shrink-0 flex-col items-center gap-1.5">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-card text-ink shadow-[0_1px_2px_rgb(var(--c-shadow)/.06)]"><s.Icon className="h-[22px] w-[22px]" aria-hidden /></span>
              <span className="whitespace-nowrap text-[11.5px] font-medium leading-4 text-ink-2">{tr(s.label)}</span>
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

      {/* 节气套餐 · 新上架 — transparent dishes on the page colour */}
      <div className="grid grid-cols-2 gap-4 px-gutter pt-6">
        <MealCard eyebrow={tr("节气套餐")} title={trf("{0}暖胃{1}人套餐", term.name, prefs.serves)} lines={combo.map((r) => r.name).join(' · ')} facts={comboFacts} tag={trf("{0}宜温补", term.name)}
          img={cutout(SET_MEAL.key)} onOpen={() => push('R02', { id: combo[0].id })} onAll={() => push('R01', { term: term.id, title: trf("{0}推荐", term.name) })} />
        <MealCard eyebrow={tr("新上架")} title={fresh.name} lines={fresh.reason ?? fresh.desc} facts={freshFacts} tag={tr("当季冬笋")}
          img={cutout(NEW_IN)} onOpen={() => push('R02', { id: fresh.id })} onAll={() => push('R01', { term: term.id, title: trf("{0}推荐", term.name) })}
          extra={<button onClick={() => useApp.getState().openSheet({ name: 'c02', params: { mode: 'recipe', recipeId: fresh.id, serves: prefs.serves } })} aria-label={trf("把{0}的食材加入购物车", fresh.name)}
            className="press absolute right-[-6px] top-[44px] grid h-11 w-11 place-items-center"><span className="grid h-8 w-8 place-items-center rounded-full bg-card text-ink shadow-card"><Plus className="h-4 w-4" aria-hidden /></span></button>} />
      </div>
      <p className="px-gutter pt-3 text-[11px] leading-4 text-ink-3">{tr("成本按价格表估算 · 推荐指数由节气、时长、难度与你的偏好计算，不是用户评分")}</p>

      {/* 今日主推菜品 — full-bleed photograph, dark gradient, content on top */}
      <section className="pt-8" aria-labelledby="todays-pick">
        <h2 id="todays-pick" className="px-gutter pb-3 text-title-2 text-ink">{tr("今日主推菜品")}</h2>
        <div className="relative h-[440px] overflow-hidden">
          <button onClick={() => push('R02', { id: pick.id })} aria-hidden tabIndex={-1} className="absolute inset-0 block"><Photo src={pick.art.photo} className="h-full w-full" /></button>
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.32)_0%,rgba(0,0,0,0)_26%,rgba(0,0,0,0)_42%,rgba(0,0,0,.62)_72%,rgba(0,0,0,.82)_100%)]" />
          <span className="absolute left-gutter top-5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold tracking-[0.08em] text-ink">{trf("今日主推 · {0}", term.name)}</span>
          <button onClick={() => { toggleFav(pick.id); setFavBump((n) => n + 1) }} aria-pressed={pickFav} aria-label={pickFav ? trf("取消收藏{0}", pick.name) : trf("收藏{0}", pick.name)}
            className="press absolute right-[12px] top-[10px] grid h-11 w-11 place-items-center">
            <span key={favBump} className={cn('grid h-9 w-9 place-items-center rounded-full bg-black/30 backdrop-blur-md', favBump > 0 && 'fav-pop')}><Heart className={cn('h-[18px] w-[18px] text-white transition-colors', pickFav && 'fill-white')} aria-hidden /></span>
          </button>
          <div className="absolute inset-x-0 bottom-0 px-gutter pb-5 text-white">
            <p className="font-display text-[30px] font-black leading-9">{pick.name}</p>
            <p className="mt-1.5 max-w-[330px] text-footnote text-white/85 line-clamp-2">{pick.reason ? trf("{0}：{1}", term.name, pick.reason) : pick.desc}</p>
            <p className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-white/80">
              <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden />{trf("准备 {0} · 烹饪 {1} 分钟", pick.prep, pick.cook)}</span>
              <span className="inline-flex items-center gap-1"><ChefHat className="h-3.5 w-3.5" aria-hidden />{trf("难度 {0}", DIFF[pick.diff])}</span>
              <span className="inline-flex items-center gap-1"><Wallet className="h-3.5 w-3.5" aria-hidden />{trf("约 ¥{0}–{1}", pickFacts.cost[0], pickFacts.cost[1])}</span>
            </p>
            <div className="mt-4 flex gap-2">
              <button onClick={() => push('R02', { id: pick.id })} className="press h-11 flex-1 rounded-full bg-white text-subhead font-bold text-ink">{tr("查看食谱")}</button>
              <button onClick={() => push('R03', { id: pick.id, serves: prefs.serves })} className="press flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-white/60 text-subhead font-bold text-white"><Play className="h-4 w-4" aria-hidden />{tr("开始跟做")}</button>
            </div>
          </div>
        </div>
      </section>

      {/* 做一顿节气饭 — the cooking task (choose → plan → list → cook), line icons */}
      <section className="px-gutter pt-6">
        <div className="rounded-panel bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-headline text-ink">{tr("做一顿节气饭")}</h2>
              <p className="text-caption text-ink-3">{tr("顺着节气，四步上桌")}</p>
            </div>
            <button onClick={() => push('J06', {})} className="press flex h-11 shrink-0 items-center gap-1 rounded-full bg-ink pl-4 pr-3 text-footnote font-bold text-white">{tr("开始做")}<ChevronRight className="h-4 w-4" aria-hidden /></button>
          </div>
          <ol className="mt-4 flex items-start justify-between">
            {steps.map((st, i) => (
              <React.Fragment key={st.label}>
                {i > 0 && <li aria-hidden className="mt-[24px] h-px flex-1 border-t border-dashed border-ink/20" />}
                <li className="w-[64px] shrink-0">
                  <button onClick={st.go} className="press flex w-full flex-col items-center gap-1.5">
                    <span className="relative grid h-12 w-12 place-items-center rounded-full border border-ink/15 text-ink">
                      <st.Icon className="h-[22px] w-[22px]" aria-hidden />
                      <span className="absolute -right-1 -top-1 grid h-[18px] w-[18px] place-items-center rounded-full bg-ink text-[10px] font-bold text-white">{i + 1}</span>
                    </span>
                    <span className="whitespace-nowrap text-[12px] font-medium text-ink-2">{st.label}</span>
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

      {/* Countdown to the next term */}
      <section className="px-gutter pt-5">
        <button onClick={() => push('J05', { id: nextTerm.id })} className="press-card flex w-full items-center gap-4 rounded-panel bg-card p-4 text-left">
          <span className="shrink-0">
            <span className="flex items-center gap-1 whitespace-nowrap text-[11px] font-bold tracking-[0.12em] text-ink-3"><Timer className="h-3.5 w-3.5" aria-hidden />{tr("节气倒计时")}</span>
            <span className="mt-1.5 flex items-baseline gap-1" role="timer" aria-label={trf("还有 {0} 小时 {1} 分", cd.h, cd.m)}>
              {[[cd.h, tr("时")], [cd.m, tr("分")], [cd.s, tr("秒")]].map(([v, l], i) => (
                <span key={i} className="flex items-baseline gap-0.5"><span className="tnum text-[22px] font-bold leading-7 text-ink">{pad(v as number)}</span><span className="text-[10px] font-semibold text-ink-3">{l}</span></span>
              ))}
            </span>
          </span>
          <span className="h-10 w-px shrink-0 bg-line" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-semibold text-ink-3">{trf("{0} · {1}", nextTerm.name, fmtMD(next.start))}</span>
            <span className="block text-callout font-bold leading-5 text-ink">{tr("提前备好")} <span className="text-primary">{nextTerm.foods.length}</span> {tr("样")}</span>
            <span className="mt-0.5 block truncate text-[11px] text-ink-2">{nextTerm.foods.map((id) => INGREDIENTS[id]?.name).filter(Boolean).join(sep())}</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-ink-3" aria-hidden />
        </button>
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
            <span className="relative grid h-11 w-11 place-items-center rounded-full text-ink">
              <CookingPot className="h-5 w-5" aria-hidden />
              <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90" aria-hidden><circle cx="22" cy="22" r="20" fill="none" stroke="rgb(var(--c-line))" strokeWidth="2" /><circle cx="22" cy="22" r="20" fill="none" stroke="rgb(var(--c-primary))" strokeWidth="2" strokeDasharray={`${(resume.step / Math.max(1, RECIPE[resume.recipeId].steps.length)) * 125.6} 125.6`} strokeLinecap="round" /></svg>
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

      {/* Cooking activity (demo data until real aggregated records exist; no star ratings are shown) */}
      <section className="px-gutter pt-6">
        <button onClick={() => push('R01', { term: term.id, title: trf("{0}推荐", term.name) })} className="press-card flex w-full items-center gap-3 rounded-panel bg-card px-4 py-3.5 text-left">
          <ShieldCheck className="h-6 w-6 shrink-0 text-ink" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-footnote font-bold text-ink">{trf("{0}当季菜谱 {1} 道", term.name, RECIPES.filter((r) => r.terms.includes(term.id)).length)}</span>
            <span className="block truncate text-[11px] text-ink-3">{trf("累计下厨 {0} 次 · 演示数据", cookedThisTerm.toLocaleString())}</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-ink-3" aria-hidden />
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
