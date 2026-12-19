import { tr, trf } from '@/lib/i18n'
import { TermPlanPrompt } from '@/screens/cook/plan'
import * as React from 'react'
import { ChevronDown, Info, PenLine, BookOpen, ChevronRight } from 'lucide-react'
import { Page, NavBar, SectionHeader, IngredientTile, RecipeRow } from '@/components/shell'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Textarea, Input } from '@/components/ui/input'
import { Art, Dish } from '@/art'
import { useApp } from '@/store/app'
import { TERMS, CUSTOMS, SEASON_LABEL, SEASON_COLOR } from '@/data/terms'
import { RECIPES, RECIPE } from '@/data/recipes'
import { termsOfYear, fmtFull, fmtTime, lunar, TERM_ORDER, type TermId } from '@/lib/solar'
import { DEMO_NOW, TODAY, STORY } from '@/data/misc'
import { uid } from '@/lib/utils'

/** J05 节气详情 */
/** Title from the first words of the note: whole words for spaced languages, 8 characters for Chinese. */
function autoTitle(text: string) {
  const s = text.trim()
  if (!/\s/.test(s)) return s.slice(0, 8) + (s.length > 8 ? '…' : '')
  let out = ''
  for (const w of s.split(/\s+/)) { if ((out + ' ' + w).trim().length > 20) break; out = (out + ' ' + w).trim() }
  return (out || s.slice(0, 20)) + (out.length < s.length ? '…' : '')
}

export default function J05({ id, year = 2026 }: { id: TermId; year?: number }) {
  const T = TERMS[id]
  const push = useApp((s) => s.push)
  const city = useApp((s) => s.prefs.city)
  const observations = useApp((s) => s.observations)
  const [region, setRegion] = React.useState(CUSTOMS[city] ? city : tr("杭州"))
  const [regionOpen, setRegionOpen] = React.useState(false)
  const [obsOpen, setObsOpen] = React.useState(false)
  const idx = TERM_ORDER.indexOf(id)
  const all = termsOfYear(year)
  const start = all[idx].start
  const next = idx < 23 ? all[idx + 1].start : termsOfYear(year + 1)[0].start
  const isCurrent = start <= DEMO_NOW && DEMO_NOW < next
  const progress = isCurrent ? (DEMO_NOW.getTime() - start.getTime()) / (next.getTime() - start.getTime()) : start > DEMO_NOW ? 0 : 1
  const recipes = RECIPES.filter((r) => r.terms.includes(id)).sort((a, b) => +b.ings.some((x) => x.id === T.foods[0]) - +a.ings.some((x) => x.id === T.foods[0])).slice(0, 4)
  const customs = CUSTOMS[region] ?? null
  const mine = observations.filter((o) => o.term === id)
  const heroDish = recipes[0]?.art ?? { v: 'bowl' as const, items: [T.icon], liquid: '#F1DDB0' }

  return (
    <Page>
      <div className="relative -mb-[52px]">
        <div className="relative h-[300px] overflow-hidden rounded-b-[32px] bg-night">
          <Dish art={heroDish} bg="night" className="absolute inset-x-0 bottom-[-10px] top-[60px] opacity-95" />
          <div className="absolute inset-0 bg-gradient-to-t from-night-deep via-night-deep/40 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5">
            <span className="inline-flex h-6 items-center rounded-full px-2.5 text-micro font-bold text-white" style={{ background: SEASON_COLOR[T.season] }}>{trf("{0}季 · 第 {1} 个节气", SEASON_LABEL[T.season], idx + 1 > 2 ? idx - 1 : idx + 23)}</span>
            <h1 className="mt-2 font-serif text-[48px] font-bold leading-[52px] text-sun">{T.name}</h1>
            <p className="text-callout text-white/80">{T.pinyin} · {T.hint}</p>
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 top-0 z-40"><NavBar overlay light title={T.name} /></div>

      <div className="relative z-10 mx-gutter mt-[64px] rounded-panel bg-card p-4 shadow-card">
        <dl className="grid grid-cols-2 gap-3 text-footnote">
          <div><dt className="text-ink-3">{tr("公历")}</dt><dd className="mt-0.5 font-bold text-ink">{fmtFull(start)}</dd></div>
          <div><dt className="text-ink-3">{tr("农历")}</dt><dd className="mt-0.5 font-bold text-ink">{lunar(start) ?? tr("暂无农历资料")}</dd></div>
          <div><dt className="text-ink-3">{tr("交节时刻")}</dt><dd className="tnum mt-0.5 font-bold text-ink">{fmtTime(start)} <span className="font-normal text-ink-3">{tr("北京时间")}</span></dd></div>
          <div><dt className="text-ink-3">{tr("持续")}</dt><dd className="mt-0.5 font-bold text-ink">{trf("{0} 天", Math.round((next.getTime() - start.getTime()) / 864e5))}</dd></div>
        </dl>
        {isCurrent && (
          <div className="mt-3">
            <div className="flex justify-between text-caption text-ink-3"><span>{trf("进行中 · 第 {0} 天", Math.floor((DEMO_NOW.getTime() - start.getTime()) / 864e5) + 1)}</span><span>{Math.round(progress * 100)}%</span></div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-violet-soft"><div className="h-full rounded-full bg-action" style={{ width: `${progress * 100}%` }} /></div>
          </div>
        )}
        <p className="mt-3 flex items-start gap-1.5 text-caption text-ink-3"><Info className="mt-px h-3.5 w-3.5 shrink-0" />{tr("交节时刻由太阳视黄经计算（Meeus 算法，±15 分钟），农历取自系统中国历法。")}</p>
      </div>

      {isCurrent && (
        <section aria-labelledby="term-week" className="px-gutter pt-6">
          <h2 id="term-week" className="text-title-2 text-ink">{trf("这个{0}吃什么", T.name)}</h2>
          <p className="mb-3 mt-1 text-footnote text-ink-3">{tr("按时令挑 3 道，也可以一键排好这周的晚饭")}</p>
          <TermPlanPrompt termId={id} />
        </section>
      )}

      <section className="px-gutter pt-6">
        <h2 className="text-title-2 text-ink">{tr("节令")}</h2>
        <p className="mt-2 text-body text-ink-2">{T.intro}</p>
        <div className="mt-3 rounded-card bg-card px-4 shadow-card">
          <Accordion type="single" collapsible defaultValue="p0">
            {T.pentads.map(([n, t], i) => (
              <AccordionItem key={n} value={'p' + i}>
                <AccordionTrigger><span><span className="mr-2 text-caption font-bold text-primary">{tr(['初候', '二候', '三候'][i])}</span>{n}</span></AccordionTrigger>
                <AccordionContent>{t}<span className="mt-1 block text-caption text-ink-3">{tr("来源：《逸周书·时训解》")}</span></AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <section className="px-gutter pt-6">
        <div className="relative flex items-center justify-between pb-2">
          <h2 className="text-title-2 text-ink">{tr("地方食俗")}</h2>
          <button onClick={() => setRegionOpen((o) => !o)} aria-expanded={regionOpen} className="press flex h-10 items-center gap-1 rounded-full bg-card px-3.5 text-subhead font-bold text-primary shadow-card">{tr(region)}<ChevronDown className="h-4 w-4" /></button>
          {regionOpen && (
            <div className="absolute right-0 top-12 z-20 w-40 animate-fade-up rounded-card bg-card p-1 shadow-float" role="listbox">
              {Object.keys(CUSTOMS).concat('温哥华').map((c) => (
                <button key={c} role="option" aria-selected={c === region} onClick={() => { setRegion(c); setRegionOpen(false) }} className="press-soft flex h-11 w-full items-center rounded-[14px] px-3 text-left text-callout hover:bg-violet-mist">{c}{c === region && <span className="ml-auto text-primary">✓</span>}</button>
              ))}
            </div>
          )}
        </div>
        {region !== city && <p className="pb-2 text-caption text-ink-3">{trf("临时查看{0}的食俗，首页地区仍是{1}", tr(region), tr(city))}</p>}
        {id === 'xiaoxue' && customs ? (
          <div className="space-y-2.5">
            {customs.map((c) => (
              <article key={c.title} className="rounded-card bg-card p-4 shadow-card">
                <h3 className="text-headline text-ink">{c.title}</h3>
                <p className="mt-1 text-subhead text-ink-2">{c.text}</p>
                <p className="mt-2 rounded-thumb bg-violet-mist px-3 py-2 text-footnote text-violet-ink"><b>{tr("现代做法")}</b> · {c.modern}</p>
                <p className="mt-2 text-caption text-ink-3">{trf("来源：{0}", c.source)}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-card bg-card p-4 shadow-card">
            <p className="text-subhead text-ink-2">{trf("{0}的{1}食俗资料暂缺，以下为通用内容：", tr(region), T.name)}</p>
            <p className="mt-2 text-subhead text-ink">{T.advice}</p>
            <p className="mt-2 text-caption text-ink-3">{tr("来源范围：全国通用节令资料")}</p>
          </div>
        )}
      </section>

      <section className="pt-6">
        <SectionHeader title={tr("当季食材")} action={tr("全部")} onAction={() => push('J06', { term: id })} />
        <div className="grid grid-cols-3 gap-2.5 px-gutter">{T.foods.slice(0, 3).map((f) => <IngredientTile key={f} id={f} />)}</div>
      </section>
      <section className="pt-6">
        <SectionHeader title={tr("经典菜")} action={tr("全部")} onAction={() => push('R01', { term: id, title: trf("{0}推荐", T.name) })} />
        <div className="mx-gutter divide-y divide-line rounded-card bg-card px-3 shadow-card">{recipes.map((r) => <RecipeRow key={r.id} id={r.id} />)}</div>
      </section>

      <section className="px-gutter pt-6">
        <h2 className="pb-3 text-title-2 text-ink">{tr("故事与观察")}</h2>
        {id === 'xiaoxue' && (
          <button onClick={() => push('J08', {})} className="press flex w-full items-center gap-3 rounded-card bg-card p-2 pr-3 text-left shadow-card">
            <Dish art={{ ...RECIPE['daikon-chicken'].art, v: 'bowl' }} bg="night" className="h-[72px] w-[96px] shrink-0" rounded="rounded-thumb" steam={false} />
            <span className="min-w-0 flex-1"><span className="text-micro font-bold text-primary">{STORY.category}</span><span className="block font-serif text-headline text-ink">{STORY.title}</span><span className="text-caption text-ink-3">{trf("3 幕 · {0}", STORY.source)}</span></span>
            <BookOpen className="h-5 w-5 text-ink-3" />
          </button>
        )}
        {mine.map((o) => (
          <button key={o.id} onClick={() => push('M06', { open: o.id })} className="press mt-2.5 flex w-full items-start gap-3 rounded-card bg-card p-4 text-left shadow-card">
            <Art name="spiral-calendar" size={28} /><span className="min-w-0 flex-1"><span className="block text-callout font-bold text-ink">{o.title}</span><span className="text-caption text-ink-3">{trf("{0} · 我的观察", o.date.slice(5).replace('-', '/'))}</span><span className="mt-1 line-clamp-2 block text-footnote text-ink-2">{o.text}</span></span><ChevronRight className="mt-1 h-4 w-4 text-ink-3" />
          </button>
        ))}
        <Button variant="secondary" className="mt-3 w-full" onClick={() => (mine.some((o) => o.date === TODAY) ? push('M06', { open: mine.find((o) => o.date === TODAY)!.id }) : setObsOpen(true))}>
          <PenLine className="h-4 w-4" />{mine.some((o) => o.date === TODAY) ? tr("查看今天的观察") : tr("记一条观察")}
        </Button>
      </section>
      <ObservationSheet open={obsOpen} onOpenChange={setObsOpen} term={id} />
    </Page>
  )
}

export function ObservationSheet({ open, onOpenChange, term, existing }: { open: boolean; onOpenChange: (o: boolean) => void; term: TermId; existing?: { id: string; date: string; title: string; text: string } }) {
  const save = useApp((s) => s.saveObservation)
  const observations = useApp((s) => s.observations)
  const showToast = useApp((s) => s.showToast)
  const [date, setDate] = React.useState(existing?.date ?? TODAY)
  const [title, setTitle] = React.useState(existing?.title ?? '')
  const [text, setText] = React.useState(existing?.text ?? '')
  const [t, setT] = React.useState<TermId>(term)
  React.useEffect(() => { if (open) { setDate(existing?.date ?? TODAY); setTitle(existing?.title ?? ''); setText(existing?.text ?? ''); setT(term) } }, [open, existing, term])
  const dup = !existing && observations.find((o) => o.date === date && o.term === t)
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {open && (
        <SheetContent title={existing ? tr("编辑观察") : tr("记一条观察")} description={tr("记录这个节气里看到的天气、菜场和餐桌")}
          footer={<div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>{tr("取消")}</Button>
            <Button className="flex-[2]" disabled={!text.trim() || !date || !!dup} onClick={() => { save({ id: existing?.id ?? 'o' + uid(), date, term: t, title: title.trim() || autoTitle(text), text }); onOpenChange(false); showToast({ msg: tr("观察已保存，可在「我的 · 节气观察」查看") }) }}>{tr("保存观察")}</Button></div>}>
          <div className="space-y-3">
            <label className="block"><span className="text-footnote font-bold text-ink-2">{tr("日期")}</span><Input type="date" required aria-invalid={!date} className="mt-1" value={date} onChange={(e) => setDate(e.target.value)} />{!date && <span role="alert" className="mt-1 block text-caption font-bold text-bad">{tr("请选择日期")}</span>}</label>
            <label className="block"><span className="text-footnote font-bold text-ink-2">{tr("节气")}</span>
              <select value={t} onChange={(e) => setT(e.target.value as TermId)} className="mt-1 h-12 w-full rounded-input border border-line bg-card px-3 text-callout">{TERM_ORDER.map((x) => <option key={x} value={x}>{TERMS[x].name}</option>)}</select></label>
            {dup && <p role="alert" className="rounded-thumb bg-sun-soft px-3 py-2 text-footnote text-[#6B4C00]">{trf("这一天已有一条{0}观察「{1}」，请到「我的 · 节气观察」打开原记录继续编辑。", TERMS[t].name, dup.title)}</p>}
            <label className="block"><span className="text-footnote font-bold text-ink-2">{tr("标题")}</span><Input className="mt-1" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={tr("如：菜场的萝卜多了")} maxLength={20} /></label>
            <label className="block"><span className="text-footnote font-bold text-ink-2">{tr("观察")}</span><Textarea className="mt-1" value={text} onChange={(e) => setText(e.target.value)} placeholder={tr("今天的天气、气味、餐桌…")} maxLength={200} />
              <span className="mt-1 block text-right text-caption text-ink-3">{text.length}/200</span></label>
          </div>
        </SheetContent>
      )}
    </Sheet>
  )
}
