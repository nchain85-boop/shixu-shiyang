import { tr, trf, unitLabel } from '@/lib/i18n'
import * as React from 'react'
import { Search, ArrowRight, Info } from 'lucide-react'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Art, IngImg } from '@/art'
import { useApp } from '@/store/app'
import { RECIPE } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import { scaleQty, cartUnitFor, keyOf, lineNeed, lineQty, fmtQty, stepFor, linePrice } from '@/lib/cart'
import { cn, yuan, has } from '@/lib/utils'

interface Draft { ing: string; unit: string; need: number; qty: string; on: boolean; units: string[] }

/** C02 添加或调整采购 — one sheet for recipe gaps, a single ingredient, manual add, and editing a line. */
export function CartSheet() {
  const sheet = useApp((s) => s.sheet)
  const open = sheet?.name === 'c02'
  const p = open ? sheet.params : null
  const cart = useApp((s) => s.cart)
  const upsert = useApp((s) => s.upsertSources)
  const setPlan = useApp((s) => s.setPlan)
  const openSheet = useApp((s) => s.openSheet)
  const showToast = useApp((s) => s.showToast)
  const [rows, setRows] = React.useState<Draft[]>([])
  const [q, setQ] = React.useState('')
  const [busy, setBusy] = React.useState(false)

  React.useEffect(() => {
    if (!p) return
    setQ(''); setBusy(false)
    if (p.mode === 'recipe' && p.recipeId) {
      const r = RECIPE[p.recipeId]
      const serves = p.serves ?? r.serves
      setRows(r.ings.map((x) => {
        const scaled = scaleQty(x.q, r.serves, serves, x.u)
        const cu = cartUnitFor(x.id, scaled, x.u)
        const line = cart.find((l) => l.key === keyOf(x.id, cu.unit))
        const pre = p.preselect ? p.preselect.includes(x.id) : !x.season && !(line?.done)
        return { ing: x.id, unit: cu.unit, need: cu.qty, qty: String(cu.qty), on: pre, units: [cu.unit] }
      }))
    } else if (p.mode === 'ingredient' && p.ing) {
      const i = INGREDIENTS[p.ing]
      const u = i.unit === 'g' ? 'g' : i.unit
      setRows([{ ing: p.ing, unit: u, need: u === 'g' ? 500 : 1, qty: u === 'g' ? '500' : '1', on: true, units: u === 'g' ? ['g', '个'] : [u] }])
    } else if (p.mode === 'edit' && p.lineKey) {
      const l = cart.find((x) => x.key === p.lineKey)
      if (l) setRows([{ ing: l.ing, unit: l.unit, need: lineNeed(l), qty: String(lineQty(l)), on: true, units: [l.unit] }])
    } else setRows([])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, p?.mode, p?.recipeId, p?.ing, p?.lineKey, p?.serves])

  if (!open || !p) return <Sheet open={false} />
  const r = p.recipeId ? RECIPE[p.recipeId] : null
  const set = (i: number, patch: Partial<Draft>) => setRows((rs) => rs.map((x, k) => (k === i ? { ...x, ...patch } : x)))
  const chosen = rows.filter((x) => x.on)
  /** Sensible ceiling per unit: weights/volumes up to 20 kg/L, counted units up to 999. */
  const maxFor = (u: string) => (u === 'g' || u === 'ml' ? 20000 : 999)
  const qtyError = (x: Draft) => (!(+x.qty > 0) || x.qty.split('.').length > 2 ? 'zero' : +x.qty > maxFor(x.unit) ? 'max' : null)
  const invalid = chosen.some((x) => !!qtyError(x))
  const close = () => openSheet(null)
  const preview = (x: Draft) => {
    const line = cart.find((l) => l.key === keyOf(x.ing, x.unit))
    const sameIngOtherUnit = cart.find((l) => l.ing === x.ing && l.unit !== x.unit)
    const mine = line?.sources.find((s) => s.recipeId === (r?.id ?? null))
    const before = line ? lineNeed(line) : 0
    const after = r ? before - (mine?.qty ?? 0) + +x.qty : before + +x.qty
    return { line, mine, before, after, sameIngOtherUnit }
  }
  const submit = () => {
    if (invalid || !chosen.length) return
    setBusy(true)
    setTimeout(() => {
      if (p.mode === 'edit' && p.lineKey) {
        const v = +chosen[0].qty
        setPlan(p.lineKey, v === chosen[0].need ? null : v)
        showToast({ msg: tr("已更新计划采购量") })
      } else {
        upsert(chosen.map((x) => ({ ing: x.ing, unit: x.unit, qty: +x.qty, recipeId: r?.id ?? null, serves: p.serves ?? r?.serves ?? 2 })))
        showToast({ msg: trf("已加入 {0} 项{1}", chosen.length, r ? ` · ${r.name}` : ''), action: { label: tr("查看清单"), run: () => useApp.getState().switchTab('cart') } })
      }
      setBusy(false); close()
    }, 400)
  }
  const pool = Object.values(INGREDIENTS).filter((i) => q.trim() && (has(i.name, q) || has(i.alias, q))).slice(0, 8)
  const title = p.mode === 'recipe' ? tr("加入购物车") : p.mode === 'edit' ? tr("调整采购量") : p.mode === 'ingredient' ? tr("加入购物车") : tr("手动添加")

  return (
    <Sheet open onOpenChange={(o) => !o && close()}>
      <SheetContent title={title} height={p.mode === 'recipe' || p.mode === 'manual' ? 'large' : 'auto'}
        description={r ? trf("{0} · {1} 人份 · 勾选家里没有的食材", r.name, p.serves ?? r.serves) : p.mode === 'edit' ? tr("修改计划量不会改动食谱需求") : tr("数量以可换算单位合并到清单")}
        footer={
          <Button className="w-full" disabled={invalid || !chosen.length || busy} onClick={submit}>
            {busy ? tr("正在保存…") : p.mode === 'edit' ? tr("保存修改") : chosen.length ? trf("加入 {0} 项", chosen.length) : p.mode === 'manual' ? tr("先搜索并选择食材") : tr("先勾选要买的食材")}
          </Button>
        }>
        {p.mode === 'manual' && (
          <div className="mb-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-ink-3" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("搜食材名或别名，如 西红柿")} aria-label={tr("搜索食材")}
                className="h-12 w-full rounded-input border border-line bg-card pl-11 pr-3 text-callout outline-none focus:border-violet focus:ring-4 focus:ring-violet/15" />
            </div>
            {q && (
              <div className="mt-2 rounded-card bg-card px-3 shadow-card">
                {pool.map((i) => (
                  <button key={i.id} onClick={() => { setRows((rs) => [...rs.filter((x) => x.ing !== i.id), { ing: i.id, unit: i.unit === 'g' ? 'g' : i.unit, need: i.unit === 'g' ? 500 : 1, qty: i.unit === 'g' ? '500' : '1', on: true, units: [i.unit] }]); setQ('') }}
                    className="press-soft flex h-[52px] w-full items-center gap-3 border-b border-line text-left last:border-0">
                    <IngImg ing={i} size={32} decorative /><span className="flex-1 text-callout text-ink">{i.name}{i.alias && <span className="ml-1 text-caption text-ink-3">{i.alias}</span>}</span><span className="text-caption text-primary">{tr("添加")}</span>
                  </button>
                ))}
                {!pool.length && <p className="py-4 text-center text-footnote text-ink-3">{trf("食材库里没有「{0}」", q)}</p>}
              </div>
            )}
            {!rows.length && !q && <p className="mt-3 text-center text-footnote text-ink-3">{tr("常用：")}<button className="inline-flex min-h-11 items-center px-1.5 font-bold text-primary" onClick={() => setQ(tr('白萝卜'))}>{tr("白萝卜")}</button> · <button className="inline-flex min-h-11 items-center px-1.5 font-bold text-primary" onClick={() => setQ(tr('小葱'))}>{tr("小葱")}</button> · <button className="inline-flex min-h-11 items-center px-1.5 font-bold text-primary" onClick={() => setQ(tr('橘子'))}>{tr("橘子")}</button></p>}
          </div>
        )}
        <div className="space-y-2.5">
          {rows.map((x, i) => {
            const ing = INGREDIENTS[x.ing]
            const pv = preview(x)
            const err = x.on ? qtyError(x) : null
            const bad = !!err
            return (
              <div key={x.ing + x.unit} className={cn('rounded-card bg-card p-3 shadow-card transition-opacity', !x.on && 'opacity-60')}>
                <div className="flex items-center gap-1">
                  <span className="grid h-11 w-11 place-items-center rounded-thumb bg-violet-mist"><IngImg ing={ing} size={44} decorative /></span>
                  <span className="ml-2 min-w-0 flex-1">
                    <span className="block text-callout font-bold text-ink">{ing.name}</span>
                    <span className="block text-caption text-ink-3">{r ? trf("本菜需要 {0}", fmtQty(x.need, x.unit)) : p.mode === 'edit' ? trf("需求合计 {0}", fmtQty(x.need, x.unit)) : tr("手动添加")}</span>
                  </span>
                  <span className="tnum text-footnote font-bold text-primary">{yuan(linePrice(x.ing, +x.qty || 0, x.unit))}</span>
                  {p.mode !== 'edit' && <Checkbox checked={x.on} onCheckedChange={(v) => set(i, { on: !!v })} aria-label={trf("选择{0}", ing.name)} className="-mr-2" />}
                </div>
                {x.on && (
                  <>
                    <div className="mt-2 flex items-center gap-2 pl-1">
                      <div className="flex h-10 items-center rounded-full bg-fill p-1">
                        <button aria-label={tr("减少")} onClick={() => set(i, { qty: String(Math.max(0, (+x.qty || 0) - stepFor(x.unit))) })} className="press grid h-8 w-8 place-items-center rounded-full bg-card text-primary shadow-sm">−</button>
                        <input inputMode="decimal" value={x.qty} onChange={(e) => set(i, { qty: e.target.value.replace(/[^\d.]/g, '').slice(0, 7) })} aria-label={trf("{0}采购量", ing.name)} aria-invalid={bad}
                          className="tnum w-14 bg-transparent text-center text-callout font-bold text-ink outline-none" />
                        <button aria-label={tr("增加")} onClick={() => set(i, { qty: String(Math.min(maxFor(x.unit), (+x.qty || 0) + stepFor(x.unit))) })} className="press grid h-8 w-8 place-items-center rounded-full bg-card text-primary shadow-sm">+</button>
                      </div>
                      <select value={x.unit} onChange={(e) => set(i, { unit: e.target.value })} aria-label={tr("单位")} className="h-10 rounded-full border border-line bg-card px-3 text-footnote font-bold text-ink">
                        {x.units.map((u) => <option key={u} value={u}>{unitLabel(u)}</option>)}
                      </select>
                    </div>
                    {bad && <p role="alert" className="mt-1.5 pl-1 text-caption font-bold text-bad">{err === 'max' ? trf("数量太大，最多 {0}", fmtQty(maxFor(x.unit), x.unit)) : tr("请输入大于 0 的数量")}</p>}
                    {!bad && pv.line && p.mode !== 'edit' && (
                      <p className="mt-2 flex flex-wrap items-center gap-1 rounded-thumb bg-violet-mist px-2.5 py-1.5 text-caption text-ink-2">
                        {trf("{0}全清单 {1}", r && pv.mine && <>{trf("本菜 {0}", fmtQty(pv.mine.qty, x.unit))}<ArrowRight className="h-3 w-3" /><b className="text-primary">{fmtQty(+x.qty, x.unit)}</b> · </>, fmtQty(pv.before, x.unit))}<ArrowRight className="h-3 w-3" /><b className="text-primary">{fmtQty(pv.after, x.unit)}</b>
                        {pv.line.sources.filter((s) => s.recipeId !== (r?.id ?? null)).map((s) => <span key={s.recipeId ?? 'm'}> {trf("· {0}保持 {1}", s.recipeId ? RECIPE[s.recipeId].name : tr("手动"), fmtQty(s.qty, x.unit))}</span>)}
                        {pv.line.done && pv.after > pv.before && <span className="w-full font-bold text-[#8A6100]">{tr("已备齐的量不够，将移回待买")}</span>}
                      </p>
                    )}
                    {!pv.line && pv.sameIngOtherUnit && (
                      <p className="mt-2 flex items-start gap-1.5 rounded-thumb bg-sun-soft px-2.5 py-1.5 text-caption text-[#6B4C00]">
                        <Info className="mt-px h-3.5 w-3.5 shrink-0" />{trf("清单里已有 {0}，「{1}」与「{2}」无法换算，将分为两条", fmtQty(lineNeed(pv.sameIngOtherUnit), pv.sameIngOtherUnit.unit), x.unit, pv.sameIngOtherUnit.unit)}</p>
                    )}
                  </>
                )}
              </div>
            )
          })}
        </div>
      </SheetContent>
    </Sheet>
  )
}
