import { tr, trf, unitLabel, joinT } from '@/lib/i18n'
import * as React from 'react'
import { AlertTriangle, ShoppingBasket, Clock, Users, ChefHat, CheckCircle2, Truck, ShieldCheck, Info } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Checkbox } from '@/components/ui/checkbox'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Segmented } from '@/components/ui/segmented'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/dialog'
import { Art, IngImg } from '@/art'
import { useApp } from '@/store/app'
import { RECIPE, totalTime } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import { scaleQty } from '@/lib/cart'
import { daysAgo, PANTRY_DAYS } from '@/components/v2'
import { cn } from '@/lib/utils'

const Group = ({ title, n, total, note, children }: { title: string; n: number; total: number; note?: React.ReactNode; children: React.ReactNode }) => (
  <section className="rounded-panel bg-card px-4 pb-2 pt-3 shadow-card">
    <div className="flex items-center justify-between"><h2 className="text-headline text-ink">{title}</h2><span className={cn('tnum text-footnote font-bold', n === total ? 'text-ok' : 'text-ink-3')}>{n === total && <CheckCircle2 className="mr-1 inline h-4 w-4" />}{n}/{total}</span></div>
    {note}
    {children}
  </section>
)

/**
 * R03 跟做准备 (v2). Changes from v1 (blueprint F02, F12, F15, E5, E6/T3, F07):
 * - 开始第 1 步 always works; unticked items are a reminder, never a lock.
 * - A tick means one thing only: "I have it at hand".
 * - Allergies come from the household profile: asked once if unset, never re-confirmed every cook; a conflict asks before starting.
 * - Pre-ticked items say why (common staple, or confirmed recently); confirmations are remembered for 30 days.
 * - Equipment is information, not a checklist.
 */
export default function R03({ id, serves: s0, missing = [] }: { id: string; serves?: number; missing?: string[] }) {
  const r = RECIPE[id]
  const prefs = useApp((s) => s.prefs)
  const pantry = useApp((s) => s.pantry)
  const cart = useApp((s) => s.cart)
  const push = useApp((s) => s.push)
  const startSession = useApp((s) => s.startSession)
  const openSheet = useApp((s) => s.openSheet)
  const savePrefs = useApp((s) => s.savePrefs)
  const confirmPantry = useApp((s) => s.confirmPantry)
  const serves = s0 ?? prefs.serves
  const recent = (ingId: string) => pantry[ingId] && Date.now() - pantry[ingId] < PANTRY_DAYS * 864e5
  // Why an item starts ticked: a seasoning (常备调料) or confirmed/bought in the last 30 days
  const why = (ingId: string, season?: boolean) => (missing.includes(ingId) ? null : recent(ingId) ? 'recent' : season ? 'staple' : null)
  const [have, setHave] = React.useState<string[]>(r.ings.filter((x) => why(x.id, x.season)).map((x) => x.id))
  const [guide, setGuide] = React.useState<'detail' | 'focus'>('detail')
  const [busy, setBusy] = React.useState(false)
  const [conflictAsk, setConflictAsk] = React.useState(false)
  const conflicts = prefs.allergyMode === 'list' ? r.allergens.filter((a) => prefs.allergies.includes(a)) : []
  const left = r.ings.filter((x) => !have.includes(x.id))
  const ordered = (ingId: string) => cart.find((l) => l.ing === ingId && l.ordered)

  const go = () => {
    if (busy) return
    setBusy(true)
    confirmPantry(have)
    const sid = startSession(id, serves, guide)
    useApp.getState().pop()
    push('R04', { sessionId: sid })
  }
  const start = () => (conflicts.length ? setConflictAsk(true) : go())

  return (
    <Page tabBar={false} bottom={
      <div className="glass rounded-[30px] p-1.5">
        <Button className="w-full" disabled={busy} onClick={start}>{busy ? tr("正在建立…") : tr("开始第 1 步")}</Button>
      </div>}>
      <NavBar title={tr("跟做准备")} subtitle={r.name} />
      <div className="space-y-3 px-gutter">
        <div className="flex items-center gap-3 rounded-panel bg-night p-4 text-white shadow-float">
          <span className="grid h-14 w-14 place-items-center rounded-inner bg-white/10"><Art name="cooking" size={36} /></span>
          <div className="flex-1"><div className="text-title-3">{r.name}</div>
            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-caption text-white/70"><span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{trf("{0} 人份", serves)}</span><span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{trf("约 {0} 分钟", totalTime(r))}</span><span className="flex items-center gap-1"><ChefHat className="h-3.5 w-3.5" />{trf("需要：{0}", joinT(r.tools.map((t) => tr(t))))}</span></div></div>
        </div>
        <p className="text-footnote text-ink-3">{left.length ? trf("还有 {0} 样没确认，也可以先开始、边做边准备。", left.length) : tr("食材都在手边了，可以开始。")}</p>

        <Group title={tr("食材在手边")} n={have.length} total={r.ings.length}
          note={<p className="pb-1 text-caption text-ink-3">{tr("勾上表示已在手边。常备调料和 30 天内确认过的已默认勾选。")}</p>}>
          {r.ings.map((x) => {
            const q = scaleQty(x.q, r.serves, serves, x.u), on = have.includes(x.id), ing = INGREDIENTS[x.id]
            const w = why(x.id, x.season), o = ordered(x.id)
            return (
              <div key={x.id} className="flex min-h-[72px] items-center gap-2 border-b border-line py-2 last:border-0">
                <span className="relative grid h-[56px] w-[56px] shrink-0 place-items-center overflow-hidden rounded-[10px] bg-violet-mist"><IngImg ing={ing} size={46} fill decorative /></span>
                <span className="ml-2 min-w-0 flex-1">
                  <span className="block text-callout text-ink">{ing.name}</span>
                  {/* v2 · F15/T3: say why something is pre-ticked; v2 · F07: ordered but not yet here */}
                  {o ? <span className="flex items-center gap-1 text-caption text-ink-3"><Truck className="h-3.5 w-3.5" aria-hidden />{tr("已下单 · 配送中")}</span>
                    : w === 'recent' && on ? <span className="block text-caption text-ink-3">{trf("{0} 确认在手边", daysAgo(pantry[x.id]) === 0 ? tr("今天") : trf("{0} 天前", daysAgo(pantry[x.id])))}</span>
                    : w === 'staple' && on ? <span className="block text-caption text-ink-3">{tr("常备调料，默认已勾")}</span>
                    : !on ? <span className="block text-caption text-ink-3">{tr("还没确认")}</span> : null}
                </span>
                {missing.includes(x.id) && !on && !o && <button onClick={() => openSheet({ name: 'c02', params: { mode: 'recipe', recipeId: id, serves, preselect: [x.id] } })} className="press-soft flex h-11 items-center gap-1 px-2 text-caption font-bold text-primary"><ShoppingBasket className="h-3.5 w-3.5" />{tr("去买")}</button>}
                <span className="tnum text-footnote font-bold text-ink-2">{q === null ? unitLabel(x.u) : `${q} ${unitLabel(x.u)}`}</span>
                <Checkbox tone="ok" checked={on} onCheckedChange={(v) => setHave((h) => (v ? [...h, x.id] : h.filter((k) => k !== x.id)))} aria-label={trf("{0}已在手边", ing.name)} className="-mr-2" />
              </div>
            )
          })}
        </Group>

        {/* v2 · F12/E5: allergies from the household profile — asked once, not every cook */}
        <section className={cn('rounded-panel p-4 shadow-card', conflicts.length ? 'bg-bad text-white' : 'bg-card')}>
          <h2 className={cn('flex items-center gap-2 text-headline', conflicts.length ? 'text-white' : 'text-ink')}><ShieldCheck className="h-5 w-5" aria-hidden />{tr("过敏")}</h2>
          {conflicts.length ? (
            <div className="mt-2">
              <p className="flex items-start gap-2 text-subhead"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />{trf("此菜含{0}，家庭档案里有人对{1}过敏。", joinT(conflicts), joinT(conflicts))}</p>
              <div className="mt-3 flex gap-2"><Button size="sm" variant="sun" onClick={() => push('R01', { title: tr("换一道") })}>{tr("换一道菜")}</Button>
                <Button variant="outline" size="sm" className="border-white/40 bg-white/10 text-white" onClick={() => push('M18')}>{tr("查看家庭档案")}</Button></div>
            </div>
          ) : prefs.allergyMode === 'unset' ? (
            <div className="mt-1">
              <p className="text-callout text-ink">{r.allergens.length ? trf("这道菜含{0}。家里有人过敏吗？只问这一次。", joinT(r.allergens)) : tr("家里有人对食物过敏吗？只问这一次，之后会自动提醒。")}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => savePrefs({ allergyMode: 'none' })} className="press h-11 flex-1 rounded-full border border-line bg-card text-footnote font-semibold text-ink">{tr("没有人过敏")}</button>
                <button onClick={() => push('M18')} className="press h-11 flex-1 rounded-full border border-line bg-card text-footnote font-semibold text-ink">{tr("有，去设置")}</button>
              </div>
            </div>
          ) : (
            <p className="mt-1 flex items-start gap-2 text-subhead text-ink-2"><Info className="mt-0.5 h-4 w-4 shrink-0 text-ok" aria-hidden />
              <span>{r.allergens.length ? trf("含{0} · 与家庭档案无冲突", joinT(r.allergens)) : tr("不含常见过敏原")}<button onClick={() => push('M18')} className="press-soft ml-1 font-semibold text-ink underline-offset-2 hover:underline">{tr("家庭档案")}</button></span></p>
          )}
        </section>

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
      <ConfirmDialog open={conflictAsk} onOpenChange={setConflictAsk} destructive title={trf("含{0}，仍要开始？", joinT(conflicts))}
        description={tr("家庭档案里有人对它过敏。只有确定今天一起吃的人都不过敏时才继续。")} cancelText={tr("先不做")} confirmText={tr("确定不过敏，开始")}
        onConfirm={() => { setConflictAsk(false); go() }} />
    </Page>
  )
}
