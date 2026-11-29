import * as React from 'react'
import { AlertTriangle, Info, ChevronRight, Clock, Flame, Wallet, Star, Play, ShoppingBasket, ClipboardCheck, ArrowRightLeft, Lightbulb } from 'lucide-react'
import { Page, NavBar, FavButton, Stepper, RecipeCard, SectionHeader } from '@/components/shell'
import { Checkbox } from '@/components/ui/checkbox'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Dish, Art } from '@/art'
import { useApp } from '@/store/app'
import { RECIPE, RECIPES, CUISINE_LABEL, CAT_LABEL, DIFF, totalTime, TECHNIQUES } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import { scaleQty, linePrice, cartUnitFor, fmtQty } from '@/lib/cart'
import { MacroDonut } from '@/components/charts'
import { cn, yuan } from '@/lib/utils'

const SUBS: Record<string, { to: string; note: string }> = {
  'chicken-breast': { to: '鸡腿肉', note: '等量替换，口感更嫩，热量略高' },
  'pork': { to: '猪梅花肉', note: '等量替换，肥瘦更均匀' },
  'sugar': { to: '冰糖', note: '用量 ×1.2，甜味更柔和' },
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
      <div className="flex min-h-[56px] items-center gap-1 border-b border-line last:border-0">
        <Checkbox checked={on} onCheckedChange={(v) => setMissing((m) => (v ? [...m, x.id] : m.filter((k) => k !== x.id)))} aria-label={`${ing.name}家里没有`} className="-ml-2" />
        <button onClick={() => push('J07', { id: x.id })} className="press-soft flex min-w-0 flex-1 items-center gap-2.5 text-left">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-thumb bg-violet-mist"><Art name={ing.art} size={24} /></span>
          <span className="min-w-0"><span className={cn('block truncate text-callout font-medium', on ? 'text-primary' : 'text-ink')}>{ing.name}</span>
            {(x.note || ing.allergen) && <span className="block truncate text-caption text-ink-3">{x.note}{x.note && ing.allergen && ' · '}{ing.allergen && `含${ing.allergen}`}</span>}</span>
        </button>
        {SUBS[x.id] && <button onClick={() => setSub(x.id)} className="press-soft flex h-11 items-center gap-1 px-2 text-caption font-bold text-primary"><ArrowRightLeft className="h-3.5 w-3.5" />替代</button>}
        <span className="tnum w-[72px] shrink-0 text-right text-callout font-bold text-ink">{q === null ? <span className="text-ink-3">{x.u}</span> : `${q} ${x.u}`}</span>
      </div>
    )
  }

  const footer = session
    ? <Button className="w-full" onClick={() => push('R05', { sessionId: session.id })}><Play className="h-4 w-4 fill-white" />继续跟做 · 第 {session.step + 1}/{r.steps.length} 步</Button>
    : missing.length
      ? <div className="flex gap-2"><Button variant="sun" className="flex-1 px-3" onClick={() => openSheet({ name: 'c02', params: { mode: 'recipe', recipeId: id, serves, preselect: missing } })}><ShoppingBasket className="h-4 w-4" />加入 {missing.length} 项缺料</Button>
          <Button className="flex-1 px-3" onClick={() => push('R03', { id, serves, missing })}><ClipboardCheck className="h-4 w-4" />先检查食材</Button></div>
      : <Button className="w-full" onClick={() => push('R03', { id, serves })}><Play className="h-4 w-4 fill-white" />开始跟做</Button>

  return (
    <Page tabBar={false} bottom={<div className="glass rounded-[30px] p-1.5">{footer}</div>}>
      <NavBar title={r.name} subtitle={`${totalTime(r)} 分钟 · ${serves} 人`} right={<FavButton on={fav} label={r.name} onToggle={() => toggleFav(id)} />} />
      <div className="px-gutter">
        <div className="relative overflow-hidden rounded-panel shadow-float">
          <Dish art={r.art} bg="night" className="h-[200px] w-full" />
          <div className="absolute left-3 top-3 flex gap-1.5"><Badge variant="sun">{CUISINE_LABEL[r.cuisine]}</Badge><Badge variant="glass">{CAT_LABEL[r.cat]}</Badge></div>
          <span className="glass-dark absolute bottom-3 right-3 flex items-center gap-1 rounded-full px-2.5 py-1 text-caption font-bold text-white"><Star className="h-3.5 w-3.5 fill-sun text-sun" />{r.rating} · {(r.cooks / 1000).toFixed(1)}k 人做过</span>
        </div>
        <h1 className="mt-4 font-display text-[26px] font-black leading-8 text-ink">{r.name}</h1>
        <p className="mt-1 text-subhead text-ink-2">{r.desc}</p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {[[Clock, `${r.prep}+${r.cook}`, '准备+烹饪 分'], [Flame, DIFF[r.diff], '难度'], [Wallet, yuan(Math.round(budget)), '食材预算'], [Art, r.tools[0], '厨具']].map(([I, v, l], k) => (
            <div key={k} className="rounded-inner bg-card px-1 py-2.5 text-center shadow-card">
              {I === Art ? <Art name="cooking" size={18} className="mx-auto" /> : React.createElement(I as any, { className: 'mx-auto h-[18px] w-[18px] text-primary' })}
              <div className="tnum mt-1 text-subhead font-bold text-ink">{v as string}</div><div className="text-micro text-ink-3">{l as string}</div>
            </div>
          ))}
        </div>
        {record && (
          <button onClick={() => { useApp.getState().switchTab('me'); useApp.getState().push('M05', { id: record.id }) }} className="press-soft mt-3 flex h-11 items-center gap-1.5 text-footnote text-ink-2">
            <Art name="check-mark-button" size={18} />最近做过 {+record.date.slice(5, 7)} 月 {+record.date.slice(8)} 日{record.minutes && ` · ${record.minutes} 分钟`}<ChevronRight className="h-4 w-4 text-ink-3" />
          </button>
        )}

        {/* safety */}
        {conflicts.length ? (
          <div role="alert" className="mt-2 flex items-start gap-2.5 rounded-card bg-bad p-3.5 text-white">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="flex-1"><div className="text-callout font-bold">你的档案含{conflicts.join('、')}过敏项</div><div className="text-footnote opacity-90">此菜含{conflicts.join('、')}，准备页将无法直接开始</div></div>
            <button onClick={() => { useApp.getState().switchTab('me'); useApp.getState().push('M02') }} className="press h-9 shrink-0 rounded-full bg-white/20 px-3 text-footnote font-bold">检查偏好</button>
          </div>
        ) : r.allergens.length ? (
          <div className="mt-2 flex items-center gap-2 rounded-input bg-card px-3.5 py-2.5 text-footnote text-ink-2 shadow-card"><Info className="h-4 w-4 text-primary" />含{r.allergens.join('、')} · 与你的档案（无已知过敏）无冲突</div>
        ) : null}

        {/* ingredients */}
        <section className="mt-5 rounded-panel bg-card p-4 shadow-card">
          <div className="flex items-center justify-between">
            <div><h2 className="text-title-3 text-ink">食材</h2><p className="text-caption text-ink-3">勾选家里没有的食材</p></div>
            <Stepper value={serves} onChange={setServes} min={1} max={8} format={(v) => `${v} 人`} label="份量" size="sm" />
          </div>
          {cartHasSource && serves !== prefs.serves && (
            <button onClick={() => openSheet({ name: 'c02', params: { mode: 'recipe', recipeId: id, serves, preselect: main.map((x) => x.id) } })}
              className="press mt-3 flex w-full items-center gap-2 rounded-thumb bg-sun-soft px-3 py-2 text-left text-footnote text-[#6B4C00]">
              <ShoppingBasket className="h-4 w-4" />购物车里有本菜食材，份量改为 {serves} 人后采购量需重新确认<ChevronRight className="ml-auto h-4 w-4" />
            </button>
          )}
          <div className="mt-2 text-caption font-bold text-ink-3">主料</div>
          {main.map((x) => <IngRow key={x.id} x={x} />)}
          <div className="mt-3 text-caption font-bold text-ink-3">调味</div>
          {season.map((x) => <IngRow key={x.id} x={x} />)}
        </section>

        {/* steps preview */}
        <section className="mt-4 rounded-panel bg-card px-4 pt-3 shadow-card">
          <div className="flex items-baseline justify-between"><h2 className="text-title-3 text-ink">做法</h2><span className="text-caption text-ink-3">{r.steps.length} 步 · {phases.length} 个阶段</span></div>
          <Accordion type="multiple" defaultValue={[phases[0]]}>
            {phases.map((ph, k) => (
              <AccordionItem key={ph} value={ph}>
                <AccordionTrigger><span className="flex items-center gap-2"><span className="grid h-6 w-6 place-items-center rounded-full bg-night text-micro text-sun">{k + 1}</span>{ph}<span className="text-caption font-normal text-ink-3">{stepsOf(ph).reduce((s, x) => s + x.s.min, 0)} 分钟</span></span></AccordionTrigger>
                <AccordionContent>
                  <ol className="space-y-3">
                    {stepsOf(ph).map(({ s, i }) => (
                      <li key={i} className="flex gap-3">
                        <span className="tnum mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-violet-soft text-caption font-bold text-primary">{i + 1}</span>
                        <div className="flex-1"><div className="text-callout font-bold text-ink">{s.t}<span className="ml-2 text-caption font-normal text-ink-3">{s.min} 分钟</span></div>
                          <p className="text-subhead text-ink-2">{s.d}</p>
                          {s.tech && <button onClick={() => push('R07', { id: s.tech, recipeId: id })} className="press-soft mt-1 flex items-center gap-1 text-footnote font-bold text-primary"><Lightbulb className="h-3.5 w-3.5" />技巧：{TECHNIQUES[s.tech].name}</button>}
                        </div>
                      </li>
                    ))}
                  </ol>
                </AccordionContent>
              </AccordionItem>
            ))}
            <AccordionItem value="nutr">
              <AccordionTrigger>每份营养估算</AccordionTrigger>
              <AccordionContent>
                <div className="flex items-center gap-4">
                  <MacroDonut p={r.nutr.p} f={r.nutr.f} c={r.nutr.c} kcal={r.nutr.kcal} size={112} />
                  <ul className="flex-1 space-y-1.5 text-footnote">
                    {[['蛋白质', r.nutr.p, '#5034B1'], ['脂肪', r.nutr.f, '#FFC72C'], ['碳水', r.nutr.c, '#B9A8F5']].map(([k, v, c]) => (
                      <li key={k as string} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: c as string }} /><span className="flex-1 text-ink-2">{k}</span><span className="tnum font-bold text-ink">{v} g</span></li>
                    ))}
                  </ul>
                </div>
                <p className="mt-2 text-caption text-ink-3">按配方 {r.serves} 人份估算，依据《中国食物成分表》参考值；调味料未计入。</p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>
      </div>
      <section className="pt-6">
        <SectionHeader title="相关推荐" />
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-gutter pb-2">{related.map((x) => <RecipeCard key={x.id} id={x.id} width={152} />)}</div>
      </section>

      <Sheet open={!!sub} onOpenChange={(o) => !o && setSub(null)}>
        {sub && (
          <SheetContent title={`${INGREDIENTS[sub].name}的替代`} description="经核验的替代方案" footer={<Button className="w-full" onClick={() => setSub(null)}>知道了，按原配方</Button>}>
            <div className="rounded-card bg-card p-4 shadow-card">
              <div className="flex items-center gap-2 text-headline text-ink">{INGREDIENTS[sub].name}<ArrowRightLeft className="h-4 w-4 text-ink-3" />{SUBS[sub].to}</div>
              <p className="mt-1 text-subhead text-ink-2">{SUBS[sub].note}</p>
              <p className="mt-3 rounded-thumb bg-ok-soft px-3 py-2 text-footnote text-ok">过敏核对：替代后不新增过敏原</p>
              <p className="mt-2 text-caption text-ink-3">应用替代后将在准备页重新核对缺料与用量</p>
            </div>
          </SheetContent>
        )}
      </Sheet>
    </Page>
  )
}
