import { tr, trf, unitLabel, joinT } from '@/lib/i18n'
import { appNow } from '@/lib/clock'
import { PriceTrendDemo } from '@/components/v2'
import * as React from 'react'
import { TermGlyph } from '@/components/term-glyph'
import { ShoppingBasket, ChevronLeft, ChevronRight, AlertTriangle, Sun, Refrigerator, Snowflake, Lightbulb } from 'lucide-react'
import { Page, NavBar, FavButton, RecipeRow, SupplyBadge, SectionHeader } from '@/components/shell'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Art, IngImg } from '@/art'
import { useApp } from '@/store/app'
import { INGREDIENTS, GROUP_LABEL } from '@/data/ingredients'
import { RECIPES, TECHNIQUES } from '@/data/recipes'
import { fmtQty, lineQty } from '@/lib/cart'
import { TERMS } from '@/data/terms'
import { DEMO_NOW } from '@/data/misc'
import { cn } from '@/lib/utils'

/** J07 食材详情 — exploration order vs. shopping order depends on where it was opened from. */
export default function J07({ id, from = 'explore', lineKey }: { id: string; from?: 'explore' | 'cart'; lineKey?: string }) {
  const i = INGREDIENTS[id]
  const push = useApp((s) => s.push)
  const pop = useApp((s) => s.pop)
  const fav = useApp((s) => s.favIngs.includes(id))
  const toggle = useApp((s) => s.toggleFavIng)
  const openSheet = useApp((s) => s.openSheet)
  const line = useApp((s) => s.cart.find((l) => l.key === lineKey))
  const related = RECIPES.filter((r) => r.ings.some((x) => x.id === id))
  const cart = from === 'cart'

  const Pick = (
    <section className="rounded-card bg-card p-4 shadow-card">
      <h2 className="text-headline text-ink">{tr("怎么挑")}</h2>
      {i.pick ? <ul className="mt-2 space-y-1.5">{i.pick.map((p) => <li key={p} className="flex gap-2 text-subhead text-ink-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-action" />{p}</li>)}</ul>
        : <p className="mt-2 text-subhead text-ink-3">{tr("挑选资料暂缺")}</p>}
    </section>
  )
  // When it is in season, and the solar terms that feature it
  const terms = (Object.keys(TERMS) as (keyof typeof TERMS)[]).filter((t) => TERMS[t].foods.includes(id))
  const nowM = DEMO_NOW.getMonth() + 1
  const inSeason = !i.months || i.months.includes(nowM)
  const Season = (
    <section className="rounded-card bg-card p-4 shadow-card">
      <div className="flex items-baseline justify-between"><h2 className="text-headline text-ink">{tr("什么时候吃")}</h2>
        <span className={cn('text-caption font-bold', inSeason ? 'text-ok' : 'text-ink-3')}>{!i.months ? tr("全年供应") : inSeason ? tr("正当季") : tr("现在不是当季")}</span></div>
      <div className="mt-3 grid grid-cols-12 gap-1" role="img" aria-label={i.months ? trf("当季月份：{0}", i.months.map((m) => trf("{0} 月", m)).join('、')) : tr("全年供应")}>
        {Array.from({ length: 12 }, (_, k) => k + 1).map((m) => {
          const on = !i.months || i.months.includes(m)
          return (
            <span key={m} className="flex flex-col items-center gap-1">
              <span className={cn('h-2 w-full rounded-full', on ? (i.months ? 'bg-sun-deep' : 'bg-[rgb(var(--c-soft))]') : 'bg-fill', m === nowM && 'ring-2 ring-ink ring-offset-1 ring-offset-card')} />
              <span className={cn('tnum text-[10px] leading-none', m === nowM ? 'font-bold text-ink' : 'text-ink-3')}>{m}</span>
            </span>
          )
        })}
      </div>
      <p className="mt-2 text-caption text-ink-3">{tr("按杭州市场的常见上市时间")}</p>
      {i.months && inSeason && (
        <button onClick={() => openSheet({ name: 'c02', params: { mode: 'ingredient', ing: id } })} className="press mt-3 flex h-10 w-full items-center justify-between rounded-full bg-ok-soft px-4 text-footnote font-bold text-ok">
          {tr("正当季 · 这周值得买")}<ShoppingBasket className="h-4 w-4" aria-hidden />
        </button>
      )}
      {!!terms.length && (
        <div className="mt-4 border-t border-line pt-3">
          <p className="text-caption text-ink-3">{tr("节气推荐")}</p>
          <div className="no-scrollbar -mx-1 mt-2 flex gap-2 overflow-x-auto px-1">
            {terms.map((t) => (
              <button key={t} onClick={() => push('J05', { id: t })} className="press flex shrink-0 items-center gap-2 rounded-full bg-fill py-1 pl-1 pr-3">
                <TermGlyph id={t} size={30} /><span className="text-footnote font-semibold text-ink">{TERMS[t].name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
  const Prep = i.prep?.length ? (
    <section className="rounded-card bg-card p-4 shadow-card">
      <h2 className="text-headline text-ink">{tr("怎么处理")}</h2>
      <ol className="mt-2 space-y-2.5">
        {(i.prep ?? []).map((p, k) => (
          <li key={k} className="flex gap-2.5 text-subhead text-ink-2"><span className="tnum mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sun-soft text-[11px] font-bold text-[#6B4C00]">{k + 1}</span><span>{p}</span></li>
        ))}
      </ol>
      {i.tech && TECHNIQUES[i.tech] && (
        <button onClick={() => push('R07', { id: i.tech })} className="press-soft mt-2 flex h-11 items-center gap-1.5 text-footnote font-bold text-primary"><Lightbulb className="h-4 w-4" aria-hidden />{trf("技巧：{0}", TECHNIQUES[i.tech].name)}<ChevronRight className="h-4 w-4" aria-hidden /></button>
      )}
    </section>
  ) : null
  const n = i.n
  // Pairings: link the ones that are ingredients in the app
  const byName = Object.values(INGREDIENTS).reduce<Record<string, string>>((m, x) => { m[x.name.toLowerCase()] = x.id; if (x.alias) m[x.alias.toLowerCase()] = x.id; return m }, {})
  const SYN: Record<string, string> = { 鸡: 'chicken', 鸡肉: 'chicken', 鸡丁: 'chicken', 排骨: 'ribs', 猪肉: 'pork-lean', 鲜肉: 'pork-lean', 肉丝: 'pork-lean', 肉末: 'pork-lean', 咸肉: 'ham', 牛肉: 'beef', 羊肉: 'lamb', 鱼: 'fish', 虾: 'shrimp', 虾仁: 'shrimp', 河虾: 'shrimp', 河虾仁: 'shrimp', 葱: 'scallion', 姜: 'ginger', 蒜: 'garlic', 大米: 'rice', 米饭: 'rice', 醋: 'vinegar', 酱油: 'soy-sauce', 生抽: 'soy-sauce', 糖: 'sugar', 雪菜: 'pickled', 黄酒: 'wine', 料酒: 'wine', 冬笋: 'bamboo', 春笋: 'spring-bamboo', 粉丝: 'vermicelli', 菠菜: 'spinach', 青菜: 'bokchoy', 豆干: 'tofu', 香油: 'sesame-oil', 冰糖: 'rock-sugar',
    chicken: 'chicken', 'diced chicken': 'chicken', ribs: 'ribs', 'pork ribs': 'ribs', pork: 'pork-lean', 'fresh pork': 'pork-lean', 'minced pork': 'pork-lean', 'salt pork': 'ham', beef: 'beef', lamb: 'lamb', fish: 'fish', shrimp: 'shrimp', prawns: 'shrimp', 'river shrimp': 'shrimp', scallion: 'scallion', ginger: 'ginger', garlic: 'garlic', rice: 'rice', vinegar: 'vinegar', 'light soy': 'soy-sauce', sugar: 'sugar', 'snow vegetable': 'pickled', 'winter bamboo': 'bamboo', 'glass noodles': 'vermicelli', egg: 'egg', tofu: 'tofu', 'dried tofu': 'tofu' }
  const pairs = (i.pair ?? '').split(/[、，,]\s*/).filter(Boolean).map((label) => ({ label, to: SYN[label.trim().toLowerCase()] ?? byName[label.trim().toLowerCase()] ?? Object.entries(byName).find(([k]) => k.length > 1 && label.length > 1 && (k.startsWith(label) || label.startsWith(k)))?.[1] })).map((x) => (x.to === id || (x.to && !INGREDIENTS[x.to]) ? { ...x, to: undefined } : x))
  const highlights = n ? [
    n.kcal <= 40 && tr('低热量'), n.p >= 15 && tr('高蛋白'), (n.fiber ?? 0) >= 3 && tr('富含膳食纤维'),
    (n.vc ?? 0) >= 30 && tr('富含维生素 C'), n.f <= 1 && n.kcal > 40 && tr('低脂'),
  ].filter(Boolean) as string[] : []
  const Hero = (
    <div className="relative mx-gutter overflow-hidden rounded-panel bg-gradient-to-br from-violet-soft to-[#FFF3D1] p-5 shadow-card">
      <div className="relative z-10 w-[58%]">
        <div className="flex flex-wrap items-center gap-1.5"><SupplyBadge s={i.supply} months={i.months} /><span className="text-caption text-ink-3">{GROUP_LABEL[i.group]}</span></div>
        <h1 className="mt-2 font-display text-large-title font-bold leading-9 text-ink">{i.name}</h1>
        {i.alias && <p className="text-footnote text-ink-2">{trf("又名 {0}", i.alias)}</p>}
        <p className="mt-2 text-footnote text-ink-3">{trf("产地 · {0}", i.origin ?? tr("暂无法判断"))}</p>
      </div>
      {i.photo
        ? <div className="absolute inset-y-0 right-0 w-[46%] [mask-image:linear-gradient(to_right,transparent,#000_30%)]"><IngImg ing={i} size={150} fill /></div>
        : <Art name={i.art} size={150} className="absolute -right-4 top-1/2 -translate-y-1/2 drop-shadow-[0_18px_20px_rgb(var(--c-shadow)/.25)]" alt={i.name} />}
    </div>
  )
  // Explore mode: full-bleed photo under the status bar and floating buttons, content sheet overlapping it (as on the recipe page)
  const PhotoHero = (
    <>
      <div className="relative -mt-[calc(var(--safe-top)+52px)]">
        {i.photo
          ? <div className="relative h-[calc(var(--safe-top)+280px)] w-full" style={{ backgroundColor: i.tint }}><IngImg ing={i} size={300} fill decorative /></div>
          : <div className="grid h-[calc(var(--safe-top)+280px)] w-full place-items-center bg-gradient-to-br from-violet-soft to-[#FFF3D1] pt-[var(--safe-top)]"><Art name={i.art} size={150} alt={i.name} /></div>}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/40 to-transparent" />
      </div>
      <div className="relative -mt-6 rounded-t-[28px] bg-bg px-gutter pt-5">
        <div className="flex flex-wrap items-center gap-1.5"><SupplyBadge s={i.supply} months={i.months} /><span className="text-caption text-ink-3">{GROUP_LABEL[i.group]}</span></div>
        <h1 className="mt-2 font-serif text-title-1 font-bold leading-9 text-ink">{i.name}</h1>
        {i.alias && <p className="text-footnote text-ink-2">{trf("又名 {0}", i.alias)}</p>}
        <p className="mt-1 text-footnote text-ink-3">{trf("产地 · {0}", i.origin ?? tr("暂无法判断"))}</p>
        {i.story && <p className="mt-3 border-l-2 border-sun-deep pl-3 font-serif text-callout leading-6 text-ink-2">{i.story}</p>}
      </div>
    </>
  )
  React.useEffect(() => { const st = useApp.getState(); const prev = st.heroScrolled; st.setHeroScrolled(cart); return () => useApp.getState().setHeroScrolled(prev) }, [cart])
  return (
    <Page tabBar={false} onScroll={cart ? undefined : (y) => useApp.getState().setHeroScrolled(y > 230)}
      bottom={cart
        ? <Button variant="dark" className="w-full shadow-float" onClick={pop}><ChevronLeft className="h-4 w-4" />{tr("返回采购明细")}</Button>
        : <Button className="w-full" onClick={() => openSheet({ name: 'c02', params: { mode: 'ingredient', ing: id } })}><ShoppingBasket className="h-5 w-5" />{trf("加入购物车{0}", i.price && <span className="font-medium opacity-80">{trf("· {0} 元/{1}", i.price.v, unitLabel(i.price.per))}</span>)}</Button>}>
      {cart ? <NavBar title={i.name} right={<FavButton on={fav} label={i.name} onToggle={() => toggle(id)} />} />
        : <NavBar overlay title={i.name} right={<FavButton glass on={fav} label={i.name} onToggle={() => toggle(id)} />} />}
      {cart && line && (
        <div className="mx-gutter mb-3 rounded-card bg-night p-4 text-white shadow-float">
          <div className="text-caption text-white/70">{tr("本次采购")}</div>
          <div className="tnum text-title-1 text-sun">{fmtQty(lineQty(line), line.unit)}</div>
          <div className="text-caption text-white/70">{trf("来自 {0} 个来源 · 计量单位 {1}", line.sources.length, line.unit)}</div>
        </div>
      )}
      {cart ? <div className="px-gutter">{Pick}</div> : PhotoHero}
      <div className="space-y-3 px-gutter pt-3">
        {cart && Hero}
        {!cart && Season}
        {!cart && Pick}
        {Prep}
        <section className="rounded-card bg-card px-4 pt-2 shadow-card">
          <h2 className="pt-2 text-headline text-ink">{tr("怎么存")}</h2>
          {i.store ? (
            <Accordion type="single" collapsible defaultValue={i.store[0].way}>
              {i.store.map((s) => (
                <AccordionItem key={s.way} value={s.way}>
                  <AccordionTrigger><span className="flex items-center gap-2">{s.way === '常温' ? <Sun className="h-4 w-4 text-sun-deep" /> : s.way === '冷藏' ? <Refrigerator className="h-4 w-4 text-primary" /> : <Snowflake className="h-4 w-4 text-winter" />}{tr(s.way)}</span></AccordionTrigger>
                  <AccordionContent>{s.text}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : <p className="pb-4 pt-1 text-subhead text-ink-3">{tr("储存资料暂缺")}</p>}
          {i.bad && <p className="mb-4 mt-1 flex items-start gap-2 rounded-thumb bg-fill px-3 py-2.5 text-footnote text-ink-2"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-bad" aria-hidden /><span><b className="text-ink">{tr("变质信号：")}</b>{i.bad}</span></p>}
        </section>
        <section className="rounded-card bg-card p-4 shadow-card">
          <h2 className="text-headline text-ink">{tr("怎么吃")}</h2>
          <p className="mt-2 text-subhead text-ink-2">{i.eat ?? tr("常见做法资料暂缺")}</p>
          {i.pair && (
            <div className="mt-3">
              <p className="text-caption text-ink-3">{tr("好搭档")}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {pairs.map(({ label, to }) => to
                  ? <button key={label} onClick={() => push('J07', { id: to })} className="press flex h-8 items-center gap-1.5 rounded-full bg-violet-soft py-0.5 pl-0.5 pr-3 text-footnote font-semibold text-violet-ink"><span className="relative h-7 w-7 overflow-hidden rounded-full bg-card"><IngImg ing={INGREDIENTS[to]} size={28} fill decorative /></span>{label}</button>
                  : <span key={label} className="flex h-8 items-center rounded-full bg-fill px-3 text-footnote text-ink-2">{label}</span>)}
              </div>
            </div>
          )}
          {i.sub && <p className="mt-3 text-footnote text-ink-2"><b className="text-ink">{tr("买不到时：")}</b>{i.sub}</p>}
          {i.allergens && <p className="mt-3 flex items-center gap-1.5 rounded-thumb bg-bad-soft px-3 py-2 text-footnote font-bold text-bad"><AlertTriangle className="h-4 w-4" />{trf("含{0}，过敏人群注意", joinT(i.allergens))}</p>}
        </section>
        <section className="rounded-card bg-card p-4 shadow-card">
          <div className="flex items-baseline justify-between"><h2 className="text-headline text-ink">{tr("营养成分")}</h2><span className="text-caption text-ink-3">{tr("每 100 g 可食部")}</span></div>
          {i.n ? (
            <table className="mt-2 w-full text-subhead">
              <tbody className="divide-y divide-line">
                {([['能量', i.n.kcal, 'kcal'], ['蛋白质', i.n.p, 'g'], ['脂肪', i.n.f, 'g'], ['碳水化合物', i.n.c, 'g'], ['膳食纤维', i.n.fiber, 'g'], ['维生素 C', i.n.vc, 'mg'],
                  ['钠', i.minerals?.na, 'mg'], ['钙', i.minerals?.ca, 'mg'], ['钾', i.minerals?.k, 'mg']] as const).filter(([, v]) => v !== undefined).map(([k, v, u]) => (
                  <tr key={k}><td className="py-2 text-ink-2">{tr(k)}</td><td className={cn('tnum py-2 text-right font-bold', k === '钠' && (v as number) >= 800 ? 'text-bad' : 'text-ink')}>{(v as number) >= 1000 ? (v as number).toLocaleString() : v}<span className="ml-1 text-caption font-normal text-ink-3">{u}</span></td></tr>
                ))}
              </tbody>
            </table>
          ) : <p className="mt-2 text-subhead text-ink-3">{tr("暂无可核验的营养数据")}</p>}
          {i.n && i.serving && (
            <p className="mt-2 rounded-thumb bg-sun-soft px-3 py-2 text-footnote text-[#6B4C00]">{trf("按一份算：{0}约 {1} g ≈ {2} kcal", i.serving.label + tr("，"), i.serving.g, Math.round((i.n.kcal * i.serving.g) / 100))}{i.minerals?.na ? trf("，钠约 {0} mg", Math.round((i.minerals.na * i.serving.g) / 100).toLocaleString()) : ''}</p>
          )}
          {(!!highlights.length || (i.minerals?.na ?? 0) >= 800) && <div className="mt-3 flex flex-wrap gap-1.5">
            {(i.minerals?.na ?? 0) >= 800 && <span className="rounded-full bg-bad-soft px-2.5 py-1 text-caption font-bold text-bad">{tr("高钠 · 少放")}</span>}
            {highlights.map((h) => <span key={h} className="rounded-full bg-ok-soft px-2.5 py-1 text-caption font-bold text-ok">{h}</span>)}</div>}
          <p className="mt-2 text-caption text-ink-3">{i.nEst ? tr("按常见食物成分参考值估算，仅供参考") : tr("来源：《中国食物成分表（标准版·第 6 版）》参考值")}</p>
          {i.price && <p className="mt-1 text-caption text-ink-3">{trf("参考价 {0} 元/{1} · 杭州 · 2026 年 11 月 · 示例数据", i.price.v, unitLabel(i.price.per))}</p>}
          {i.price && <PriceTrendDemo id={id} base={i.price.v} per={unitLabel(i.price.per)} months={i.months} nowMonth={appNow().getMonth() + 1} />}
        </section>
      </div>
      {!!related.length && (
        <section className="pt-5">
          <SectionHeader title={trf("用{0}做", i.name)} action={related.length > 3 ? tr("看全部") : undefined} onAction={() => push('R01', { ing: id, title: trf("含{0}的菜", i.name) })} />
          <div className="mx-gutter divide-y divide-line rounded-card bg-card px-3 shadow-card">{related.slice(0, 3).map((r) => <RecipeRow key={r.id} id={r.id} />)}</div>
        </section>
      )}
    </Page>
  )
}
