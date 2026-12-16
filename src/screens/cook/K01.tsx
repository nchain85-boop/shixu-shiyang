import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { Play, PackageCheck, ChevronRight, Target, Flame, Check } from 'lucide-react'
import { Page, LargeTitle, RecipeRow } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { Progress } from '@/components/ui/progress'
import { ChartCard, CalendarHeat } from '@/components/charts'
import { CookingTask } from '@/components/cooking-task'
import { Dish } from '@/art'
import { Illo } from '@/art/illo'
import { useApp } from '@/store/app'
import { useNowTerm } from '@/lib/term'
import { RECIPE } from '@/data/recipes'
import { TODAY } from '@/data/misc'
import { stats, rangeOf, calendarDays, topRecipes, mdCN, type Period } from '@/lib/stats'
import { lastPeriod, setLastPeriod } from '@/lib/review-period'
import { cn } from '@/lib/utils'

/**
 * K01 开始做 — the cooking hub behind the centre tab. No recommendations here (finding dishes happens on 节气 / 食谱):
 * 1 继续做 (unfinished sessions → R05, recipes ready from the cart → R03), then the 下厨报告 content for the chosen period:
 * 2 饮食目标 (→ K02 全部分析), 3 下厨日历 shown in full (a date → K03 that day's records), 4 最爱做的菜.
 * Same data source as 我的 → 下厨回顾 (store records + lib/stats). Guests see a sign-in card instead of 2–4.
 */
export default function K01() {
  const { term } = useNowTerm()
  const sessions = useApp((s) => s.sessions)
  const cart = useApp((s) => s.cart)
  const prefs = useApp((s) => s.prefs)
  const records = useApp((s) => s.records)
  const user = useApp((s) => (s.account.status === 'user' ? s.account.user : undefined))
  const push = useApp((s) => s.push)
  const [period, setP] = React.useState<Period>(lastPeriod)
  const setPeriod = (p: Period) => { setLastPeriod(p); setP(p) }
  const s = React.useMemo(() => stats(records, period), [records, period])
  const days = React.useMemo(() => calendarDays(records, period), [records, period])
  const range = rangeOf(period)
  const top = topRecipes(s.rs).slice(0, 3)
  const thisWeek = records.filter((r) => r.date >= rangeOf(7).start).length

  const active = [...sessions].filter((x) => RECIPE[x.recipeId]).sort((a, b) => (b.pausedAt ?? b.startedAt) - (a.pausedAt ?? a.startedAt))
  // Recipes whose cart lines are all marked 已备齐: ready to cook now
  const ready = Array.from(new Set(cart.flatMap((l) => l.sources.map((s) => s.recipeId)).filter(Boolean) as string[]))
    .filter((rid) => { const ls = cart.filter((l) => l.sources.some((s) => s.recipeId === rid)); return RECIPE[rid] && ls.length && ls.every((l) => l.done) })
    .filter((rid) => !active.some((s) => s.recipeId === rid))
  const openAnalysis = () => push('K02', { period })

  return (
    <Page>
      <LargeTitle title={tr("开始做")} titleClassName="text-title-1" sub={trf("{0}时令 · 跟着步骤一步步做", term.name)} />

      {/* 1 · 继续做 — every unfinished session, newest first; then recipes whose ingredients are all ticked off in the cart */}
      {active.length > 0 && (
        <section className="px-gutter pt-2" aria-labelledby="k-active">
          <h2 id="k-active" className="pb-2.5 font-serif text-title-3 text-ink">{trf("进行中 · {0}", active.length)}</h2>
          <div className="space-y-2.5">{active.map((x) => <CookingTask key={x.id} sessionId={x.id} />)}</div>
        </section>
      )}
      {ready.length > 0 && (
        <section className="px-gutter pt-5" aria-labelledby="k-ready">
          <h2 id="k-ready" className="flex items-center gap-1.5 pb-1 font-serif text-title-3 text-ink"><PackageCheck className="h-5 w-5 text-ok" aria-hidden />{tr("食材已备齐，可以开做")}</h2>
          <div className="rounded-card bg-card px-3 shadow-card">
            {ready.map((id) => (
              <div key={id} className="border-b border-line last:border-0">
                <RecipeRow id={id} trailing={
                  <button onClick={() => push('R03', { id, serves: prefs.serves })} aria-label={trf("开始做{0}", RECIPE[id].name)} className="press flex h-9 shrink-0 items-center gap-1 rounded-full bg-action px-3.5 text-footnote font-semibold text-on-action">
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden />{tr("开始")}
                  </button>} />
              </div>
            ))}
          </div>
        </section>
      )}

      {!user ? (
        /* Guest: the same sign-in card as 我的 */
        <section className="px-gutter pt-5">
          <div className="overflow-hidden rounded-panel bg-card p-5">
            <div className="flex items-start gap-4">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#FFF7E3]"><Illo name="pot" size={40} /></span>
              <div className="min-w-0 flex-1">
                <h2 className="font-serif text-title-3 text-ink">{tr("登录后开始记录每一顿节气饭")}</h2>
                <p className="mt-1 text-footnote text-ink-3">{tr("你的下厨记录、口味变化和营养回顾会显示在这里。")}</p>
              </div>
            </div>
            <ul className="mt-4 space-y-2 border-t border-line pt-4 text-footnote text-ink-2">
              {[tr("保存餐食照片与心得，私密或公开分享"), tr("下厨日历、常做菜和营养轮廓"), tr("收藏与偏好在设备间同步")].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-primary" aria-hidden />{t}</li>
              ))}
            </ul>
            <button onClick={() => useApp.getState().openAuth(tr("开始记录"))} className="press mt-4 h-11 w-full rounded-full bg-action text-subhead font-bold text-on-action shadow-cta">{tr("登录 / 注册")}</button>
          </div>
        </section>
      ) : (
        <>
          {/* Period — one switch for goals, calendar and favourites */}
          <section className="px-gutter pt-6">
            <h2 className="font-serif text-title-2 text-ink">{tr("回顾周期")}</h2>
            <p className="tnum text-footnote text-ink-3">{trf("{0} · 来源：已保存的下厨记录", range.label)}</p>
            <Segmented className="mt-2" value={String(period) as any} onChange={(v) => setPeriod(+v as Period)} options={[{ value: '7', label: tr("7 天") }, { value: '30', label: tr("30 天") }, { value: '90', label: tr("90 天") }]} />
          </section>

          <div className="space-y-3 px-gutter pt-3">
            {/* 2 · 饮食目标 — the three goals; every analysis is one level down (K02) */}
            <section className="overflow-hidden rounded-panel bg-card">
              <button onClick={openAnalysis} className="press-soft flex w-full items-center gap-1.5 px-4 pt-4 text-left" aria-label={trf("饮食目标，查看全部分析（{0} 项）", 8)}>
                <Target className="h-5 w-5 text-ink" aria-hidden /><h3 className="flex-1 text-headline font-bold text-ink">{tr("饮食目标")}</h3><ChevronRight className="h-5 w-5 text-ink-3" aria-hidden />
              </button>
              <div className="space-y-3.5 px-4 pb-4 pt-3">
                {[{ g: tr("每周下厨 3 次"), v: thisWeek, t: 3, note: trf("本周已 {0} 次", thisWeek) }, { g: tr("多吃蔬菜"), v: s.groups[0].value, t: s.classified, note: trf("{0}/{1} 次有蔬菜", s.groups[0].value, s.classified) }, { g: tr("控制油盐"), v: s.rs.filter((r) => r.taste !== '偏咸').length, t: s.count, note: trf("{0} 次口味偏咸", s.rs.filter((r) => r.taste === '偏咸').length) }].map((x) => (
                  <div key={x.g}>
                    <div className="flex items-baseline justify-between"><span className="text-callout font-bold text-ink">{x.g}</span><span className="text-footnote text-ink-3">{x.note}</span></div>
                    <Progress aria-label={`${x.g} · ${x.note}`} className="mt-1.5 h-2" value={(x.v / Math.max(1, x.t)) * 100} barClassName={x.v >= x.t ? 'bg-ok' : 'bg-action'} />
                  </div>
                ))}
              </div>
              <button onClick={openAnalysis} className="press-soft flex h-12 w-full items-center justify-center gap-1 border-t border-line text-subhead font-semibold text-primary">
                {trf("查看全部分析（{0} 项）", 8)}<ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </section>

            {/* 3 · 下厨日历 — shown in full for every period; a date opens that day's records (K03) */}
            <ChartCard title={tr("下厨日历")} sub={trf("{0} 天里下厨 {1} 次{2}", period, s.count, '') + ' · ' + tr("每格一天 · 颜色越深次数越多")}
              table={{ head: ['日期', '次数'], rows: days.filter((d) => d.inRange && d.count).map((d) => [mdCN(d.date), d.count]) }} foot={tr("点日期查看当天的记录")}>
              <CalendarHeat days={days} today={TODAY} onSelect={(d) => push('K03', { date: d })} />
            </ChartCard>

            {/* 4 · 最爱做的菜 */}
            <section className="rounded-panel bg-card p-4">
              <h3 className="flex items-center gap-1.5 text-headline font-bold text-ink"><Flame className="h-5 w-5 text-ink" aria-hidden />{tr("最爱做的菜")}</h3>
              {top.length ? (
                <ol className="mt-2">{top.map(([id, n], i) => (
                  <li key={id}><button onClick={() => push('R02', { id })} className="press-soft flex min-h-[56px] w-full items-center gap-3 border-b border-line text-left last:border-0">
                    <span className={cn('grid h-7 w-7 place-items-center rounded-full text-caption font-bold', i === 0 ? 'bg-sun text-onlight' : 'bg-violet-soft text-violet-ink')}>{i + 1}</span>
                    <Dish art={RECIPE[id].art} bg="soft" className="h-11 w-11" rounded="rounded-thumb" steam={false} /><span className="flex-1 text-callout font-bold text-ink">{RECIPE[id].name}</span><span className="tnum text-footnote font-bold text-ink-2">{trf("{0} 次", n)}</span></button></li>))}
                </ol>
              ) : <p className="pt-3 text-footnote text-ink-3">{tr("这段时间还没有做过记录")}</p>}
            </section>
          </div>
        </>
      )}
    </Page>
  )
}
