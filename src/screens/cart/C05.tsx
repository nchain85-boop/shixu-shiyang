import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { ChevronRight, ClipboardCheck, ShoppingBasket } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Button } from '@/components/ui/button'
import { Art, Dish, IngImg } from '@/art'
import { useApp } from '@/store/app'
import { useCartUi } from './ui'
import { INGREDIENTS } from '@/data/ingredients'
import { RECIPE } from '@/data/recipes'
import { fmtQty, lineNeed } from '@/lib/cart'
import { recipeProgress } from './C01'
import { cn } from '@/lib/utils'

/** C05 按食谱核对 — bridge from shopping to cooking. */
export default function C05({ recipeId }: { recipeId: string }) {
  const cart = useApp((s) => s.cart)
  const push = useApp((s) => s.push)
  const pop = useApp((s) => s.pop)
  const r = RECIPE[recipeId]
  const p = recipeProgress(cart, recipeId)
  const serves = p.lines[0]?.sources.find((s) => s.recipeId === recipeId)?.serves ?? 2
  const all = p.total > 0 && p.done === p.total
  const Item = ({ l }: { l: (typeof p.lines)[number] }) => {
    const mine = l.sources.find((s) => s.recipeId === recipeId)!
    const shared = l.sources.length > 1
    return (
      <button onClick={() => push('C03', { lineKey: l.key })} className="press-soft flex min-h-[60px] w-full items-center gap-3 border-b border-line text-left last:border-0">
        <IngImg ing={INGREDIENTS[l.ing]} size={36} />
        <span className="flex-1"><span className="block text-callout font-bold text-ink">{INGREDIENTS[l.ing].name}</span>
          {shared && <span className="text-caption text-ink-3">{trf("本菜 {0} · {1} 菜合计 {2}", fmtQty(mine.qty, l.unit), l.sources.length, fmtQty(lineNeed(l), l.unit))}</span>}</span>
        <span className="tnum text-callout font-bold text-ink">{fmtQty(mine.qty, l.unit)}</span><ChevronRight className="h-4 w-4 text-ink-3" />
      </button>
    )
  }
  return (
    <Page tabBar={false} bottom={
      <div className="glass space-y-1.5 rounded-[30px] p-1.5">
        {all ? <Button className="w-full" onClick={() => push('R03', { id: recipeId, serves })}><ClipboardCheck className="h-4 w-4" />{tr("去核对并跟做")}</Button> : <>
          <Button className="w-full" onClick={() => { useCartUi.getState().set({ source: recipeId, status: 'todo', cat: '全部' }); pop() }}><ShoppingBasket className="h-4 w-4" />{trf("查看待买 · {0} 项", p.total - p.done)}</Button>
          <Button variant="ghost" className="h-10 w-full" onClick={() => push('R03', { id: recipeId, serves })}>{tr("我已自行补齐，去核对")}</Button></>}
      </div>}>
      <NavBar title={tr("按食谱核对")} />
      <div className="px-gutter">
        <div className="flex items-center gap-3 rounded-panel bg-card p-3 shadow-card">
          <Dish art={r.art} bg="night" className="h-20 w-20 shrink-0" rounded="rounded-inner" steam={false} />
          <div className="flex-1"><div className="text-title-3 text-ink">{r.name}</div><div className="text-footnote text-ink-3">{trf("{0} 人份 · 采购快照", serves)}</div>
            <div className="mt-2 flex items-center gap-2"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-violet-soft"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(p.done / p.total) * 100}%` }} /></div>
              <span className={cn('tnum text-footnote font-bold', all ? 'text-ok' : 'text-ink')}>{trf("已标备齐 {0}/{1}", p.done, p.total)}</span></div></div>
        </div>
        <p className="mt-3 text-footnote text-ink-3">{tr("「已标备齐」是采购记录。开做前，准备页还会请你核对手边实物。")}</p>
        {(['todo', 'done'] as const).map((k) => {
          const ls = p.lines.filter((l) => (k === 'done') === l.done)
          return (
            <section key={k} className="mt-4">
              <h2 className="pb-2 text-headline text-ink">{k === 'todo' ? tr("待买") : tr("已标备齐")} · {ls.length}</h2>
              {ls.length ? <div className="rounded-card bg-card px-3 shadow-card">{ls.map((l) => <React.Fragment key={l.key}>{Item({ l: l })}</React.Fragment>)}</div>
                : <p className="rounded-card bg-card p-4 text-center text-footnote text-ink-3 shadow-card">{k === 'todo' ? tr("本菜没有待买食材了") : tr("还没有标记备齐的食材")}</p>}
            </section>
          )
        })}
      </div>
    </Page>
  )
}
