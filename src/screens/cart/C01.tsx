import * as React from 'react'
import { Plus, MoreHorizontal, ChevronRight, ChevronDown, Undo2, ArrowRight, Trash2, Copy, PackageCheck } from 'lucide-react'
import { Page, LargeTitle, Empty } from '@/components/shell'
import { Checkbox } from '@/components/ui/checkbox'
import { Segmented } from '@/components/ui/segmented'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/dialog'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Art, Dish } from '@/art'
import { useApp } from '@/store/app'
import { useCartUi } from './ui'
import { INGREDIENTS, cartCat } from '@/data/ingredients'
import { RECIPE } from '@/data/recipes'
import { lineNeed, lineQty, fmtQty, linePrice, stepFor, recipeName, type CartLine } from '@/lib/cart'
import { cn, yuan } from '@/lib/utils'

const CATS = [{ k: '全部', art: 'basket' }, { k: '蔬果', art: 'tomato' }, { k: '蛋豆', art: 'egg' }, { k: '肉禽', art: 'poultry-leg' }, { k: '调味', art: 'salt' }]

export function recipeProgress(cart: CartLine[], rid: string) {
  const ls = cart.filter((l) => l.sources.some((s) => s.recipeId === rid))
  return { done: ls.filter((l) => l.done).length, total: ls.length, lines: ls }
}

/** C01 购物车采购工作台 */
export default function C01() {
  const cart = useApp((s) => s.cart)
  const setDone = useApp((s) => s.setDone)
  const setPlan = useApp((s) => s.setPlan)
  const setCart = useApp((s) => s.setCart)
  const push = useApp((s) => s.push)
  const openSheet = useApp((s) => s.openSheet)
  const showToast = useApp((s) => s.showToast)
  const { source, status, cat, set } = useCartUi()
  const [menu, setMenu] = React.useState(false)
  const [clear, setClear] = React.useState(false)
  const [shared, setShared] = React.useState<CartLine | null>(null)
  const [srcOpen, setSrcOpen] = React.useState(false)
  const [checkout, setCheckout] = React.useState(false)
  const listRef = React.useRef<HTMLDivElement>(null)

  const todo = cart.filter((l) => !l.done), done = cart.filter((l) => l.done)
  const recipes = Array.from(new Set(cart.flatMap((l) => l.sources.map((s) => s.recipeId)).filter(Boolean))) as string[]
  const hasManual = cart.some((l) => l.sources.some((s) => !s.recipeId))
  const price = (l: CartLine) => linePrice(l.ing, lineQty(l), l.unit)
  const todoCost = todo.reduce((s, l) => s + price(l), 0), doneCost = done.reduce((s, l) => s + price(l), 0)
  const visible = (status === 'todo' ? todo : done)
    .filter((l) => cat === '全部' || cartCat(INGREDIENTS[l.ing].group) === cat)
    .filter((l) => source === 'all' || l.sources.some((s) => (s.recipeId ?? 'manual') === source))
  const groups = Array.from(new Set(visible.map((l) => cartCat(INGREDIENTS[l.ing].group))))
  const ready = recipes.map((r) => ({ r, ...recipeProgress(cart, r) })).filter((x) => x.total && x.done === x.total).sort((a, b) => Math.max(...b.lines.map((l) => l.at)) - Math.max(...a.lines.map((l) => l.at)))[0]

  const mark = (l: CartLine, v: boolean, confirmed = false) => {
    const users = l.sources.filter((s) => s.recipeId)
    if (v && source !== 'all' && users.length > 1 && !confirmed) { setShared(l); return }
    const before = cart
    setDone([l.key], v)
    showToast({ msg: v ? `${INGREDIENTS[l.ing].name}已标备齐` : `${INGREDIENTS[l.ing].name}已移回待买`, undo: () => setCart(before) })
  }
  const Row = ({ l }: { l: CartLine }) => {
    const ing = INGREDIENTS[l.ing]
    const users = l.sources.filter((s) => s.recipeId).length
    const mine = source !== 'all' ? l.sources.find((s) => (s.recipeId ?? 'manual') === source) : null
    return (
      <div className="flex items-center gap-1 border-b border-line py-2 last:border-0">
        <Checkbox tone="ok" checked={l.done} onCheckedChange={(v) => mark(l, !!v)} aria-label={`${ing.name}${l.done ? '移回待买' : '标为已备齐'}`} className="-ml-2" />
        <button onClick={() => push('C03', { lineKey: l.key })} className="press-soft flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-thumb bg-gradient-to-b from-violet-mist to-[#E8E2F8]"><Art name={ing.art} size={36} /></span>
          <span className="min-w-0 flex-1">
            <span className={cn('block truncate text-callout font-bold', l.done ? 'text-ink-3 line-through decoration-ink-3/50' : 'text-ink')}>{ing.name}</span>
            <span className="block truncate text-caption text-ink-3">{mine && users > 1 ? `本菜 ${fmtQty(mine.qty, l.unit)} · 整行 ${fmtQty(lineNeed(l), l.unit)}` : users > 1 ? `${users} 道菜共用` : recipeName(l.sources[0].recipeId)}</span>
            <span className="tnum block text-footnote font-black text-primary">{yuan(price(l))}</span>
          </span>
        </button>
        {l.done ? (
          <button onClick={() => mark(l, false)} className="press-soft flex h-11 items-center gap-1 px-1 text-caption font-bold text-primary"><Undo2 className="h-3.5 w-3.5" />移回待买</button>
        ) : (
          <div className="flex shrink-0 items-center rounded-full bg-[#EEEAF6] p-0.5">
            <button aria-label={`减少${ing.name}`} disabled={lineQty(l) - stepFor(l.unit) <= 0} onClick={() => setPlan(l.key, lineQty(l) - stepFor(l.unit))} className="press grid h-8 w-8 place-items-center rounded-full bg-card text-primary shadow-sm disabled:opacity-30">−</button>
            <span className="tnum min-w-[52px] text-center text-footnote font-bold text-ink">{fmtQty(lineQty(l), l.unit)}</span>
            <button aria-label={`增加${ing.name}`} onClick={() => setPlan(l.key, lineQty(l) + stepFor(l.unit))} className="press grid h-8 w-8 place-items-center rounded-full bg-card text-primary shadow-sm">+</button>
          </div>
        )}
      </div>
    )
  }

  return (
    <Page>
      <LargeTitle title="购物车" sub={`待买 ${todo.length} 项 · 已备齐 ${done.length} 项`} right={<>
        <button onClick={() => openSheet({ name: 'c02', params: { mode: 'manual' } })} className="press flex h-11 items-center gap-1 rounded-[16px] bg-card px-3.5 text-subhead font-bold text-primary shadow-card"><Plus className="h-4 w-4" strokeWidth={3} />添加</button>
        <div className="relative">
          <button aria-label="更多" aria-expanded={menu} onClick={() => setMenu((m) => !m)} className="press grid h-11 w-11 place-items-center rounded-[16px] bg-card shadow-card"><MoreHorizontal className="h-5 w-5" /></button>
          {menu && (<>
            <button className="fixed inset-0 z-20 cursor-default" aria-label="关闭菜单" onClick={() => setMenu(false)} />
            <div className="absolute right-0 top-12 z-30 w-52 animate-fade-up rounded-card bg-card p-1 shadow-float">
              <button disabled={!(status === 'todo' ? todo : done).length} onClick={() => { setMenu(false); setClear(true) }} className="press-soft flex h-12 w-full items-center gap-2 rounded-[14px] px-3 text-callout text-bad disabled:opacity-40"><Trash2 className="h-4 w-4" />清空整个{status === 'todo' ? '待买' : '已备齐'}分栏</button>
              <button onClick={() => { setMenu(false); navigator.clipboard?.writeText(todo.map((l) => `${INGREDIENTS[l.ing].name} ${fmtQty(lineQty(l), l.unit)}`).join('\n')).catch(() => {}); showToast({ msg: '待买清单已复制' }) }} className="press-soft flex h-12 w-full items-center gap-2 rounded-[14px] px-3 text-callout text-ink"><Copy className="h-4 w-4" />复制待买清单</button>
            </div>
          </>)}
        </div>
      </>} />

      {/* Summary band */}
      <div className="px-gutter">
        <div className="relative overflow-hidden rounded-panel bg-night p-5 text-white shadow-float">
          <Art name="basket" size={96} className="absolute -right-2 bottom-1 drop-shadow-2xl" />
          <div className="text-footnote font-bold text-white/60">本次采购</div>
          <div className="mt-0.5 font-display text-[30px] font-black leading-9">待买 <span className="text-sun">{todo.length}</span> 项</div>
          <div className="text-footnote text-white/70">已备齐 {done.length} / {cart.length} 项 · 预计还需 {yuan(Math.round(todoCost * 10) / 10)}</div>
          <div className="mt-3 h-1.5 w-[58%] overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-sun transition-all duration-500" style={{ width: `${cart.length ? (done.length / cart.length) * 100 : 0}%` }} /></div>
          <button onClick={() => { set({ status: 'todo' }); listRef.current?.scrollIntoView({ behavior: 'smooth' }) }} className="press-soft mt-2 flex h-9 items-center gap-1 text-footnote font-bold text-sun">看待买<ArrowRight className="h-4 w-4" /></button>
        </div>
      </div>

      {/* Category bar */}
      <div className="grid grid-cols-5 gap-2 px-gutter pt-4">
        {CATS.map((c) => {
          const n = (status === 'todo' ? todo : done).filter((l) => c.k === '全部' || cartCat(INGREDIENTS[l.ing].group) === c.k).length
          const on = cat === c.k
          return (
            <button key={c.k} onClick={() => set({ cat: c.k })} aria-pressed={on} className={cn('press flex flex-col items-center gap-1 rounded-inner py-2 transition-all duration-300', on ? 'bg-violet-soft ring-2 ring-primary' : 'bg-card shadow-card')}>
              <Art name={c.art} size={28} /><span className={cn('text-caption', on ? 'font-bold text-primary' : 'text-ink-2')}>{c.k}<span className="tnum ml-0.5 text-ink-3">{n}</span></span>
            </button>
          )
        })}
      </div>

      {/* Per-recipe prep */}
      {!!recipes.length && (
        <section className="pt-5">
          <div className="flex items-end justify-between px-gutter pb-2.5"><h2 className="text-title-2 text-ink">按食谱准备</h2><button onClick={() => setSrcOpen(true)} className="press-soft flex h-9 items-center text-footnote font-bold text-primary">查看全部来源<ChevronRight className="h-4 w-4" /></button></div>
          <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-gutter pb-1">
            {recipes.map((rid) => {
              const p = recipeProgress(cart, rid), r = RECIPE[rid]
              return (
                <button key={rid} onClick={() => push('C05', { recipeId: rid })} className="press flex h-[84px] w-[169px] shrink-0 items-center gap-2.5 rounded-card bg-card p-2.5 text-left shadow-card">
                  <Dish art={r.art} bg="soft" className="h-12 w-12 shrink-0" rounded="rounded-thumb" steam={false} />
                  <span className="min-w-0 flex-1"><span className="block truncate text-subhead font-bold text-ink">{r.name}</span>
                    <span className={cn('tnum block text-caption font-bold', p.done === p.total ? 'text-ok' : 'text-ink-3')}>{p.done}/{p.total} 项备齐</span>
                    <span className="mt-1 block h-1 overflow-hidden rounded-full bg-violet-soft"><span className="block h-full rounded-full bg-primary transition-all" style={{ width: `${(p.done / p.total) * 100}%` }} /></span></span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-ink-3" />
                </button>
              )
            })}
          </div>
          {ready && (
            <div className="px-gutter pt-2.5">
              <button onClick={() => push('C05', { recipeId: ready.r })} className="press flex h-14 w-full items-center gap-3 rounded-card bg-ok-soft px-4 text-left">
                <PackageCheck className="h-5 w-5 text-ok" /><span className="flex-1 text-callout font-bold text-ok">{RECIPE[ready.r].name} · 材料已标备齐</span><span className="text-footnote font-bold text-ok">去核对</span><ChevronRight className="h-4 w-4 text-ok" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* Detail list */}
      <section ref={listRef} className="px-gutter pt-5">
        <h2 className="text-title-2 text-ink">采购明细</h2>
        <div className="mt-2.5 flex items-center gap-2">
          <Segmented className="flex-1" value={status} onChange={(v) => set({ status: v })} options={[{ value: 'todo', label: `待买 ${todo.length}` }, { value: 'done', label: `已备齐 ${done.length}` }]} />
          <div className="relative">
            <select value={source} onChange={(e) => set({ source: e.target.value })} aria-label="来源" className="h-10 max-w-[130px] appearance-none truncate rounded-full border border-line bg-card pl-3 pr-8 text-footnote font-bold text-ink">
              <option value="all">全部来源</option>{recipes.map((r) => <option key={r} value={r}>{RECIPE[r].name}</option>)}{hasManual && <option value="manual">手动添加</option>}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-3 h-4 w-4 text-ink-3" />
          </div>
        </div>
        {source !== 'all' && <p className="mt-2 text-caption text-ink-3">只看「{source === 'manual' ? '手动添加' : RECIPE[source].name}」的 {visible.length} 条 · 共用食材显示整行数量</p>}
        {visible.length ? groups.map((g) => (
          <div key={g} className="mt-3">
            <div className="pb-1 text-caption font-bold text-ink-3">{g}</div>
            <div className="rounded-card bg-card px-3 shadow-card">{visible.filter((l) => cartCat(INGREDIENTS[l.ing].group) === g).map((l) => <Row key={l.key} l={l} />)}</div>
          </div>
        )) : status === 'todo' && !todo.length ? (
          <Empty art="check-mark-button" title="待买已清" text="所有食材都已标记备齐，开做前记得核对实物">
            <button onClick={() => useApp.getState().switchTab('recipes')} className="press h-10 rounded-full bg-violet-soft px-4 text-footnote font-bold text-primary">去找食谱</button>
            <button onClick={() => openSheet({ name: 'c02', params: { mode: 'manual' } })} className="press h-10 rounded-full border border-line bg-card px-4 text-footnote font-bold text-ink-2">手动添加</button>
          </Empty>
        ) : (
          <Empty art="basket" title={status === 'done' && !done.length ? '还没有已备齐的食材' : '这个条件下没有食材'} text={status === 'done' && !done.length ? '在待买里勾选左侧方框即可标记备齐' : undefined}>
            {(source !== 'all' || cat !== '全部') && <button onClick={() => set({ source: 'all', cat: '全部' })} className="press h-10 rounded-full bg-violet-soft px-4 text-footnote font-bold text-primary">清除来源筛选</button>}
          </Empty>
        )}

        {/* Order summary (Flavoro "Your Order") */}
        {!!cart.length && (
          <div className="mt-4 rounded-panel bg-card p-4 shadow-card">
            <div className="flex justify-between py-1 text-subhead text-ink-2"><span>待买预计</span><span className="tnum font-bold text-ink">{yuan(Math.round(todoCost * 10) / 10)}</span></div>
            <div className="flex justify-between py-1 text-subhead text-ink-2"><span>已备齐（已采购）</span><span className="tnum font-bold text-ink">{yuan(Math.round(doneCost * 10) / 10)}</span></div>
            <div className="flex justify-between py-1 text-subhead text-ink-2"><span>本周食材预算</span><span className="tnum font-bold text-ok">剩 {yuan(Math.round((150 - todoCost - doneCost) * 10) / 10)} / ¥150</span></div>
            <div className="mt-1 flex items-baseline justify-between border-t border-line pt-2"><span className="text-headline text-ink">合计</span><span className="tnum font-display text-title-1 text-primary">{yuan(Math.round((todoCost + doneCost) * 10) / 10)}</span></div>
            <p className="text-caption text-ink-3">杭州参考价 · 2026 年 11 月 · 实际以市场为准</p>
            <Button className="mt-3 w-full" disabled={!todo.length} onClick={() => setCheckout(true)}>{todo.length ? `去采购 · ${todo.length} 项 ${yuan(Math.round(todoCost * 10) / 10)}` : '待买已清'}</Button>
          </div>
        )}
      </section>

      <ConfirmDialog open={clear} onOpenChange={setClear} title={`清空${status === 'todo' ? '待买' : '已备齐'}清单？`} destructive confirmText="清空"
        description={`整个分栏 · ${(status === 'todo' ? todo : done).length} 项${source !== 'all' ? '（不只当前来源）' : ''}：${(status === 'todo' ? todo : done).slice(0, 3).map((l) => INGREDIENTS[l.ing].name).join('、')}${(status === 'todo' ? todo : done).length > 3 ? ' 等' : ''}。不会删除做过记录。`}
        onConfirm={() => { const before = cart; setCart(cart.filter((l) => (status === 'todo' ? l.done : !l.done))); setClear(false); showToast({ msg: '已清空分栏', undo: () => setCart(before) }) }} />
      <ConfirmDialog open={!!shared} onOpenChange={(o) => !o && setShared(null)} title={shared ? `${INGREDIENTS[shared.ing].name}供 ${shared.sources.filter((s) => s.recipeId).length} 道菜使用` : ''}
        description={shared ? `标记后将更新：${shared.sources.filter((s) => s.recipeId).map((s) => `${RECIPE[s.recipeId!].name} ${fmtQty(s.qty, shared.unit)}`).join('、')}` : ''} confirmText="标记整行备齐"
        onConfirm={() => { if (shared) mark(shared, true, true); setShared(null) }} />
      <Sheet open={srcOpen} onOpenChange={setSrcOpen}>
        {srcOpen && <SheetContent title="全部来源" description="选择后只筛选明细，摘要仍按全清单统计">
          <div className="rounded-card bg-card px-3 shadow-card">
            {[{ id: 'all', name: '全部来源', n: cart.length }, ...recipes.map((r) => ({ id: r, name: RECIPE[r].name, n: recipeProgress(cart, r).total })), ...(hasManual ? [{ id: 'manual', name: '手动添加', n: cart.filter((l) => l.sources.some((s) => !s.recipeId)).length }] : [])].map((s) => (
              <button key={s.id} onClick={() => { set({ source: s.id }); setSrcOpen(false) }} className="press-soft flex h-[56px] w-full items-center border-b border-line text-left last:border-0">
                <span className="flex-1 text-callout font-bold text-ink">{s.name}</span><span className="text-footnote text-ink-3">{s.n} 项</span>{source === s.id && <span className="ml-2 text-primary">✓</span>}
              </button>
            ))}
          </div>
        </SheetContent>}
      </Sheet>
      <Sheet open={checkout} onOpenChange={setCheckout}>
        {checkout && <SheetContent title="去采购" description="边买边勾，买到的会移到已备齐" footer={<Button className="w-full" onClick={() => { const before = cart; setDone(todo.map((l) => l.key), true); setCheckout(false); showToast({ msg: `${todo.length} 项已标备齐`, undo: () => setCart(before) }) }}>全部买到了 · 标记备齐</Button>}>
          <div className="rounded-card bg-card px-3 shadow-card">
            {todo.map((l) => (
              <label key={l.key} className="flex min-h-[56px] items-center gap-2 border-b border-line last:border-0">
                <Checkbox tone="ok" checked={l.done} onCheckedChange={(v) => setDone([l.key], !!v)} className="-ml-2" /><Art name={INGREDIENTS[l.ing].art} size={28} />
                <span className="flex-1 text-callout font-bold text-ink">{INGREDIENTS[l.ing].name}</span><span className="tnum text-callout font-bold text-ink">{fmtQty(lineQty(l), l.unit)}</span><span className="tnum w-14 text-right text-footnote text-primary">{yuan(price(l))}</span>
              </label>
            ))}
          </div>
          <div className="mt-3 flex justify-between px-1 text-headline"><span>预计花费</span><span className="tnum text-primary">{yuan(Math.round(todoCost * 10) / 10)}</span></div>
          <p className="mt-1 px-1 text-caption text-ink-3">在线下单与配送将在后续版本提供</p>
        </SheetContent>}
      </Sheet>
    </Page>
  )
}
