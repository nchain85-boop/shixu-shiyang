import { tr, trf, unitLabel, joinT } from '@/lib/i18n'
import * as React from 'react'
import { AlertTriangle, ShoppingBasket, Clock, Users, ChefHat, CheckCircle2 } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Checkbox } from '@/components/ui/checkbox'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Segmented } from '@/components/ui/segmented'
import { Button } from '@/components/ui/button'
import { Art, IngImg } from '@/art'
import { useApp } from '@/store/app'
import { RECIPE, totalTime } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import { scaleQty } from '@/lib/cart'
import { cn } from '@/lib/utils'

const Group = ({ title, n, total, children }: { title: string; n: number; total: number; children: React.ReactNode }) => (
  <section className="rounded-panel bg-card px-4 pb-2 pt-3 shadow-card">
    <div className="flex items-center justify-between"><h2 className="text-headline text-ink">{title}</h2><span className={cn('tnum text-footnote font-bold', n === total ? 'text-ok' : 'text-ink-3')}>{n === total && <CheckCircle2 className="mr-1 inline h-4 w-4" />}{n}/{total}</span></div>
    {children}
  </section>
)

/** R03 跟做准备 — physical check, allergy check, equipment, guidance mode. */
export default function R03({ id, serves: s0, missing = [] }: { id: string; serves?: number; missing?: string[] }) {
  const r = RECIPE[id]
  const prefs = useApp((s) => s.prefs)
  const push = useApp((s) => s.push)
  const startSession = useApp((s) => s.startSession)
  const openSheet = useApp((s) => s.openSheet)
  const serves = s0 ?? prefs.serves
  const [have, setHave] = React.useState<string[]>(r.ings.filter((x) => !missing.includes(x.id) && x.season).map((x) => x.id))
  const [tools, setTools] = React.useState<string[]>([])
  const [allergyOk, setAllergyOk] = React.useState(false)
  const [guide, setGuide] = React.useState<'detail' | 'focus'>('detail')
  const [blocker, setBlocker] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const conflicts = prefs.allergyMode === 'list' ? r.allergens.filter((a) => prefs.allergies.includes(a)) : []
  const scroller = React.useRef<HTMLDivElement>(null)
  const done = have.length === r.ings.length && tools.length === r.tools.length && (allergyOk || !r.allergens.length) && !conflicts.length

  const start = () => {
    const firstMissing = r.ings.find((x) => !have.includes(x.id))
    const block = conflicts.length ? 'allergy' : firstMissing ? 'ing-' + firstMissing.id : r.allergens.length && !allergyOk ? 'allergy' : r.tools.find((t) => !tools.includes(t)) ? 'tools' : null
    if (block) {
      setBlocker(block)
      const el = scroller.current?.querySelector(`[data-check="${block}"]`) as HTMLElement | null
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      return
    }
    if (busy) return
    setBusy(true)
    const sid = startSession(id, serves, guide)
    useApp.getState().pop()
    push('R04', { sessionId: sid })
  }
  return (
    <Page tabBar={false} innerRef={scroller} bottom={
      <div className="glass rounded-[30px] p-1.5">
        {blocker && <p role="alert" className="px-3 pb-1.5 pt-1 text-center text-footnote font-bold text-bad">{blocker === 'allergy' ? (conflicts.length ? trf("含{0}，与你的过敏档案冲突，不能开始", joinT(conflicts)) : tr("请先确认过敏信息")) : blocker === 'tools' ? tr("还有厨具未确认") : trf("还没确认「{0}」在手边", INGREDIENTS[blocker.slice(4)].name)}</p>}
        <Button className="w-full" disabled={busy} onClick={start}>{busy ? tr("正在建立…") : done ? tr("开始第 1 步") : trf("开始第 1 步 · 还差 {0} 项", r.ings.length - have.length + r.tools.length - tools.length + (r.allergens.length && !allergyOk ? 1 : 0))}</Button>
      </div>}>
      <NavBar title={tr("跟做准备")} subtitle={r.name} />
      <div className="space-y-3 px-gutter">
        <div className="flex items-center gap-3 rounded-panel bg-night p-4 text-white shadow-float">
          <span className="grid h-14 w-14 place-items-center rounded-inner bg-white/10"><Art name="cooking" size={36} /></span>
          <div className="flex-1"><div className="text-title-3">{r.name}</div>
            <div className="mt-1 flex gap-3 text-caption text-white/70"><span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{trf("{0} 人份", serves)}</span><span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{trf("约 {0} 分钟", totalTime(r))}</span><span className="flex items-center gap-1"><ChefHat className="h-3.5 w-3.5" />{joinT(r.tools)}</span></div></div>
        </div>
        <p className="text-footnote text-ink-3">{tr("购物车里的「已备齐」只代表采购完成，开做前请对照手边实物逐项确认。")}</p>

        <Group title={tr("食材实物")} n={have.length} total={r.ings.length}>
          {r.ings.map((x) => {
            const q = scaleQty(x.q, r.serves, serves, x.u), on = have.includes(x.id), ing = INGREDIENTS[x.id]
            return (
              <div key={x.id} data-check={'ing-' + x.id} className={cn('flex min-h-[80px] items-center gap-2 border-b border-line py-2 last:border-0', blocker === 'ing-' + x.id && 'rounded-thumb bg-bad-soft')}>
                <span className="relative grid h-[64px] w-[64px] shrink-0 place-items-center overflow-hidden rounded-[10px] bg-violet-mist"><IngImg ing={ing} size={52} fill decorative /></span><span className="ml-3 flex-1 text-callout text-ink">{ing.name}</span>
                {missing.includes(x.id) && !on && <button onClick={() => openSheet({ name: 'c02', params: { mode: 'recipe', recipeId: id, serves, preselect: [x.id] } })} className="press-soft flex h-9 items-center gap-1 px-2 text-caption font-bold text-primary"><ShoppingBasket className="h-3.5 w-3.5" />{tr("去采购")}</button>}
                <span className="tnum text-footnote font-bold text-ink-2">{q === null ? unitLabel(x.u) : `${q} ${unitLabel(x.u)}`}</span>
                <Checkbox tone="ok" checked={on} onCheckedChange={(v) => { setHave((h) => (v ? [...h, x.id] : h.filter((k) => k !== x.id))); setBlocker(null) }} aria-label={trf("{0}已在手边", ing.name)} className="-mr-2" />
              </div>
            )
          })}
        </Group>

        <section data-check="allergy" className={cn('rounded-panel p-4 shadow-card', conflicts.length ? 'bg-bad text-white' : 'bg-card', blocker === 'allergy' && !conflicts.length && 'ring-2 ring-bad')}>
          <h2 className={cn('text-headline', conflicts.length ? 'text-white' : 'text-ink')}>{tr("过敏核对")}</h2>
          {conflicts.length ? (
            <div className="mt-2">
              <p className="flex items-start gap-2 text-subhead"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />{trf("此菜含{0}，你的档案标记了{1}过敏。为了安全，不能直接开始。", joinT(conflicts), joinT(conflicts))}</p>
              <div className="mt-3 flex gap-2"><Button variant="outline" size="sm" className="border-white/40 bg-white/10 text-white" onClick={() => { useApp.getState().switchTab('me'); useApp.getState().push('M02') }}>{tr("检查偏好")}</Button>
                <Button size="sm" variant="sun" onClick={() => push('R01', { title: tr("换一道") })}>{tr("换一道菜")}</Button></div>
            </div>
          ) : r.allergens.length ? (
            <label className="mt-1 flex min-h-[52px] items-center gap-1">
              <span className="flex-1 text-callout text-ink">{trf("含{0} · 已确认今天一起吃的人都没有相关过敏", joinT(r.allergens))}</span>
              <Checkbox tone="ok" checked={allergyOk} onCheckedChange={(v) => { setAllergyOk(!!v); setBlocker(null) }} className="-mr-2" />
            </label>
          ) : <p className="mt-1 flex items-center gap-2 text-subhead text-ok"><CheckCircle2 className="h-4 w-4" />{tr("配方不含常见过敏原 · 档案：无已知过敏")}</p>}
        </section>

        <div data-check="tools" className={cn(blocker === 'tools' && 'rounded-panel ring-2 ring-bad')}>
          <Group title={tr("必要设备")} n={tools.length} total={r.tools.length}>
            {r.tools.map((t) => (
              <label key={t} className="flex min-h-[52px] items-center gap-1 border-b border-line last:border-0">
                <span className="flex-1 text-callout text-ink">{trf("{0}已清洗、可用", tr(t))}</span><Checkbox tone="ok" checked={tools.includes(t)} onCheckedChange={(v) => { setTools((x) => (v ? [...x, t] : x.filter((k) => k !== t))); setBlocker(null) }} className="-mr-2" />
              </label>
            ))}
          </Group>
        </div>

        <section className="rounded-panel bg-card px-4 pt-3 shadow-card">
          <div className="flex items-center justify-between pb-1"><h2 className="text-headline text-ink">{tr("步骤总览")}</h2><Segmented size="sm" className="w-[132px]" value={guide} onChange={setGuide} options={[{ value: 'detail', label: tr("详细") }, { value: 'focus', label: tr("重点") }]} /></div>
          <Accordion type="single" collapsible>
            {r.steps.map((s, i) => (
              <AccordionItem key={i} value={'s' + i}>
                <AccordionTrigger><span className="flex items-center gap-2"><span className="tnum grid h-6 w-6 place-items-center rounded-full bg-violet-soft text-caption text-violet-ink">{i + 1}</span>{s.t}<span className="text-caption font-normal text-ink-3">{trf("{0} 分钟", s.min)}</span></span></AccordionTrigger>
                <AccordionContent>{s.d}{s.cue && <span className="mt-1 block text-ok">{trf("完成参照：{0}", s.cue)}</span>}{s.safety && <span className="mt-1 block text-bad">{trf("安全：{0}", s.safety)}</span>}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </div>
    </Page>
  )
}
