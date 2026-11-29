import { tr, trf, sep } from '@/lib/i18n'
import * as React from 'react'
import { Pencil, Trash2, ChevronRight, X, Info } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Art, IngImg } from '@/art'
import { useApp } from '@/store/app'
import { INGREDIENTS } from '@/data/ingredients'
import { RECIPE } from '@/data/recipes'
import { lineNeed, lineQty, fmtQty, linePrice } from '@/lib/cart'
import { yuan } from '@/lib/utils'

/** C03 采购明细 */
export default function C03({ lineKey }: { lineKey: string }) {
  const line = useApp((s) => s.cart.find((l) => l.key === lineKey))
  const cart = useApp((s) => s.cart)
  const push = useApp((s) => s.push)
  const pop = useApp((s) => s.pop)
  const setDone = useApp((s) => s.setDone)
  const setCart = useApp((s) => s.setCart)
  const removeSource = useApp((s) => s.removeSource)
  const removeLine = useApp((s) => s.removeLine)
  const openSheet = useApp((s) => s.openSheet)
  const showToast = useApp((s) => s.showToast)
  const [rm, setRm] = React.useState<string | null | undefined>(undefined)
  const [del, setDel] = React.useState(false)
  const [note, setNote] = React.useState<string | null>(null)
  if (!line) return <Page tabBar={false}><NavBar title={tr("采购明细")} /><p className="px-gutter pt-10 text-center text-ink-3">{tr("该条目已从清单移除")}</p></Page>
  const ing = INGREDIENTS[line.ing]
  const need = lineNeed(line), plan = lineQty(line)
  const rmSrc = rm !== undefined ? line.sources.find((s) => s.recipeId === rm) : null
  return (
    <Page tabBar={false} bottom={
      <div className="glass rounded-[30px] p-1.5">
        <Button className="w-full" variant={line.done ? 'outline' : 'default'} onClick={() => { const before = cart; setDone([line.key], !line.done); showToast({ msg: line.done ? tr("已移回待买") : trf("{0}已标备齐", ing.name), undo: () => setCart(before) }); pop() }}>{line.done ? tr("移回待买") : tr("标备齐")}</Button>
      </div>}>
      <NavBar title={tr("采购明细")} right={<button aria-label={tr("删除整条")} onClick={() => setDel(true)} className="press grid h-11 w-11 place-items-center"><Trash2 className="h-5 w-5 text-bad" /></button>} />
      <div className="px-gutter">
        <div className="flex items-center gap-4 rounded-panel bg-card p-4 shadow-card">
          <span className="grid h-16 w-16 place-items-center rounded-thumb bg-violet-mist"><IngImg ing={ing} size={64} /></span>
          <div className="flex-1"><div className="flex items-center gap-2"><span className="text-title-2 text-ink">{ing.name}</span><Badge variant={line.done ? 'ok' : 'sun'}>{line.done ? tr("已备齐") : tr("待买")}</Badge></div>
            <button onClick={() => push('J07', { id: line.ing, from: 'cart', lineKey: line.key })} className="press-soft mt-1 flex min-h-11 items-center text-footnote font-bold text-primary">{tr("查看食材与挑选")}<ChevronRight className="h-4 w-4" /></button></div>
        </div>
        <div className="mt-3 rounded-panel bg-night p-4 text-white shadow-float">
          <div className="flex items-start justify-between">
            <div><div className="text-caption text-white/60">{tr("计划采购")}</div><div className="tnum font-display text-[30px] font-black leading-9 text-sun">{fmtQty(plan, line.unit)}</div>
              <div className="text-footnote text-white/70">{trf("需求 {0}{1}", fmtQty(need, line.unit), plan !== need && trf(" · 手动调整 {0}{1}", plan > need ? '+' : '', fmtQty(plan - need, line.unit)))}</div></div>
            <Button size="sm" variant="sun" onClick={() => openSheet({ name: 'c02', params: { mode: 'edit', lineKey: line.key } })}><Pencil className="h-3.5 w-3.5" />{tr("调整")}</Button>
          </div>
          <div className="mt-3 flex justify-between border-t border-white/10 pt-2 text-footnote text-white/70"><span>{tr("参考花费")}</span><span className="tnum font-bold text-white">{yuan(Math.round(linePrice(line.ing, plan, line.unit) * 10) / 10)}</span></div>
        </div>
        {ing.pick && <div className="mt-3 rounded-card bg-sun-soft p-3.5 text-footnote text-[#5C4200]"><b>{tr("挑选提示")}</b> · {ing.pick[0]}</div>}
        {note && <p className="mt-3 flex items-start gap-2 rounded-input bg-violet-mist p-3 text-footnote text-primary-700"><Info className="mt-px h-4 w-4 shrink-0" />{note}</p>}
        <h2 className="mt-5 text-headline text-ink">{trf("来源 · {0}", line.sources.length)}</h2>
        <div className="mt-2 rounded-card bg-card px-3 shadow-card">
          {line.sources.map((s) => (
            <div key={s.recipeId ?? 'm'} className="flex min-h-[60px] items-center gap-2 border-b border-line last:border-0">
              <button onClick={() => s.recipeId && push('R02', { id: s.recipeId })} className="press-soft flex flex-1 items-center gap-2 text-left">
                <span className="flex-1"><span className="block text-callout font-bold text-ink">{s.recipeId ? RECIPE[s.recipeId].name : tr("手动添加")}</span><span className="text-caption text-ink-3">{s.recipeId ? trf("{0} 人份", s.serves) : tr("自定义采购")}</span></span>
                <span className="tnum text-callout font-bold text-ink">{fmtQty(s.qty, line.unit)}</span>
              </button>
              <button aria-label={tr("移除这个来源")} onClick={() => setRm(s.recipeId)} className="press-soft grid h-11 w-11 place-items-center"><X className="h-4 w-4 text-ink-3" /></button>
            </div>
          ))}
        </div>
        <p className="mt-2 text-caption text-ink-3">{tr("移除来源只影响采购清单，不改动食谱。")}</p>
      </div>
      <ConfirmDialog open={rm !== undefined} onOpenChange={(o) => !o && setRm(undefined)} title={trf("移除「{0}」来源？", rmSrc?.recipeId ? RECIPE[rmSrc.recipeId].name : tr("手动添加"))}
        description={rmSrc ? trf("需求 {0} → {1}{2}", fmtQty(need, line.unit), fmtQty(need - rmSrc.qty, line.unit), line.plan != null ? tr("；你手动调过计划量，请复核") : '') : ''} confirmText={tr("移除")} destructive
        onConfirm={() => { if (rmSrc) { removeSource(line.key, rmSrc.recipeId); if (line.sources.length === 1) pop(); else setNote(trf("需求已更新为 {0}{1}", fmtQty(need - rmSrc.qty, line.unit), line.plan != null ? tr("，请检查计划采购量") : '')) } setRm(undefined) }} />
      <ConfirmDialog open={del} onOpenChange={setDel} title={trf("从清单删除{0}？", ing.name)} description={trf("涉及 {0}。只删除采购条目，不影响食谱。", line.sources.map((s) => (s.recipeId ? RECIPE[s.recipeId].name : tr("手动添加"))).join(sep()))} confirmText={tr("删除")} destructive
        onConfirm={() => { const before = cart; removeLine(line.key); setDel(false); pop(); showToast({ msg: trf("已删除{0}", ing.name), undo: () => setCart(before) }) }} />
    </Page>
  )
}
