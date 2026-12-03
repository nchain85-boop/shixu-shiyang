import { tr, trf, joinT, isEn, mdLong, tSoft } from '@/lib/i18n'
import * as React from 'react'
import { Search, SlidersHorizontal, X, RotateCcw, ChevronRight , RotateCw } from 'lucide-react'
import { Page, LargeTitle, NavBar, RecipeRow, RecipeCard, Chip, Empty, SectionHeader } from '@/components/shell'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Art, Dish } from '@/art'
import { Icon3D, type Icon3DName } from '@/art/icons3d'
import { useApp, type Prefs } from '@/store/app'
import { RECIPES, RECIPE, CATS, CUISINES, thumb, CAT_LABEL, CUISINE_LABEL, totalTime, DIFF, type Cat, type Cuisine, type Recipe } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import { TERMS } from '@/data/terms'
import type { TermId } from '@/lib/solar'
import { cn, has } from '@/lib/utils'

export interface Filters { q?: string; cat?: Cat | 'quick'; cats?: Cat[]; cuisine?: Cuisine; maxTime?: number; diffs: number[]; tools: string[]; term?: TermId; ing?: string; fitMe: boolean }
const EMPTY: Filters = { diffs: [], tools: [], fitMe: true }
const TOOLS = ['炒锅', '汤锅', '蒸锅', '砂锅', '平底锅', '电饭锅']

export function applyFilters(f: Filters, prefs: Prefs, ignoreFit = false): Recipe[] {
  let list = RECIPES.filter((r) => {
    if (prefs.allergyMode === 'list' && r.allergens.some((a) => prefs.allergies.includes(a))) return false // hard rule
    if (f.q && !(has(r.name, f.q) || has(r.desc, f.q) || r.ings.some((x) => has(INGREDIENTS[x.id].name, f.q!) || has(INGREDIENTS[x.id].alias, f.q!)))) return false
    if (f.cat === 'quick' && totalTime(r) > 20) return false
    if (f.cat && f.cat !== 'quick' && r.cat !== f.cat) return false
    if (f.cats && !f.cats.includes(r.cat)) return false
    if (f.cuisine && r.cuisine !== f.cuisine) return false
    if (f.maxTime && totalTime(r) > f.maxTime) return false
    if (f.diffs.length && !f.diffs.includes(r.diff)) return false
    if (f.tools.length && !r.tools.some((t) => f.tools.includes(t))) return false
    if (f.term && !r.terms.includes(f.term)) return false
    if (f.ing && !r.ings.some((x) => x.id === f.ing)) return false
    return true
  })
  if (f.fitMe && !ignoreFit) list = [...list].sort((a, b) => score(b, prefs) - score(a, prefs))
  return list
}
const score = (r: Recipe, p: Prefs) => (p.cuisines.includes(r.cuisine) ? 2 : 0) + (r.tools.some((t) => p.tools.includes(t)) ? 1 : 0) + (r.terms.includes('xiaoxue') ? 1.5 : 0) + r.rating / 10

export const filterLabels = (f: Filters) => {
  const out: { k: keyof Filters | 'diff' | 'tool'; v?: any; label: string }[] = []
  if (f.maxTime) out.push({ k: 'maxTime', label: trf("≤{0} 分钟", f.maxTime) })
  if (f.cats) out.push({ k: 'cats', label: f.cats.map((c) => CAT_LABEL[c]).join('/') })
  if (f.term) out.push({ k: 'term', label: TERMS[f.term].name })
  if (f.ing) out.push({ k: 'ing', label: trf("含{0}", INGREDIENTS[f.ing].name) })
  if (f.cuisine) out.push({ k: 'cuisine', label: CUISINE_LABEL[f.cuisine] })
  f.diffs.forEach((d) => out.push({ k: 'diff', v: d, label: DIFF[d] }))
  f.tools.forEach((t) => out.push({ k: 'tool', v: t, label: t }))
  return out
}

/** R01 食谱列表 — compare quickly; categories & regional cuisines for browsing. */
export default function R01({ title, ...init }: Partial<Filters> & { title?: string }) {
  const push = useApp((s) => s.push)
  const prefs = useApp((s) => s.prefs)
  const records = useApp((s) => s.records)
  const [f, setF] = React.useState<Filters>({ ...EMPTY, ...init })
  const [sheet, setSheet] = React.useState(false)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const list = React.useMemo(() => applyFilters(f, prefs), [f, prefs])
  const labels = filterLabels(f)
  const browsing = !title && !f.q && !f.cat && !f.cuisine && labels.length === 0
  const update = (p: Partial<Filters>) => { setF((x) => ({ ...x, ...p })); scrollRef.current?.scrollTo({ top: 0 }) }
  const remove = (l: ReturnType<typeof filterLabels>[number]) =>
    update(l.k === 'diff' ? { diffs: f.diffs.filter((d) => d !== l.v) } : l.k === 'tool' ? { tools: f.tools.filter((t) => t !== l.v) } : { [l.k]: undefined } as any)
  const lastCooked = records.find((r) => list.some((x) => x.id === r.recipeId))

  return (
    <Page innerRef={scrollRef}>
      {title ? <NavBar title={init.cuisine && CUISINE_LABEL[init.cuisine] ? CUISINE_LABEL[init.cuisine] : tSoft(title)} subtitle={trf("找到 {0} 道", list.length)} right={<FilterBtn n={labels.length} onClick={() => setSheet(true)} />} />
        : <LargeTitle title={tr("食谱")} sub={trf("{0} 道 · 按{1}与你的偏好排序", RECIPES.length, TERMS.xiaoxue.name)} right={<FilterBtn n={labels.length} onClick={() => setSheet(true)} />} />}
      <div className="px-gutter">
        <button onClick={() => push('J02', { from: 'recipes', q: f.q })} className="press flex h-12 w-full items-center gap-2.5 rounded-input bg-card px-4 text-left shadow-card">
          <Search className="h-5 w-5 text-ink-3" /><span className={cn('flex-1 truncate text-callout', f.q ? 'font-bold text-ink' : 'text-ink-3')}>{f.q || tr("搜菜名或食材")}</span>
          {f.q && <span role="button" aria-label={tr("清除关键词")} onClick={(e) => { e.stopPropagation(); update({ q: undefined }) }} className="grid h-8 w-8 place-items-center"><X className="h-4 w-4 text-ink-3" /></span>}
        </button>
      </div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-gutter pb-1 pt-3" role="tablist" aria-label={tr("分类")}>
        {([{ id: undefined, label: tr("全部"), icon: 'plate' }, { id: 'quick', label: tr("快手"), icon: 'pan' }, ...CATS] as { id?: string; label: string; icon: Icon3DName }[]).map((c) => {
          const on = f.cat === c.id
          return (
            <button key={c.label} role="tab" aria-selected={on} onClick={() => update({ cat: c.id as any })}
              className={cn('press flex h-11 shrink-0 items-center gap-1.5 rounded-full pl-1 pr-3.5 text-subhead transition-colors', on ? 'bg-action font-semibold text-on-action shadow-cta' : 'bg-card font-medium text-ink-2 shadow-card')}>
              <span className={cn('grid h-9 w-9 place-items-center rounded-full', on ? 'bg-white/70' : 'bg-fill')}><Icon3D name={c.icon} size={28} /></span>{c.label}
            </button>
          )
        })}
      </div>

      {browsing ? (
        <>
          <section className="pt-5">
            <SectionHeader title={tr("按菜系")} sub={tr("八大菜系与西餐 · 点开看该菜系全部")} />
            <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-gutter pb-1">
              {CUISINES.map((c) => {
                const n = RECIPES.filter((r) => r.cuisine === c.id).length
                return (
                  <button key={c.id} onClick={() => push('R01', { cuisine: c.id, title: c.label })} className={cn('press relative flex h-[112px] shrink-0', isEn() ? 'w-[132px]' : 'w-[104px]', ' flex-col justify-end overflow-hidden rounded-card bg-night p-2.5 text-left shadow-card')}>
                    <img src={thumb(c.pic, 'c')} alt="" loading="lazy" draggable={false} className="food-grade absolute inset-0 h-full w-full object-cover" />
                    <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                    {prefs.cuisines.includes(c.id) && <span className="absolute left-2 top-2 rounded-full bg-sun px-1.5 py-px text-[10px] font-bold text-onlight">{tr("常吃")}</span>}
                    <span className="relative text-headline text-white">{c.label}</span>
                    <span className="relative text-micro text-white/80">{trf("{0} · {1} 道", c.sub, n)}</span>
                  </button>
                )
              })}
            </div>
          </section>
          {lastCooked && (
            <div className="px-gutter pt-4">
              {/* 最近做过: a card in the page's style — dish photo, label, name, one detail line, pale-yellow action */}
              <div className="flex items-center gap-3 rounded-panel bg-card p-3 shadow-card">
                <button onClick={() => push('R02', { id: lastCooked.recipeId })} className="press-soft flex min-w-0 flex-1 items-center gap-3 text-left">
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-card bg-fill">
                    {RECIPE[lastCooked.recipeId]?.art.photo && <img src={RECIPE[lastCooked.recipeId].art.photo} alt="" className="food-grade h-full w-full object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-caption font-semibold text-ink-3">{tr("最近做过")}</span>
                    <span className="block truncate text-headline text-ink">{lastCooked.name}</span>
                    <span className="tnum block truncate text-caption text-ink-2">{lastCooked.minutes ? trf("{0} · {1} 分钟", mdLong(+lastCooked.date.slice(5, 7), +lastCooked.date.slice(8)), lastCooked.minutes) : mdLong(+lastCooked.date.slice(5, 7), +lastCooked.date.slice(8))}</span>
                  </span>
                </button>
                <button onClick={() => push('R03', { id: lastCooked.recipeId, serves: lastCooked.serves })} className="press flex h-11 shrink-0 items-center gap-1 rounded-full bg-action-soft px-3.5 text-footnote font-semibold text-on-action">
                  <RotateCw className="h-3.5 w-3.5" aria-hidden />{tr("再做一次")}
                </button>
              </div>
            </div>
          )}
          {CATS.map((c) => {
            const rs = applyFilters({ ...EMPTY, cat: c.id }, prefs)
            return (
              <section key={c.id} className="pt-6">
                <SectionHeader title={c.label} sub={trf("{0} 道", rs.length)} action={tr("看全部")} onAction={() => update({ cat: c.id })} />
                <div className="no-scrollbar flex snap-x gap-2.5 overflow-x-auto px-gutter pb-2 scroll-px-gutter">{rs.slice(0, 6).map((r) => <RecipeCard key={r.id} id={r.id} width={160} />)}</div>
              </section>
            )
          })}
        </>
      ) : (
        <div className="px-gutter pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {labels.map((l) => <Chip key={l.label} active onRemove={() => remove(l)}>{l.label}</Chip>)}
            <span className="ml-auto text-footnote font-bold text-ink-2" aria-live="polite">{trf("找到 {0} 道", list.length)}</span>
          </div>
          {list.length ? (
            <div className="mt-3 divide-y divide-line rounded-card bg-card px-3 shadow-card">
              {list.map((r) => {
                const rec = records.find((x) => x.recipeId === r.id)
                return <RecipeRow key={r.id} id={r.id} highlight={rec ? <span className="font-bold text-primary">{trf("做过 · {0} 月 {1} 日 · 再做一次", +rec.date.slice(5, 7), +rec.date.slice(8))}</span> : r.reason ? <span className="font-bold text-ok">{r.reason}</span> : <span className="text-ink-3">{CUISINE_LABEL[r.cuisine]} · {CAT_LABEL[r.cat]}</span>} />
              })}
            </div>
          ) : (
            <Empty art="cooking" title={tr("当前没有符合条件的菜")} text={prefs.allergyMode === 'list' && prefs.allergies.length ? trf("已持续排除含 {0} 的菜", joinT(prefs.allergies)) : tr("试试放宽耗时或去掉一个条件")}>
              <button onClick={() => update({ ...EMPTY, q: f.q })} className="press flex h-10 items-center gap-1 rounded-full bg-violet-soft px-4 text-footnote font-bold text-violet-ink"><RotateCcw className="h-4 w-4" />{tr("清除一般条件")}</button>
              {f.q && <button onClick={() => push('J02', { from: 'recipes', q: f.q })} className="press h-10 rounded-full border border-line bg-card px-4 text-footnote font-bold text-ink-2">{tr("修改关键词")}</button>}
            </Empty>
          )}
        </div>
      )}
      <FilterSheet open={sheet} onOpenChange={setSheet} value={f} onApply={(v) => { update(v); setSheet(false) }} />
    </Page>
  )
}

function FilterBtn({ n, onClick }: { n: number; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-label={trf("筛选，已应用 {0} 个条件", n)} className="press relative grid h-11 w-11 place-items-center rounded-[16px] bg-card shadow-card">
      <SlidersHorizontal className="h-5 w-5 text-ink" />
      {n > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-action px-1 text-micro font-bold text-on-action ring-2 ring-bg">{n}</span>}
    </button>
  )
}

/** R01a 食谱筛选 — edits a draft; only 「查看 N 道」 writes the list. */
const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (<div className="pt-4"><div className="pb-2 text-footnote font-bold text-ink-2">{title}</div><div className="flex flex-wrap gap-2">{children}</div></div>)

function FilterSheet({ open, onOpenChange, value, onApply }: { open: boolean; onOpenChange: (o: boolean) => void; value: Filters; onApply: (f: Filters) => void }) {
  const prefs = useApp((s) => s.prefs)
  const [d, setD] = React.useState(value)
  React.useEffect(() => { if (open) setD(value) }, [open, value])
  const n = applyFilters(d, prefs, true).length
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {open && (
        <SheetContent title={tr("筛选食谱")} height="large"
          footer={<div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={() => setD({ ...EMPTY, q: d.q })}>{tr("重置")}</Button><Button className="flex-[2]" onClick={() => onApply(d)}>{trf("查看 {0} 道", n)}</Button></div>}>
          <Group title={tr("耗时")}>
            {[undefined, 15, 20, 30, 60].map((t) => <Chip key={t ?? 0} active={d.maxTime === t} onClick={() => setD({ ...d, maxTime: t })}>{t ? trf("{0} 分钟内", t) : tr("不限")}</Chip>)}
          </Group>
          <Group title={tr("难度（可多选）")}>{[1, 2, 3].map((x) => <Chip key={x} active={d.diffs.includes(x)} onClick={() => setD({ ...d, diffs: toggle(d.diffs, x) })}>{DIFF[x]}</Chip>)}</Group>
          <Group title={tr("厨具（可多选）")}>{TOOLS.map((t) => <Chip key={t} active={d.tools.includes(t)} onClick={() => setD({ ...d, tools: toggle(d.tools, t) })}>{tr(t)}</Chip>)}</Group>
          <Group title={tr("菜系")}>{CUISINES.map((c) => <Chip key={c.id} active={d.cuisine === c.id} onClick={() => setD({ ...d, cuisine: d.cuisine === c.id ? undefined : c.id })}>{c.label}</Chip>)}</Group>
          <div className="pt-4">
            <label className="text-footnote font-bold text-ink-2" htmlFor="term-sel">{tr("节气")}</label>
            <select id="term-sel" value={d.term ?? ''} onChange={(e) => setD({ ...d, term: (e.target.value || undefined) as TermId })} className="mt-2 h-12 w-full rounded-input border border-line bg-card px-3 text-callout">
              <option value="">{tr("不限节气")}</option>{Object.values(TERMS).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div className="mt-5 flex items-center justify-between rounded-card bg-card p-4 shadow-card">
            <div><div className="text-callout font-bold text-ink">{tr("仅看适合我")}</div><div className="text-caption text-ink-3">{tr("按清淡口味、常用厨具和喜爱菜系排序；过敏限制始终生效")}</div></div>
            <Switch checked={d.fitMe} onCheckedChange={(v) => setD({ ...d, fitMe: v })} aria-label={tr("仅看适合我")} />
          </div>
          <p className="pt-3 text-center text-footnote text-ink-3" aria-live="polite">{trf("按当前条件可找到 {0} 道", n)}</p>
        </SheetContent>
      )}
    </Sheet>
  )
}
