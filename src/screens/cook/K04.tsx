import { tr, trf, joinT } from '@/lib/i18n'
import * as React from 'react'
import { Sparkles, ShoppingBasket, Trash2, Plus, Play, Clock, Users, Share2 } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { useApp } from '@/store/app'
import { useNowTerm } from '@/lib/term'
import { RECIPE, totalTime } from '@/data/recipes'
import { next7, candidates, suggestPlan, addPlanToCart, planIngredients } from './plan'
import { cn } from '@/lib/utils'

/** K04 这周吃什么 (v2 · T1): pick dinners for the next 7 days from in-season dishes; one combined shopping list. */
export default function K04({ fill }: { fill?: boolean }) {
  const { term } = useNowTerm()
  // Opened from 排一下这周吃什么: suggest dinners for the empty days once, so the button does what it says
  React.useEffect(() => { if (!fill) return; const st = useApp.getState(); if (!next7().some((d) => st.plan[d.date])) st.setPlanAll(suggestPlan(term.id, st.prefs, st.plan)) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const plan = useApp((s) => s.plan)
  const prefs = useApp((s) => s.prefs)
  const pantry = useApp((s) => s.pantry)
  const push = useApp((s) => s.push)
  const setDay = useApp((s) => s.setPlanDay)
  const [pickFor, setPickFor] = React.useState<string | null>(null)
  const [share, setShare] = React.useState(false)
  const days = next7()
  const planned = days.filter((d) => RECIPE[plan[d.date]])
  const pool = candidates(term.id, prefs)
  const { items } = planIngredients(plan, prefs.serves, pantry)
  const nIng = new Set(items.map((x) => x.ing)).size
  const minutes = planned.reduce((a, d) => a + totalTime(RECIPE[plan[d.date]]), 0)

  return (
    <Page tabBar={false} bottom={
      <div className="glass flex gap-2 rounded-[30px] p-1.5">
        <Button variant="outline" className="flex-1 px-3" onClick={() => useApp.getState().setPlanAll(suggestPlan(term.id, prefs, plan))}><Sparkles className="h-4 w-4" />{tr("按节气补齐")}</Button>
        <Button className="flex-[1.3] px-3" disabled={!planned.length} onClick={addPlanToCart}><ShoppingBasket className="h-4 w-4" />{trf("加入购物车 · {0} 种", nIng)}</Button>
      </div>}>
      <NavBar title={tr("这周吃什么")} subtitle={trf("{0} · 未来 7 天", term.name)}
        right={<button onClick={() => setShare(true)} aria-label={tr("与家人共享")} className="press grid h-11 w-11 place-items-center rounded-full"><Share2 className="h-5 w-5 text-ink" aria-hidden /></button>} />
      <div className="px-gutter">
        <p className="text-footnote text-ink-3">{trf("从{0}当季菜里挑 3–5 顿晚饭。已避开家庭档案里的过敏和忌口{1}。", term.name, prefs.allergyMode === 'unset' ? tr("（过敏未设置）") : '')}</p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[[planned.length, tr("已排")], [trf("{0} 分钟", minutes), tr("合计用时")], [trf("{0} 人", prefs.serves), tr("每顿份量")]].map(([v, l]) => (
            <div key={l as string} className="rounded-inner bg-card py-2.5"><div className="tnum text-headline text-ink">{v}</div><div className="text-micro text-ink-3">{l}</div></div>
          ))}
        </div>
        <ol className="mt-4 space-y-2.5">
          {days.map((d) => {
            const r = RECIPE[plan[d.date]]
            return (
              <li key={d.date} className="flex items-center gap-3 rounded-panel bg-card p-3">
                <span className="w-12 shrink-0 text-center"><span className="block text-footnote font-semibold text-ink">{d.label}</span><span className="tnum block text-caption text-ink-3">{d.short}</span></span>
                {r ? (<>
                  <button onClick={() => push('R02', { id: r.id })} className="press-soft flex min-w-0 flex-1 items-center gap-3 text-left">
                    <img src={r.art.photo} alt="" className="food-grade h-14 w-14 shrink-0 rounded-thumb object-cover" />
                    <span className="min-w-0"><span className="block truncate text-callout font-semibold text-ink">{r.name}</span><span className="flex items-center gap-1 text-caption text-ink-3"><Clock className="h-3.5 w-3.5" aria-hidden />{trf("{0} 分钟", totalTime(r))}</span></span>
                  </button>
                  {d === days[0] && <button onClick={() => push('R03', { id: r.id, serves: prefs.serves })} aria-label={trf("开始做{0}", r.name)} className="press grid h-11 w-11 shrink-0 place-items-center rounded-full bg-action text-on-action"><Play className="h-4 w-4 fill-current" aria-hidden /></button>}
                  <button onClick={() => setPickFor(d.date)} className="press-soft h-11 shrink-0 px-2 text-footnote font-semibold text-ink-2">{tr("换")}</button>
                  <button onClick={() => setDay(d.date, null)} aria-label={trf("移除{0}", r.name)} className="press grid h-11 w-11 shrink-0 place-items-center text-ink-3"><Trash2 className="h-4 w-4" aria-hidden /></button>
                </>) : (
                  <button onClick={() => setPickFor(d.date)} className="press-soft flex h-14 flex-1 items-center gap-2 rounded-thumb border border-dashed border-line px-3 text-footnote text-ink-3"><Plus className="h-4 w-4" aria-hidden />{tr("安排一道菜")}</button>
                )}
              </li>
            )
          })}
        </ol>
        <p className="mt-3 text-caption text-ink-3">{tr("加入购物车时只加主料，油盐糖等常备调料默认家里有。每天计划中的菜会出现在「开始做」。")}</p>
      </div>

      <Sheet open={!!pickFor} onOpenChange={(o) => !o && setPickFor(null)}>
        {pickFor && <SheetContent title={tr("选一道当季菜")} description={trf("{0}时令 · 已避开过敏与忌口", term.name)}>
          <div className="rounded-card bg-card px-3 shadow-card">
            {pool.slice(0, 16).map((r) => (
              <button key={r.id} onClick={() => { setDay(pickFor, r.id); setPickFor(null) }} className={cn('press-soft flex min-h-[64px] w-full items-center gap-3 border-b border-line text-left last:border-0', plan[pickFor] === r.id && 'font-semibold')}>
                <img src={r.art.photo} alt="" className="food-grade h-12 w-12 shrink-0 rounded-thumb object-cover" />
                <span className="min-w-0 flex-1"><span className="block truncate text-callout text-ink">{r.name}</span><span className="block truncate text-caption text-ink-3">{trf("{0} 分钟", totalTime(r))}{r.reason ? ' · ' + r.reason : ''}</span></span>
              </button>
            ))}
          </div>
        </SheetContent>}
      </Sheet>

      {/* v2 · T8 (demo): sharing needs accounts and sync, which this prototype does not have */}
      <Sheet open={share} onOpenChange={setShare}>
        {share && <SheetContent title={tr("与家人共享（示例）")} description={tr("演示功能：这个原型没有服务器，不会真的同步")}>
          <div className="rounded-card bg-card p-4 shadow-card">
            <p className="text-callout text-ink">{tr("正式版里，家人用同一个共享码加入后，可以一起看这周的计划和购物清单，谁买到就勾掉，另一边同步更新。")}</p>
            <div className="mt-3 flex items-center justify-between rounded-thumb bg-fill px-3 py-2.5"><span className="text-footnote text-ink-3">{tr("共享码（示例）")}</span><span className="tnum font-display text-title-3 tracking-[0.2em] text-ink">SX·4821</span></div>
            <p className="mt-2 flex items-center gap-1.5 text-caption text-ink-3"><Users className="h-3.5 w-3.5" aria-hidden />{trf("计划 {0} 顿 · 清单 {1} 种 · {2}", planned.length, nIng, joinT([tr("仅本机")]))}</p>
          </div>
        </SheetContent>}
      </Sheet>
    </Page>
  )
}
