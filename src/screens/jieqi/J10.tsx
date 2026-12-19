import { tr, trf, tSoft, isEn, sep } from '@/lib/i18n'
import * as React from 'react'
import { ArrowRight, Clock, ChefHat } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { useApp } from '@/store/app'
import { useNowTerm } from '@/lib/term'
import { RECIPES, RECIPE, totalTime, DIFF } from '@/data/recipes'
import { STORY } from '@/data/misc'
import { photoFor } from '@/data/photos'
import { RESTAURANTS } from '@/data/restaurants'
import { cn } from '@/lib/utils'
import { morphTo } from '@/lib/morph'
import { Photo, Fact, SubHeader, MainHeader } from './J01'

const STORY_SRC = photoFor('r:daikon-chicken')

/** J10 更多节气内容 (v2 · F09): the home blocks that made the old home page 4.5 screens long. */
export default function J10() {
  const { term } = useNowTerm()
  const push = useApp((s) => s.push)
  const prefs = useApp((s) => s.prefs)
  const [limit, setLimit] = React.useState<'all' | '10' | '20' | '30'>('all')
  const seasonal = React.useMemo(() => {
    const order = ['daikon-chicken', 'bamboo-chicken', 'tomato-egg', 'yanduxian', 'pianerchuan', 'shiitake-chicken', 'pickled-bamboo', 'rock-sugar-pear']
    const pool = RECIPES.filter((r) => r.terms.includes(term.id))
    return [...order.map((id) => RECIPE[id]), ...pool.filter((r) => !order.includes(r.id))].filter((r) => limit === 'all' || totalTime(r) <= +limit)
  }, [term.id, limit])
  const badges: Record<string, { text: string; tone: 'night' | 'sun' | 'soft' }> = {
    'daikon-chicken': { text: tr("本地当季"), tone: 'night' }, 'bamboo-chicken': { text: trf("{0}推荐", term.name), tone: 'sun' },
  }
  return (
    <Page tabBar={false}>
      <NavBar title={tr("更多节气内容")} subtitle={term.name} />
      {/* 更多推荐 — in-season dishes filtered by cooking time */}
      <section className="pt-4" aria-labelledby="eat">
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


      {/* 饮食文化 — the term's story (the 24 solar terms strip now sits below the shortcuts) */}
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
  )
}
