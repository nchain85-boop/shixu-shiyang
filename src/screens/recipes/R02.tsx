import { tr, trf, unitLabel, joinT } from '@/lib/i18n'
import * as React from 'react'
import { AlertTriangle, Info, ChevronRight, Clock, Flame, Wallet, Star, Play, ShoppingBasket, ClipboardCheck, ArrowRightLeft, Lightbulb, Share2 } from 'lucide-react'
import { Page, NavBar, FavButton, GlassIconButton, Stepper, RecipeCard, SectionHeader } from '@/components/shell'
import { Checkbox } from '@/components/ui/checkbox'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Dish, Art, IngImg } from '@/art'
import { useApp } from '@/store/app'
import { RECIPE, RECIPES, CUISINE_LABEL, CAT_LABEL, DIFF, totalTime, TECHNIQUES } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import { scaleQty, linePrice, cartUnitFor, fmtQty } from '@/lib/cart'
import { MacroDonut } from '@/components/charts'
import { cn, yuan } from '@/lib/utils'

const SUBS: Record<string, { to: string; note: string }> = {
  'chicken-breast': { to: tr("鸡腿肉"), note: tr("等量替换，口感更嫩，热量略高") },
  'pork': { to: tr("猪梅花肉"), note: tr("等量替换，肥瘦更均匀") },
  'sugar': { to: tr("冰糖"), note: tr("用量 ×1.2，甜味更柔和") },
}

/** R02 食谱详情 — understand → act. */
export default function R02({ id }: { id: string }) {
  const r = RECIPE[id]
  const push = useApp((s) => s.push)
  const prefs = useApp((s) => s.prefs)
  const fav = useApp((s) => s.favRecipes.includes(id))
  const toggleFav = useApp((s) => s.toggleFavRecipe)
  const viewRecipe = useApp((s) => s.viewRecipe)
  const session = useApp((s) => s.sessions.find((x) => x.recipeId === id))
  const record = useApp((s) => s.records.find((x) => x.recipeId === id))
  const cartHasSource = useApp((s) => s.cart.some((l) => l.sources.some((x) => x.recipeId === id)))
  const openSheet = useApp((s) => s.openSheet)
  const [serves, setServes] = React.useState(prefs.serves)
  const [missing, setMissing] = React.useState<string[]>([])
  const [sub, setSub] = React.useState<string | null>(null)
  React.useEffect(() => { viewRecipe(id) }, [id, viewRecipe])

  const conflicts = prefs.allergyMode === 'list' ? r.allergens.filter((a) => prefs.allergies.includes(a)) : []
  const main = r.ings.filter((x) => !x.season), season = r.ings.filter((x) => x.season)
  const budget = r.ings.reduce((s, x) => { const q = scaleQty(x.q, r.serves, serves, x.u); const c = cartUnitFor(x.id, q, x.u); return s + (x.season ? 0 : linePrice(x.id, c.qty, c.unit)) }, 0)
  const phases = Array.from(new Set(r.steps.map((s, i) => s.phase ?? ['准备', '烹饪', '收尾'][Math.min(2, Math.floor((i / r.steps.length) * 3))])))
  const stepsOf = (ph: string) => r.steps.map((s, i) => ({ s, i })).filter(({ s, i }) => (s.phase ?? ['准备', '烹饪', '收尾'][Math.min(2, Math.floor((i / r.steps.length) * 3))]) === ph)
  const related = RECIPES.filter((x) => x.id !== id && (x.cat === r.cat || x.cuisine === r.cuisine)).slice(0, 5)

  const IngRow = ({ x }: { x: (typeof r.ings)[number] }) => {
    const ing = INGREDIENTS[x.id]
    const q = scaleQty(x.q, r.serves, serves, x.u)
    const on = missing.includes(x.id)
    return (
      <div className="flex min-h-[88px] items-center gap-2 border-b border-line py-2 last:border-0">
        <button onClick={() => push('J07', { id: x.id })} className="press-soft flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className="relative grid h-[72px] w-[72px] shrink-0 place-items-center overflow-hidden rounded-[10px] bg-violet-mist"><IngImg ing={ing} size={58} fill decorative /></span>
          <span className="min-w-0"><span className={cn('line-clamp-2 text-callout font-medium leading-5', on ? 'text-primary' : 'text-ink')}>{ing.name}</span>
            {(x.note || ing.allergen) && <span className="block truncate text-caption text-ink-3">{x.note}{x.note && ing.allergen && ' · '}{ing.allergen && trf("含{0}", tr(ing.allergen))}</span>}</span>
        </button>
        {SUBS[x.id] && <button onClick={() => setSub(x.id)} className="press-soft flex h-11 items-center gap-1 px-2 text-caption font-bold text-primary"><ArrowRightLeft className="h-3.5 w-3.5" />{tr("替代")}</button>}
        <span className="tnum w-[72px] shrink-0 text-right text-callout font-bold text-ink">{q === null ? <span className="text-ink-3">{unitLabel(x.u)}</span> : `${q} ${unitLabel(x.u)}`}</span>
        {/* v2 · F03: not a checkbox — a "缺" toggle, so a tick only ever means "I have it" (prep page, cart) */}
        <button onClick={() => setMissing((m) => (on ? m.filter((k) => k !== x.id) : [...m, x.id]))} aria-pressed={on} aria-label={trf("{0}家里没有，标为要买", ing.name)}
          className={cn('press -mr-1 flex h-11 shrink-0 items-center gap-1 rounded-full border px-3 text-footnote font-semibold', on ? 'border-primary bg-primary text-white' : 'border-line text-ink-2')}>
          <ShoppingBasket className="h-3.5 w-3.5" aria-hidden />{tr("缺")}
        </button>
      </div>
    )
  }

  // The hero sits under a light status bar; hand the previous screen's status state back when leaving.
  React.useEffect(() => { const st = useApp.getState(); const prev = st.heroScrolled; st.setHeroScrolled(false); return () => useApp.getState().setHeroScrolled(prev) }, [])
  // Shared-photo target for the card → hero transition, only right after opening (names must be unique on screen)
  const [morphing, setMorphing] = React.useState(true)
  React.useEffect(() => { const t = window.setTimeout(() => setMorphing(false), 700); return () => window.clearTimeout(t) }, [])
  const share = () => {
    const text = trf("{0} · 时序食养", r.name)
    if (navigator.share) navigator.share({ title: r.name, text }).catch(() => {})
    else navigator.clipboard?.writeText(text).then(() => useApp.getState().showToast({ msg: tr("已复制菜名，可粘贴分享") }), () => {})
  }

  const footer = session
    ? <Button className="w-full" onClick={() => push('R05', { sessionId: session.id })}><Play className="h-4 w-4 fill-white" />{trf("继续跟做 · 第 {0}/{1} 步", session.step + 1, r.steps.length)}</Button>
    : missing.length
      ? <div className="flex gap-2"><Button variant="sun" className="flex-1 px-3" onClick={() => openSheet({ name: 'c02', params: { mode: 'recipe', recipeId: id, serves, preselect: missing } })}><ShoppingBasket className="h-4 w-4" />{trf("加入购物车 · {0} 项", missing.length)}</Button>
          <Button className="flex-1 px-3" onClick={() => push('R03', { id, serves, missing })}><Play className="h-4 w-4 fill-white" />{tr("开始跟做")}</Button></div>
      : <Button className="w-full" onClick={() => push('R03', { id, serves })}><Play className="h-4 w-4 fill-white" />{tr("开始跟做")}</Button>

  return (
    <Page tabBar={false} bottom={<div className="glass rounded-[30px] p-1.5">{footer}</div>} onScroll={(y) => useApp.getState().setHeroScrolled(y > 250)}>
      <NavBar overlay title={r.name} subtitle={trf("{0} 分钟 · {1} 人", totalTime(r), serves)}
        right={<><GlassIconButton label={trf("分享{0}", r.name)} onClick={share}><Share2 className="h-[18px] w-[18px] text-ink" strokeWidth={2.4} /></GlassIconButton><FavButton glass on={fav} label={r.name} onToggle={() => toggleFav(id)} /></>} />
      {/* full-bleed hero: runs under the status bar and the floating nav buttons */}
      <div className="relative -mt-[calc(var(--safe-top)+52px)]">
        <Dish art={r.art} bg="night" steam={false} className="h-[calc(var(--safe-top)+300px)] w-full" style={morphing ? { viewTransitionName: 'dish-hero' } : undefined} data-morph={morphing || undefined} />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/40 to-transparent" />
        <div className="absolute bottom-10 left-gutter flex gap-1.5"><Badge variant="sun">{CUISINE_LABEL[r.cuisine]}</Badge><Badge variant="glass">{CAT_LABEL[r.cat]}</Badge></div>
      </div>
      <div className="relative -mt-6 rounded-t-[28px] bg-bg px-gutter pt-1">
        <h1 className="pt-4 font-serif text-title-1 font-bold leading-9 text-ink">{r.name}</h1>
        <p className="mt-1 text-subhead text-ink-2">{r.desc}</p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {[[Clock, `${r.prep}+${r.cook}`, tr('准备+烹饪 分')], [Flame, DIFF[r.diff], tr('难度')], [Wallet, yuan(Math.round(budget)), tr('食材预算')], [Art, tr(r.tools[0]), tr('厨具')]].map(([I, v, l], k) => (
            <div key={k} className="rounded-inner bg-card px-1 py-2.5 text-center shadow-card">
              {I === Art ? <Art name="cooking" size={18} className="mx-auto" /> : React.createElement(I as any, { className: 'mx-auto h-[18px] w-[18px] text-primary' })}
              <div className="tnum mt-1 text-subhead font-bold text-ink">{v as string}</div><div className="text-micro leading-tight text-ink-3">{l as string}</div>
            </div>
          ))}
        </div>
        {record && (
          <button onClick={() => { useApp.getState().switchTab('me'); useApp.getState().push('M05', { id: record.id }) }} className="press-soft mt-3 flex h-11 items-center gap-1.5 text-footnote text-ink-2">
            <Art name="check-mark-button" size={18} />{trf("最近做过 {0} 月 {1} 日{2}", +record.date.slice(5, 7), +record.date.slice(8), record.minutes && trf(" · {0} 分钟", record.minutes))}<ChevronRight className="h-4 w-4 text-ink-3" />
          </button>
        )}

        {/* v2 · T6: personal timing from this person's measured cooks */}
        <PersonalTiming recipeId={id} />

        {/* safety */}
        {conflicts.length ? (
          <div role="alert" className="mt-2 flex items-start gap-2.5 rounded-card bg-bad p-3.5 text-white">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="flex-1"><div className="text-callout font-bold">{trf("你的档案含{0}过敏项", joinT(conflicts))}</div><div className="text-footnote opacity-90">{trf("此菜含{0}，准备页将无法直接开始", joinT(conflicts))}</div></div>
            <button onClick={() => { useApp.getState().switchTab('me'); useApp.getState().push('M02') }} className="press h-9 shrink-0 rounded-full bg-white/20 px-3 text-footnote font-bold">{tr("检查偏好")}</button>
          </div>
        ) : r.allergens.length ? (
          <div className="mt-2 flex items-center gap-2 rounded-input bg-card px-3.5 py-2.5 text-footnote text-ink-2 shadow-card"><Info className="h-4 w-4 text-primary" />{trf("含{0} · 与你的档案（无已知过敏）无冲突", joinT(r.allergens))}</div>
        ) : null}

        {/* ingredients */}
        <section className="mt-5 rounded-panel bg-card p-4 shadow-card">
          <div className="flex items-center justify-between">
            <div><h2 className="text-title-3 text-ink">{tr("食材")}</h2><p className="text-caption text-ink-3">{tr("家里没有的点「缺」，一键加入购物车")}</p></div>
            <Stepper value={serves} onChange={setServes} min={1} max={8} format={(v) => trf("{0} 人", v)} label={tr("份量")} size="sm" />
          </div>
          {cartHasSource && serves !== prefs.serves && (
            <button onClick={() => openSheet({ name: 'c02', params: { mode: 'recipe', recipeId: id, serves, preselect: main.map((x) => x.id) } })}
              className="press mt-3 flex w-full items-center gap-2 rounded-thumb bg-sun-soft px-3 py-2 text-left text-footnote text-[#6B4C00]">
              <ShoppingBasket className="h-4 w-4" />{trf("购物车里有本菜食材，份量改为 {0} 人后采购量需重新确认", serves)}<ChevronRight className="ml-auto h-4 w-4" />
            </button>
          )}
          <div className="mt-2 text-caption font-bold text-ink-3">{tr("主料")}</div>
          {main.map((x) => <React.Fragment key={x.id}>{IngRow({ x: x })}</React.Fragment>)}
          <div className="mt-3 text-caption font-bold text-ink-3">{tr("调味")}</div>
          {season.map((x) => <React.Fragment key={x.id}>{IngRow({ x: x })}</React.Fragment>)}
        </section>

        {/* steps preview */}
        <section className="mt-4 rounded-panel bg-card px-4 pt-3 shadow-card">
          <div className="flex items-baseline justify-between"><h2 className="text-title-3 text-ink">{tr("做法")}</h2><span className="text-caption text-ink-3">{trf("{0} 步 · {1} 个阶段", r.steps.length, phases.length)}</span></div>
          <Accordion type="multiple" defaultValue={[phases[0]]}>
            {phases.map((ph, k) => (
              <AccordionItem key={ph} value={ph}>
                <AccordionTrigger><span className="flex items-center gap-2"><span className="grid h-6 w-6 place-items-center rounded-full bg-night text-micro text-sun">{k + 1}</span>{ph}<span className="text-caption font-normal text-ink-3">{trf("{0} 分钟", stepsOf(ph).reduce((s, x) => s + x.s.min, 0))}</span></span></AccordionTrigger>
                <AccordionContent>
                  <ol className="space-y-3">
                    {stepsOf(ph).map(({ s, i }) => (
                      <li key={i} className="flex gap-3">
                        <span className="tnum mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-violet-soft text-caption font-bold text-violet-ink">{i + 1}</span>
                        <div className="flex-1"><div className="text-callout font-bold text-ink">{s.t}<span className="ml-2 text-caption font-normal text-ink-3">{trf("{0} 分钟", s.min)}</span></div>
                          <p className="text-subhead text-ink-2">{s.d}</p>
                          {s.tech && <button onClick={() => push('R07', { id: s.tech, recipeId: id })} className="press-soft mt-1 flex items-center gap-1 text-footnote font-bold text-primary"><Lightbulb className="h-3.5 w-3.5" />{trf("技巧：{0}", TECHNIQUES[s.tech].name)}</button>}
                        </div>
                      </li>
                    ))}
                  </ol>
                </AccordionContent>
              </AccordionItem>
            ))}
            <AccordionItem value="nutr">
              <AccordionTrigger>{tr("每份营养估算")}</AccordionTrigger>
              <AccordionContent>
                <div className="flex items-center gap-4">
                  <MacroDonut p={r.nutr.p} f={r.nutr.f} c={r.nutr.c} kcal={r.nutr.kcal} size={112} />
                  <ul className="flex-1 space-y-1.5 text-footnote">
                    {[['蛋白质', r.nutr.p, 'rgb(var(--c-primary))'], ['脂肪', r.nutr.f, '#FFC72C'], ['碳水', r.nutr.c, 'rgb(var(--c-primary) / .4)']].map(([k, v, c]) => (
                      <li key={k as string} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: c as string }} /><span className="flex-1 text-ink-2">{k}</span><span className="tnum font-bold text-ink">{v} g</span></li>
                    ))}
                  </ul>
                </div>
                <p className="mt-2 text-caption text-ink-3">{trf("按配方 {0} 人份估算，依据《中国食物成分表》参考值；调味料未计入。", r.serves)}</p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>
      </div>
      <section className="pt-6">
        <SectionHeader title={tr("相关推荐")} />
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-gutter pb-2">{related.map((x) => <RecipeCard key={x.id} id={x.id} width={160} />)}</div>
      </section>

      <Sheet open={!!sub} onOpenChange={(o) => !o && setSub(null)}>
        {sub && (
          <SheetContent title={trf("{0}的替代", INGREDIENTS[sub].name)} description={tr("经核验的替代方案")} footer={<Button className="w-full" onClick={() => setSub(null)}>{tr("知道了，按原配方")}</Button>}>
            <div className="rounded-card bg-card p-4 shadow-card">
              <div className="flex items-center gap-2 text-headline text-ink">{INGREDIENTS[sub].name}<ArrowRightLeft className="h-4 w-4 text-ink-3" />{SUBS[sub].to}</div>
              <p className="mt-1 text-subhead text-ink-2">{SUBS[sub].note}</p>
              <p className="mt-3 rounded-thumb bg-ok-soft px-3 py-2 text-footnote text-ok">{tr("过敏核对：替代后不新增过敏原")}</p>
              <p className="mt-2 text-caption text-ink-3">{tr("应用替代后将在准备页重新核对缺料与用量")}</p>
            </div>
          </SheetContent>
        )}
      </Sheet>
    </Page>
  )
}

/** v2 · T6: how long this cook actually takes, from their measured records (never shown without data). */
function PersonalTiming({ recipeId }: { recipeId: string }) {
  const records = useApp((s) => s.records)
  const r = RECIPE[recipeId]
  const mine = records.filter((x) => x.measured && x.minutes && x.estMinutes)
  if (!mine.length) return null
  const ratio = mine.reduce((a, x) => a + x.minutes! / x.estMinutes!, 0) / mine.length
  const same = mine.filter((x) => x.recipeId === recipeId)
  const est = r.steps.reduce((a, b) => a + b.min, 0)
  const pct = Math.round((ratio - 1) * 100)
  return (
    <p className="mt-2 flex items-start gap-2 rounded-input bg-card px-3.5 py-2.5 text-footnote text-ink-2">
      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-ink" aria-hidden />
      <span>{same.length ? trf("你上次做这道菜实际用了 {0} 分钟。", same[0].minutes) : ''}{trf("按你 {0} 次实测记录，你通常比预计{1}，这道菜对你约 {2} 分钟（预计 {3}）。", mine.length, Math.abs(pct) < 5 ? tr("差不多") : pct > 0 ? trf("慢 {0}%", pct) : trf("快 {0}%", -pct), Math.max(1, Math.round(est * ratio)), est)}</span>
    </p>
  )
}
