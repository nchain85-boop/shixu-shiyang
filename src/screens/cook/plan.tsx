import { tr, trf, joinT } from '@/lib/i18n'
import * as React from 'react'
import { CalendarRange, ChevronRight, Play, Sparkles } from 'lucide-react'
import { useApp, type Prefs } from '@/store/app'
import { RECIPES, RECIPE, totalTime, type Recipe } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import { scaleQty, cartUnitFor } from '@/lib/cart'
import { appNow, ymd } from '@/lib/clock'
import { useNowTerm } from '@/lib/term'
import { cn } from '@/lib/utils'

const WD = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
/** The next 7 days from today (rolling week), in China time. */
export function next7(): { date: string; label: string; short: string }[] {
  const t = appNow().getTime()
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(t + i * 864e5), date = ymd(d)
    const wd = new Date(date + 'T12:00:00+08:00').getUTCDay()
    return { date, label: i === 0 ? tr("今天") : i === 1 ? tr("明天") : tr(WD[wd]), short: `${+date.slice(5, 7)}/${+date.slice(8)}` }
  })
}

/** Allergy conflicts with the household profile. */
export const conflictsOf = (r: Recipe, prefs: Prefs) => (prefs.allergyMode === 'list' ? r.allergens.filter((a) => prefs.allergies.includes(a)) : [])
/** Disliked ingredients (by name) in a recipe. */
export const dislikesOf = (r: Recipe, prefs: Prefs) => r.ings.filter((x) => prefs.dislikes.includes(INGREDIENTS[x.id]?.name ?? '')).map((x) => INGREDIENTS[x.id].name)

/** Candidate dinners for this term: in season, no allergy conflict, no disliked ingredient; quick dishes on weekdays. */
export function candidates(termId: string, prefs: Prefs) {
  return RECIPES.filter((r) => r.terms.includes(termId as any) && r.cat !== 'dessert' && !conflictsOf(r, prefs).length && !dislikesOf(r, prefs).length)
    .sort((a, b) => b.rating * Math.log(b.cooks + 10) - a.rating * Math.log(a.cooks + 10))
}

/** Fill empty days with 4 different seasonal dinners (keeps days already chosen). */
export function suggestPlan(termId: string, prefs: Prefs, plan: Record<string, string>) {
  const days = next7()
  const out: Record<string, string> = { ...plan }
  const used = new Set(days.map((d) => out[d.date]).filter(Boolean))
  const pool = candidates(termId, prefs).filter((r) => !used.has(r.id))
  // Dinners on alternate days: today, +2, +4, +6, at most 4 in total
  const slots = [0, 2, 4, 6].map((i) => days[i].date).filter((d) => !out[d])
  let k = 0
  for (const d of slots) { if (days.filter((x) => out[x.date]).length >= 4) break; const r = pool[k++]; if (r) out[d] = r.id }
  return out
}

/** Main ingredients of every planned dish for the next 7 days; seasonings are skipped as pantry staples. */
export function planIngredients(plan: Record<string, string>, serves: number, pantry: Record<string, number>) {
  const items: { ing: string; unit: string; qty: number; recipeId: string; serves: number }[] = []
  const skipped = new Set<string>()
  for (const d of next7()) {
    const r = RECIPE[plan[d.date]]; if (!r) continue
    for (const x of r.ings) {
      // Seasonings are treated as pantry staples, as on the prep page (which pre-ticks them and says so)
      if (x.season) { skipped.add(x.id); continue }
      const q = scaleQty(x.q, r.serves, serves, x.u), c = cartUnitFor(x.id, q, x.u)
      items.push({ ing: x.id, unit: c.unit, qty: c.qty, recipeId: r.id, serves })
    }
  }
  return { items, skipped: [...skipped] }
}

export function addPlanToCart() {
  const st = useApp.getState()
  const { items, skipped } = planIngredients(st.plan, st.prefs.serves, st.pantry)
  if (!items.length) { st.showToast({ msg: tr("计划里还没有菜") }); return }
  const before = st.cart
  st.upsertSources(items)
  st.showToast({ msg: skipped.length ? trf("已加入购物车 · 跳过家里常备的{0}", joinT(skipped.map((i) => INGREDIENTS[i].name).slice(0, 3))) : trf("已加入购物车 · {0} 项", new Set(items.map((x) => x.ing)).size), undo: () => useApp.getState().setCart(before) })
}

/** Home card (v2 · T1): what's planned for the coming days, or an invitation to plan. */
export function WeekPlanCard() {
  const plan = useApp((s) => s.plan)
  const push = useApp((s) => s.push)
  const prefs = useApp((s) => s.prefs)
  const { term } = useNowTerm()
  const days = next7()
  const planned = days.filter((d) => RECIPE[plan[d.date]])
  const today = RECIPE[plan[days[0].date]]
  return (
    <section aria-labelledby="week-plan" className="px-gutter pt-6">
      <div className="overflow-hidden rounded-panel bg-card">
        <button onClick={() => push('K04')} className="press-soft flex w-full items-center gap-3 px-4 pt-4 text-left">
          <CalendarRange className="h-5 w-5 shrink-0 text-ink" aria-hidden />
          <span className="min-w-0 flex-1"><h2 id="week-plan" className="font-serif text-title-3 text-ink">{tr("这周吃什么")}</h2>
            <span className="block text-caption text-ink-3">{planned.length ? trf("未来 7 天已排 {0} 顿", planned.length) : trf("按{0}时令，帮你排好 3–5 顿晚饭", term.name)}</span></span>
          <ChevronRight className="h-5 w-5 shrink-0 text-ink-3" aria-hidden />
        </button>
        {planned.length ? (
          <ol className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-4 pt-3">
            {days.map((d) => { const r = RECIPE[plan[d.date]]; return (
              <li key={d.date} className="shrink-0">
                <button onClick={() => (r ? push('R02', { id: r.id }) : push('K04'))} className={cn('press flex w-[86px] flex-col items-start gap-1 rounded-inner p-2 text-left', r ? 'bg-fill/70' : 'border border-dashed border-line')}>
                  <span className="text-micro font-semibold text-ink-3">{d.label} · {d.short}</span>
                  {r ? <><img src={r.art.photo} alt="" className="food-grade h-12 w-full rounded-[8px] object-cover" /><span className="line-clamp-2 text-caption font-semibold leading-4 text-ink">{r.name}</span></>
                    : <span className="grid h-12 w-full place-items-center text-caption text-ink-3">{tr("未安排")}</span>}
                </button>
              </li>
            ) })}
          </ol>
        ) : (
          <div className="px-4 pb-4 pt-3">
            <button onClick={() => { useApp.getState().setPlanAll(suggestPlan(term.id, prefs, plan)); push('K04') }} className="press flex h-11 items-center gap-1.5 rounded-full bg-action px-4 text-footnote font-semibold text-on-action"><Sparkles className="h-4 w-4" aria-hidden />{tr("按节气帮我排")}</button>
          </div>
        )}
        {today && (
          <button onClick={() => push('R03', { id: today.id, serves: prefs.serves })} className="press-soft flex h-12 w-full items-center gap-2 border-t border-line px-4 text-left text-footnote">
            <Play className="h-4 w-4 text-ink" aria-hidden /><span className="flex-1 text-ink">{trf("今天：{0} · 约 {1} 分钟", today.name, totalTime(today))}</span><span className="font-semibold text-ink-2">{tr("开始跟做")}</span>
          </button>
        )}
      </div>
    </section>
  )
}

/** v2 · T4: the term-change moment. Three in-season dishes and a one-tap weekly plan for this term. */
export function TermPlanPrompt({ termId, onDark }: { termId: string; onDark?: boolean }) {
  const prefs = useApp((s) => s.prefs)
  const push = useApp((s) => s.push)
  const three = candidates(termId, prefs).slice(0, 3)
  if (!three.length) return null
  const plan = () => { const st = useApp.getState(); st.setPlanAll(suggestPlan(termId, st.prefs, st.plan)); push('K04') }
  return (
    <div>
      <ul className="grid grid-cols-3 gap-2">
        {three.map((r) => (
          <li key={r.id}><button onClick={() => push('R02', { id: r.id })} className="press-soft w-full text-left">
            <img src={r.art.photo} alt="" className="food-grade aspect-[4/3] w-full rounded-[10px] object-cover" />
            <span className={cn('mt-1 line-clamp-2 block text-caption font-semibold leading-4', onDark ? 'text-white' : 'text-ink')}>{r.name}</span>
          </button></li>
        ))}
      </ul>
      <button onClick={plan} className="press mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-action text-footnote font-semibold text-on-action"><CalendarRange className="h-4 w-4" aria-hidden />{tr("用这个节气排一周")}</button>
    </div>
  )
}
