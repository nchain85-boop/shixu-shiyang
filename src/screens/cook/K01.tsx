import { tr, trf, isEn, tSoft } from '@/lib/i18n'
import * as React from 'react'
import { Play, Clock, ChefHat, PackageCheck, History, BookOpenText, ChevronRight } from 'lucide-react'
import { Page, LargeTitle, SectionHeader, RecipeRow } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { CookingTask } from '@/components/cooking-task'
import { useApp } from '@/store/app'
import { useNowTerm } from '@/lib/term'
import { RECIPES, RECIPE, totalTime, DIFF } from '@/data/recipes'
import { TODAY_PICK_ORDER } from '@/data/meal-info'
import { cn } from '@/lib/utils'

/**
 * K01 开始做 — the cooking hub behind the centre tab. One place for everything that starts or resumes the
 * existing cooking flow: unfinished sessions (→ R05 resume), recipes whose ingredients are all ticked off in the
 * cart, and today's in-season picks (→ R03 prep → R04 cook → R06 finish).
 */
export default function K01() {
  const { term } = useNowTerm()
  const sessions = useApp((s) => s.sessions)
  const cart = useApp((s) => s.cart)
  const prefs = useApp((s) => s.prefs)
  const push = useApp((s) => s.push)
  const [limit, setLimit] = React.useState<'all' | '20' | '40'>('all')
  const start = (id: string) => push('R03', { id, serves: prefs.serves })

  const active = [...sessions].filter((x) => RECIPE[x.recipeId]).sort((a, b) => (b.pausedAt ?? b.startedAt) - (a.pausedAt ?? a.startedAt))
  // Recipes whose cart lines are all marked 已备齐: ready to cook now
  const ready = Array.from(new Set(cart.flatMap((l) => l.sources.map((s) => s.recipeId)).filter(Boolean) as string[]))
    .filter((rid) => { const ls = cart.filter((l) => l.sources.some((s) => s.recipeId === rid)); return RECIPE[rid] && ls.length && ls.every((l) => l.done) })
    .filter((rid) => !active.some((s) => s.recipeId === rid))
  const pick = RECIPE[TODAY_PICK_ORDER.find((id) => RECIPE[id]?.terms.includes(term.id) && !active.some((s) => s.recipeId === id)) ?? TODAY_PICK_ORDER[0]]
  const list = RECIPES.filter((r) => r.terms.includes(term.id) && r.id !== pick.id && !ready.includes(r.id))
    .filter((r) => limit === 'all' || totalTime(r) <= +limit)
    .sort((a, b) => totalTime(a) - totalTime(b)).slice(0, 5)

  const StartBtn = ({ id, label = tr("开始") }: { id: string; label?: string }) => (
    <button onClick={() => start(id)} aria-label={trf("开始做{0}", RECIPE[id].name)} className="press flex h-9 shrink-0 items-center gap-1 rounded-full bg-action px-3.5 text-footnote font-semibold text-on-action">
      <Play className="h-3.5 w-3.5 fill-current" aria-hidden />{label}
    </button>
  )

  return (
    <Page>
      <LargeTitle title={tr("开始做")} titleClassName="text-title-1" sub={trf("{0}时令 · 跟着步骤一步步做", term.name)} />

      {/* 进行中 — every unfinished session, newest first */}
      {active.length > 0 && (
        <section className="px-gutter pb-2 pt-2" aria-labelledby="k-active">
          <h2 id="k-active" className="pb-2.5 font-serif text-title-3 text-ink">{trf("进行中 · {0}", active.length)}</h2>
          <div className="space-y-2.5">{active.map((s) => <CookingTask key={s.id} sessionId={s.id} />)}</div>
        </section>
      )}

      {/* 今天做这道 — one clear suggestion with a direct start */}
      <section className="px-gutter pt-4" aria-labelledby="k-pick">
        <h2 id="k-pick" className="pb-2.5 font-serif text-title-3 text-ink">{tr("今天做这道")}</h2>
        <div className="overflow-hidden rounded-panel bg-card shadow-card">
          <button onClick={() => push('R02', { id: pick.id })} className="press-card relative block h-[180px] w-full text-left" aria-label={trf("查看{0}食谱", pick.name)}>
            {pick.art.photo && <img src={pick.art.photo} alt="" loading="lazy" className="food-grade absolute inset-0 h-full w-full object-cover" />}
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.66)_0%,rgba(0,0,0,0)_60%)]" />
            <span className="absolute inset-x-0 bottom-0 p-4 text-white">
              <span className={cn('block font-serif text-title-2', isEn() && 'line-clamp-2')}>{pick.name}</span>
              <span className="mt-1 flex gap-3 text-caption text-white/85">
                <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden />{trf("{0} 分钟", totalTime(pick))}</span>
                <span className="inline-flex items-center gap-1"><ChefHat className="h-3.5 w-3.5" aria-hidden />{tSoft(DIFF[pick.diff])}</span>
              </span>
            </span>
          </button>
          <div className="flex items-center gap-3 p-3 pl-4">
            <p className="min-w-0 flex-1 text-footnote text-ink-2 line-clamp-2">{pick.reason ?? pick.desc}</p>
            <button onClick={() => start(pick.id)} className="press flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-action px-4 text-subhead font-semibold text-on-action shadow-cta"><Play className="h-4 w-4 fill-current" aria-hidden />{tr("开始跟做")}</button>
          </div>
        </div>
      </section>

      {/* 食材已备齐 — from the cart */}
      {ready.length > 0 && (
        <section className="px-gutter pt-6" aria-labelledby="k-ready">
          <h2 id="k-ready" className="flex items-center gap-1.5 pb-1 font-serif text-title-3 text-ink"><PackageCheck className="h-5 w-5 text-ok" aria-hidden />{tr("食材已备齐，可以开做")}</h2>
          <div className="rounded-card bg-card px-3 shadow-card">
            {ready.map((id) => <div key={id} className="border-b border-line last:border-0"><RecipeRow id={id} trailing={<StartBtn id={id} />} /></div>)}
          </div>
        </section>
      )}

      {/* 按时间选 — in-season dishes, shortest first */}
      <section className="pt-6" aria-labelledby="k-more">
        <SectionHeader id="k-more" title={<span className="text-title-3">{trf("{0}时令，按时间选", term.name)}</span>} />
        <div className="px-gutter">
          <Segmented size="sm" value={limit} onChange={setLimit} options={[{ value: 'all', label: tr("不限") }, { value: '20', label: tr("20 分钟内") }, { value: '40', label: tr("40 分钟内") }]} />
          <div className="mt-2.5 rounded-card bg-card px-3 shadow-card">
            {list.length ? list.map((r) => <div key={r.id} className="border-b border-line last:border-0"><RecipeRow id={r.id} trailing={<StartBtn id={r.id} />} /></div>)
              : <p className="py-5 text-center text-footnote text-ink-3">{tr("这个时间内暂时没有当季菜，试试放宽时间")}</p>}
          </div>
        </div>
      </section>

      {/* Links out: the history lives in 我的, the full catalogue in 食谱 */}
      <section className="px-gutter pt-6">
        <div className="rounded-card bg-card px-3 shadow-card">
          <button onClick={() => { const st = useApp.getState(); st.switchTab('me'); st.popToRoot('me'); useApp.getState().push('M04') }} className="press-soft flex min-h-[56px] w-full items-center gap-3 border-b border-line text-left">
            <History className="h-5 w-5 text-ink" aria-hidden /><span className="flex-1 text-callout font-semibold text-ink">{tr("下厨历史")}</span><ChevronRight className="h-4 w-4 text-ink-3" aria-hidden />
          </button>
          <button onClick={() => useApp.getState().switchTab('recipes')} className="press-soft flex min-h-[56px] w-full items-center gap-3 text-left">
            <BookOpenText className="h-5 w-5 text-ink" aria-hidden /><span className="flex-1 text-callout font-semibold text-ink">{tr("在食谱里找更多")}</span><ChevronRight className="h-4 w-4 text-ink-3" aria-hidden />
          </button>
        </div>
      </section>
    </Page>
  )
}
