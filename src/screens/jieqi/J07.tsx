import { tr, trf, unitLabel } from '@/lib/i18n'
import * as React from 'react'
import { ShoppingBasket, ChevronLeft, AlertTriangle, Sun, Refrigerator, Snowflake } from 'lucide-react'
import { Page, NavBar, FavButton, RecipeRow, SupplyBadge, SectionHeader } from '@/components/shell'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Art, IngImg } from '@/art'
import { useApp } from '@/store/app'
import { INGREDIENTS, GROUP_LABEL } from '@/data/ingredients'
import { RECIPES } from '@/data/recipes'
import { fmtQty, lineQty } from '@/lib/cart'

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
      {i.pick ? <ul className="mt-2 space-y-1.5">{i.pick.map((p) => <li key={p} className="flex gap-2 text-subhead text-ink-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{p}</li>)}</ul>
        : <p className="mt-2 text-subhead text-ink-3">{tr("挑选资料暂缺")}</p>}
    </section>
  )
  const Hero = (
    <div className="relative mx-gutter overflow-hidden rounded-panel bg-gradient-to-br from-violet-soft to-[#FFF3D1] p-5 shadow-card">
      <div className="relative z-10 w-[58%]">
        <div className="flex flex-wrap items-center gap-1.5"><SupplyBadge s={i.supply} /><span className="text-caption text-ink-3">{GROUP_LABEL[i.group]}</span></div>
        <h1 className="mt-2 font-display text-[32px] font-bold leading-9 text-ink">{i.name}</h1>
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
        <div className="flex flex-wrap items-center gap-1.5"><SupplyBadge s={i.supply} /><span className="text-caption text-ink-3">{GROUP_LABEL[i.group]}</span></div>
        <h1 className="mt-2 font-serif text-[30px] font-bold leading-9 text-ink">{i.name}</h1>
        {i.alias && <p className="text-footnote text-ink-2">{trf("又名 {0}", i.alias)}</p>}
        <p className="mt-1 text-footnote text-ink-3">{trf("产地 · {0}", i.origin ?? tr("暂无法判断"))}</p>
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
        {!cart && Pick}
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
        </section>
        <section className="rounded-card bg-card p-4 shadow-card">
          <h2 className="text-headline text-ink">{tr("怎么吃")}</h2>
          <p className="mt-2 text-subhead text-ink-2">{i.eat ?? tr("常见做法资料暂缺")}</p>
          {i.pair && <p className="mt-2 text-footnote text-ink-3">{tr("好搭档：")}<span className="font-bold text-primary">{i.pair}</span></p>}
          {i.allergen && <p className="mt-2 flex items-center gap-1.5 rounded-thumb bg-bad-soft px-3 py-2 text-footnote font-bold text-bad"><AlertTriangle className="h-4 w-4" />{trf("含{0}，过敏人群注意", i.allergen)}</p>}
        </section>
        <section className="rounded-card bg-card p-4 shadow-card">
          <div className="flex items-baseline justify-between"><h2 className="text-headline text-ink">{tr("营养成分")}</h2><span className="text-caption text-ink-3">{tr("每 100 g 可食部")}</span></div>
          {i.n ? (
            <table className="mt-2 w-full text-subhead">
              <tbody className="divide-y divide-line">
                {([['能量', i.n.kcal, 'kcal'], ['蛋白质', i.n.p, 'g'], ['脂肪', i.n.f, 'g'], ['碳水化合物', i.n.c, 'g'], ['膳食纤维', i.n.fiber, 'g'], ['维生素 C', i.n.vc, 'mg']] as const).map(([k, v, u]) => (
                  <tr key={k}><td className="py-2 text-ink-2">{tr(k)}</td><td className="tnum py-2 text-right font-bold text-ink">{v ?? <span className="font-normal text-ink-3">{tr("暂无数据")}</span>}{v !== undefined && <span className="ml-1 text-caption font-normal text-ink-3">{u}</span>}</td></tr>
                ))}
              </tbody>
            </table>
          ) : <p className="mt-2 text-subhead text-ink-3">{tr("暂无可核验的营养数据")}</p>}
          <p className="mt-2 text-caption text-ink-3">{tr("来源：《中国食物成分表（标准版·第 6 版）》参考值")}</p>
          {i.price && <p className="mt-1 text-caption text-ink-3">{trf("参考价 {0} 元/{1} · 杭州 · 2026 年 11 月 · 示例数据", i.price.v, unitLabel(i.price.per))}</p>}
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
