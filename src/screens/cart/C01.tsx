import { tr, trf, sep, isEn } from '@/lib/i18n'
import * as React from 'react'
import { Plus, ChevronRight, ChevronDown, Undo2, Trash2, Copy, PackageCheck, MapPin, Users } from 'lucide-react'
import { DemoNotice } from '@/components/v2'
import { Page, LargeTitle, Empty, PillLink } from '@/components/shell'
import { Checkbox } from '@/components/ui/checkbox'
import { Segmented } from '@/components/ui/segmented'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/dialog'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Art, Dish, IngImg } from '@/art'
import { useApp } from '@/store/app'
import { useCartUi } from './ui'
import { INGREDIENTS, cartCat } from '@/data/ingredients'
import { RECIPE } from '@/data/recipes'
import { lineNeed, lineQty, fmtQty, linePrice, stepFor, recipeName, type CartLine } from '@/lib/cart'
import { photoFor } from '@/data/photos'
import { cn, yuan } from '@/lib/utils'
import { maskTel } from '@/data/orders'

const r1 = (n: number) => Math.round(n * 10) / 10

/** Category tabs: the owner's ingredient photos (全部 keeps the brand basket). */
const CATS = [{ k: '全部', pic: '' }, { k: '蔬果', pic: 'i:tomato' }, { k: '蛋豆', pic: 'i:egg' }, { k: '肉禽', pic: 'i:chicken' }, { k: '调味', pic: 'i:soy-sauce' }]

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
  const addr = useApp((s) => s.addresses.find((a) => a.id === s.currentAddressId))
  const [menu, setMenu] = React.useState(false)
  const [clear, setClear] = React.useState(false)
  const [shared, setShared] = React.useState<CartLine | null>(null)
  const [srcOpen, setSrcOpen] = React.useState(false)
  const [checkout, setCheckout] = React.useState(false)
  const listRef = React.useRef<HTMLDivElement>(null)
  const placeOrder = useApp((s) => s.placeOrder)

  // v2 · F07/E7: three states — 待买, 配送中 (ordered, not here yet), 已备齐 (at home)
  const todo = cart.filter((l) => !l.done && !l.ordered), ordered = cart.filter((l) => !l.done && !!l.ordered), done = cart.filter((l) => l.done)
  const arrive = useApp((s) => s.arrive)
  const [share, setShare] = React.useState(false)
  const list = status === 'todo' ? todo : status === 'ordered' ? ordered : done
  const recipes = Array.from(new Set(cart.flatMap((l) => l.sources.map((s) => s.recipeId)).filter(Boolean))) as string[]
  const hasManual = cart.some((l) => l.sources.some((s) => !s.recipeId))
  const price = (l: CartLine) => linePrice(l.ing, lineQty(l), l.unit)
  const todoCost = todo.reduce((s, l) => s + price(l), 0)
  const visible = list
    .filter((l) => cat === '全部' || cartCat(INGREDIENTS[l.ing].group) === cat)
    .filter((l) => source === 'all' || l.sources.some((s) => (s.recipeId ?? 'manual') === source))
  // Checkout: the to-buy lines become one 待发货 order (lines move to 已备齐); the order lives in 我的 › 我的订单
  const submit = () => {
    const id = placeOrder(todo.map((l) => ({ key: l.key, ing: l.ing, qty: lineQty(l), unit: l.unit, price: price(l) })))
    setCheckout(false)
    showToast({ msg: trf("订单已提交 · {0} 项到货前显示为「配送中」", todo.length), action: { label: tr("查看订单"), run: () => { const st = useApp.getState(); st.switchTab('me'); st.popToRoot('me'); useApp.getState().push('C09', { id }) } } })
  }
  const boughtOffline = () => { const before = cart; setDone(todo.map((l) => l.key), true); setCheckout(false); showToast({ msg: trf("{0} 项已标为买到", todo.length), undo: () => setCart(before) }) }
  const groups = Array.from(new Set(visible.map((l) => cartCat(INGREDIENTS[l.ing].group))))
  const ready = recipes.map((r) => ({ r, ...recipeProgress(cart, r) })).filter((x) => x.total && x.done === x.total).sort((a, b) => Math.max(...b.lines.map((l) => l.at)) - Math.max(...a.lines.map((l) => l.at)))[0]

  const mark = (l: CartLine, v: boolean, confirmed = false) => {
    const users = l.sources.filter((s) => s.recipeId)
    if (v && source !== 'all' && users.length > 1 && !confirmed) { setShared(l); return }
    const before = cart
    setDone([l.key], v)
    showToast({ msg: v ? trf("{0}已买到", INGREDIENTS[l.ing].name) : trf("{0}已移回待买", INGREDIENTS[l.ing].name), undo: () => setCart(before) })
  }
  const Row = ({ l }: { l: CartLine }) => {
    const ing = INGREDIENTS[l.ing]
    const users = l.sources.filter((s) => s.recipeId).length
    const mine = source !== 'all' ? l.sources.find((s) => (s.recipeId ?? 'manual') === source) : null
    return (
      <div className="flex items-center gap-2 border-b border-line py-2 last:border-0">
        <button onClick={() => push('C03', { lineKey: l.key })} className="press-soft flex min-w-0 flex-1 items-center gap-3 text-left max-[360px]:gap-2">
          <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-thumb bg-fill max-[360px]:h-10 max-[360px]:w-10"><IngImg ing={ing} size={56} className="max-[360px]:!h-10 max-[360px]:!w-10" /></span>
          <span className="min-w-0 flex-1">
            <span className={cn('block text-callout font-bold', isEn() ? 'line-clamp-2' : 'truncate', l.done ? 'text-ink-3 line-through decoration-ink-3/50' : 'text-ink')}>{ing.name}</span>
            {l.ordered && !l.done && <span className="block text-caption font-semibold text-ink-2">{tr("已下单 · 配送中（模拟）")}</span>}
            <span className="block truncate text-caption text-ink-3">{mine && users > 1 ? trf("本菜 {0} · 整行 {1}", fmtQty(mine.qty, l.unit), fmtQty(lineNeed(l), l.unit)) : users > 1 ? trf("{0} 道菜共用", users) : recipeName(l.sources[0].recipeId)}</span>
            <span className="tnum block text-footnote font-bold text-primary">{yuan(price(l))}</span>
          </span>
        </button>
        {l.ordered && !l.done ? (
          <button onClick={() => { const before = cart; arrive([l.key]); showToast({ msg: trf("{0}已到货", ing.name), undo: () => setCart(before) }) }} className="press flex h-11 shrink-0 items-center gap-1 rounded-full border border-line px-3 text-caption font-bold text-ink"><PackageCheck className="h-3.5 w-3.5" aria-hidden />{tr("到了")}</button>
        ) : l.done ? (
          <button onClick={() => mark(l, false)} className="press-soft flex h-11 items-center gap-1 px-1 text-caption font-bold text-primary"><Undo2 className="h-3.5 w-3.5" />{tr("移回待买")}</button>
        ) : (
          <div className="flex shrink-0 items-center rounded-full bg-fill p-0.5">
            <button aria-label={trf("减少{0}", ing.name)} disabled={lineQty(l) - stepFor(l.unit) <= 0} onClick={() => setPlan(l.key, lineQty(l) - stepFor(l.unit))} className="press grid h-8 w-8 place-items-center rounded-full bg-card text-primary shadow-sm disabled:opacity-30">−</button>
            <span className="tnum min-w-[52px] text-center text-footnote font-bold text-ink max-[360px]:min-w-[40px]">{fmtQty(lineQty(l), l.unit)}</span>
            <button aria-label={trf("增加{0}", ing.name)} onClick={() => setPlan(l.key, lineQty(l) + stepFor(l.unit))} className="press grid h-8 w-8 place-items-center rounded-full bg-card text-primary shadow-sm">+</button>
          </div>
        )}
        {!l.ordered && <Checkbox tone="ok" checked={l.done} onCheckedChange={(v) => mark(l, !!v)} aria-label={trf("{0}{1}", ing.name, l.done ? tr("移回待买") : tr("标为已买到"))} className="-mr-2" />}
      </div>
    )
  }

  return (
    <Page>
      <LargeTitle title={tr("购物车")} titleClassName="text-title-1" sub={ordered.length ? trf("待买 {0} · 配送中 {1} · 已备齐 {2}", todo.length, ordered.length, done.length) : trf("待买 {0} 项 · 已备齐 {1} 项", todo.length, done.length)} right={<>
        <button onClick={() => setShare(true)} aria-label={tr("与家人共享清单")} className="press grid h-11 w-11 place-items-center rounded-full text-ink-2"><Users className="h-5 w-5" aria-hidden /></button>
        <button onClick={() => openSheet({ name: 'c02', params: { mode: 'manual' } })} className="press flex h-9 items-center gap-1 rounded-full bg-action px-3 text-footnote font-semibold text-on-action shadow-cta"><Plus className="h-3.5 w-3.5" strokeWidth={3} />{tr("添加")}</button>
      </>} />

      <div className="px-gutter pt-3 empty:hidden"><DemoNotice /></div>
      {/* Category bar */}
      <div className="grid grid-cols-5 gap-2 px-gutter pt-4">
        {CATS.map((c) => {
          const n = list.filter((l) => c.k === '全部' || cartCat(INGREDIENTS[l.ing].group) === c.k).length
          const on = cat === c.k
          return (
            <button key={c.k} onClick={() => set({ cat: c.k })} aria-pressed={on} className={cn('press flex flex-col items-center gap-1 rounded-inner py-2 transition-all duration-300', on ? 'bg-card ring-2 ring-ink' : 'bg-card shadow-card')}>
              {c.pic ? <img src={photoFor(c.pic)} alt="" width={28} height={28} loading="lazy" className="h-7 w-7 rounded-full object-cover" /> : <Art name="basket" size={28} />}<span className={cn('text-caption', on ? 'font-semibold text-ink' : 'text-ink-2')}>{tr(c.k)}<span className="tnum ml-0.5 text-ink-3">{n}</span></span>
            </button>
          )
        })}
      </div>

      {/* Per-recipe prep */}
      {!!recipes.length && (
        <section className="pt-5">
          <div className="flex items-start justify-between px-gutter pb-2.5"><h2 className="text-title-2 text-ink">{tr("按食谱准备")}</h2><PillLink onClick={() => setSrcOpen(true)}>{tr("查看全部来源")}</PillLink></div>
          <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-gutter pb-1">
            {recipes.map((rid) => {
              const p = recipeProgress(cart, rid), r = RECIPE[rid]
              return (
                <button key={rid} onClick={() => push('C05', { recipeId: rid })} className="press flex h-[84px] w-[169px] shrink-0 items-center gap-2.5 rounded-card bg-card p-2.5 text-left shadow-card">
                  <Dish art={r.art} bg="soft" className="h-12 w-12 shrink-0" rounded="rounded-thumb" steam={false} />
                  <span className="min-w-0 flex-1"><span className={cn("block text-subhead font-bold leading-[18px] text-ink", isEn() ? "line-clamp-2" : "truncate")}>{r.name}</span>
                    <span className={cn('tnum block text-caption font-bold', p.done === p.total ? 'text-ok' : 'text-ink-3')}>{trf("{0}/{1} 项备齐", p.done, p.total)}</span>
                    <span className="mt-1 block h-1 overflow-hidden rounded-full bg-violet-soft"><span className="block h-full rounded-full bg-action transition-all" style={{ width: `${(p.done / p.total) * 100}%` }} /></span></span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-ink-3" />
                </button>
              )
            })}
          </div>
          {ready && (
            <div className="px-gutter pt-2.5">
              <button onClick={() => push('C05', { recipeId: ready.r })} className="press flex h-14 w-full items-center gap-3 rounded-card bg-ok-soft px-4 text-left">
                <PackageCheck className="h-5 w-5 text-ok" /><span className="flex-1 text-callout font-bold text-ok">{trf("{0} · 材料都买到了", RECIPE[ready.r].name)}</span><span className="text-footnote font-bold text-ok">{tr("去核对")}</span><ChevronRight className="h-4 w-4 text-ok" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* Detail list */}
      <section ref={listRef} className="px-gutter pt-5">
        <div className="flex items-center justify-between">
          <h2 className="text-title-2 text-ink">{tr("采购明细")}</h2>
          {/* Former ••• menu actions, kept */}
          <span className="flex">
            <button aria-label={tr("复制待买清单")} disabled={!todo.length} onClick={() => { navigator.clipboard?.writeText(todo.map((l) => `${INGREDIENTS[l.ing].name} ${fmtQty(lineQty(l), l.unit)}`).join('\n')).catch(() => {}); showToast({ msg: tr("待买清单已复制") }) }} className="press grid h-11 w-11 place-items-center rounded-full text-ink-2 disabled:opacity-40"><Copy className="h-[18px] w-[18px]" aria-hidden /></button>
            <button aria-label={trf("清空整个{0}分栏", status === 'todo' ? tr("待买") : status === 'ordered' ? tr("配送中") : tr("已备齐"))} disabled={!list.length} onClick={() => setClear(true)} className="press grid h-11 w-11 place-items-center rounded-full text-bad disabled:opacity-40"><Trash2 className="h-[18px] w-[18px]" aria-hidden /></button>
          </span>
        </div>
        <div className="mt-2.5 flex items-center gap-2">
          <Segmented className="flex-1" value={status} onChange={(v) => set({ status: v as 'todo' | 'ordered' | 'done' })} options={[{ value: 'todo', label: trf("待买 {0}", todo.length) }, ...(ordered.length || status === 'ordered' ? [{ value: 'ordered' as const, label: trf("配送中 {0}", ordered.length) }] : []), { value: 'done', label: trf("已备齐 {0}", done.length) }]} />
          <div className="relative">
            <select value={source} onChange={(e) => set({ source: e.target.value })} aria-label={tr("来源")} className="h-10 max-w-[130px] appearance-none truncate rounded-full border border-line bg-card pl-3 pr-8 text-footnote font-bold text-ink">
              <option value="all">{tr("全部来源")}</option>{recipes.map((r) => <option key={r} value={r}>{RECIPE[r].name}</option>)}{hasManual && <option value="manual">{tr("手动添加")}</option>}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-3 h-4 w-4 text-ink-3" />
          </div>
        </div>
        {source !== 'all' && <p className="mt-2 text-caption text-ink-3">{trf("只看「{0}」的 {1} 条 · 共用食材显示整行数量", source === 'manual' ? tr("手动添加") : RECIPE[source].name, visible.length)}</p>}
        {visible.length ? groups.map((g) => (
          <div key={g} className="mt-3">
            <div className="pb-1 text-caption font-bold text-ink-3">{tr(g)}</div>
            <div className="rounded-card bg-card px-3 shadow-card">{visible.filter((l) => cartCat(INGREDIENTS[l.ing].group) === g).map((l) => <React.Fragment key={l.key}>{Row({ l: l })}</React.Fragment>)}</div>
          </div>
        )) : status === 'todo' && !todo.length ? (
          <Empty art="check-mark-button" title={tr("待买已清")} text={tr("所有食材都已标记备齐，开做前记得核对实物")}>
            <button onClick={() => useApp.getState().switchTab('recipes')} className="press h-10 rounded-full bg-violet-soft px-4 text-footnote font-bold text-violet-ink">{tr("去找食谱")}</button>
            <button onClick={() => openSheet({ name: 'c02', params: { mode: 'manual' } })} className="press h-10 rounded-full border border-line bg-card px-4 text-footnote font-bold text-ink-2">{tr("手动添加")}</button>
          </Empty>
        ) : (
          <Empty art="basket" title={status === 'done' && !done.length ? tr("还没有已备齐的食材") : tr("这个条件下没有食材")} text={status === 'done' && !done.length ? tr("在待买里勾选左侧方框即可标记备齐") : undefined}>
            {(source !== 'all' || cat !== '全部') && <button onClick={() => set({ source: 'all', cat: '全部' })} className="press h-10 rounded-full bg-violet-soft px-4 text-footnote font-bold text-violet-ink">{tr("清除来源筛选")}</button>}
          </Empty>
        )}

        {/* Order summary (Flavoro "Your Order") */}
        {!!cart.length && (
          <div className="mt-4 rounded-panel bg-card p-4 shadow-card">
            <div className="flex justify-between py-1 text-subhead text-ink-2"><span>{trf("商品小计 · {0} 项", todo.length)}</span><span className="tnum font-bold text-ink">{yuan(r1(todoCost))}</span></div>
            <div className="flex justify-between py-1 text-subhead text-ink-2"><span>{tr("配送费")}</span><span className="font-bold text-ok">{tr("免运费（演示）")}</span></div>
            <div className="mt-1 flex items-baseline justify-between border-t border-line pt-2"><span className="text-headline text-ink">{tr("合计")}</span><span className="tnum font-display text-title-1 text-primary">{yuan(r1(todoCost))}</span></div>
            <p className="text-caption text-ink-3">{tr("只计算待买商品 · 杭州参考价 · 2026 年 11 月 · 实际以市场为准")}</p>
            <Button className="mt-3 w-full" disabled={!todo.length} onClick={() => setCheckout(true)}>{todo.length ? trf("去结算 · {0} 项 {1}", todo.length, yuan(r1(todoCost))) : tr("待买已清")}</Button>
          </div>
        )}
      </section>

      <ConfirmDialog open={clear} onOpenChange={setClear} title={trf("清空{0}清单？", status === 'todo' ? tr("待买") : status === 'ordered' ? tr("配送中") : tr("已备齐"))} destructive confirmText={tr("清空")}
        description={trf("整个分栏 · {0} 项{1}：{2}{3}。不会删除做过记录。", list.length, source !== 'all' ? tr("（不只当前来源）") : '', list.slice(0, 3).map((l) => INGREDIENTS[l.ing].name).join(sep()), list.length > 3 ? tr(" 等") : '')}
        onConfirm={() => { const before = cart; setCart(cart.filter((l) => !list.includes(l))); setClear(false); showToast({ msg: tr("已清空分栏"), undo: () => setCart(before) }) }} />
      <ConfirmDialog open={!!shared} onOpenChange={(o) => !o && setShared(null)} title={shared ? trf("{0}供 {1} 道菜使用", INGREDIENTS[shared.ing].name, shared.sources.filter((s) => s.recipeId).length) : ''}
        description={shared ? trf("标记后将更新：{0}", shared.sources.filter((s) => s.recipeId).map((s) => `${RECIPE[s.recipeId!].name} ${fmtQty(s.qty, shared.unit)}`).join(sep())) : ''} confirmText={tr("标记整行备齐")}
        onConfirm={() => { if (shared) mark(shared, true, true); setShared(null) }} />
      <Sheet open={srcOpen} onOpenChange={setSrcOpen}>
        {srcOpen && <SheetContent title={tr("全部来源")} description={tr("选择后只筛选明细，摘要仍按全清单统计")}>
          <div className="rounded-card bg-card px-3 shadow-card">
            {[{ id: 'all', name: tr("全部来源"), n: cart.length }, ...recipes.map((r) => ({ id: r, name: RECIPE[r].name, n: recipeProgress(cart, r).total })), ...(hasManual ? [{ id: 'manual', name: tr("手动添加"), n: cart.filter((l) => l.sources.some((s) => !s.recipeId)).length }] : [])].map((s) => (
              <button key={s.id} onClick={() => { set({ source: s.id }); setSrcOpen(false) }} className="press-soft flex h-[56px] w-full items-center border-b border-line text-left last:border-0">
                <span className="flex-1 text-callout font-bold text-ink">{s.name}</span><span className="text-footnote text-ink-3">{trf("{0} 项", s.n)}</span>{source === s.id && <span className="ml-2 text-primary">✓</span>}
              </button>
            ))}
          </div>
        </SheetContent>}
      </Sheet>
      <Sheet open={checkout} onOpenChange={setCheckout}>
        {checkout && <SheetContent title={tr("确认订单")} description={tr("核对地址和商品后提交，订单会出现在「我的 › 我的订单」")} footer={<>
          <Button className="w-full" disabled={!addr || !todo.length} onClick={submit}>{trf("提交订单 · {0}", yuan(r1(todoCost)))}</Button>
          <button onClick={boughtOffline} className="press-soft mt-1 h-11 w-full text-footnote font-semibold text-ink-2">{tr("已在线下买到 · 直接标为买到")}</button>
        </>}>
          <button onClick={() => { setCheckout(false); push('C06') }} className="press-soft flex w-full items-center gap-3 rounded-card bg-card p-3.5 text-left shadow-card" aria-label={addr ? trf("收货地址：{0}，更换", addr.region + addr.detail) : tr("添加收货地址")}>
            <MapPin className="h-5 w-5 shrink-0 text-ink" aria-hidden />
            {addr ? <span className="min-w-0 flex-1"><span className="block text-callout font-bold text-ink">{addr.name} <span className="tnum font-normal text-ink-3">{maskTel(addr.phone)}</span></span><span className="block truncate text-footnote text-ink-2">{addr.region} {addr.detail}</span></span>
              : <span className="flex-1 text-callout font-bold text-bad">{tr("请先添加收货地址")}</span>}
            <ChevronRight className="h-4 w-4 shrink-0 text-ink-3" aria-hidden />
          </button>
          <div className="mt-3 rounded-card bg-card px-3 shadow-card">
            {todo.map((l) => (
              <div key={l.key} className="flex min-h-[56px] items-center gap-2.5 border-b border-line last:border-0">
                <IngImg ing={INGREDIENTS[l.ing]} size={32} />
                <span className="min-w-0 flex-1 truncate text-callout font-bold text-ink">{INGREDIENTS[l.ing].name}</span><span className="tnum text-footnote text-ink-2">{fmtQty(lineQty(l), l.unit)}</span><span className="tnum w-16 text-right text-callout font-bold text-ink">{yuan(price(l))}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-between px-1 text-headline"><span>{tr("应付合计")}</span><span className="tnum text-primary">{yuan(r1(todoCost))}</span></div>
          <p className="mt-1 px-1 text-caption text-ink-3">{tr("演示环境：不会产生真实支付或配送")}</p>
        </SheetContent>}
      </Sheet>
      {/* v2 · T8 (demo): no server, so sharing is shown, not performed */}
      <Sheet open={share} onOpenChange={setShare}>
        {share && <SheetContent title={tr("与家人共享清单（示例）")} description={tr("演示功能：这个原型没有服务器，不会真的同步")}>
          <div className="rounded-card bg-card p-4 shadow-card">
            <p className="text-callout text-ink">{tr("正式版里，一个人买菜、另一个人做饭时，可以共用这份清单：谁买到就勾掉，另一边同步更新。")}</p>
            <p className="mt-2 text-footnote text-ink-3">{trf("当前清单：待买 {0} · 配送中 {1} · 已备齐 {2}", todo.length, ordered.length, done.length)}</p>
            <Button variant="outline" className="mt-3 w-full" onClick={() => { navigator.clipboard?.writeText(todo.map((l) => `${INGREDIENTS[l.ing].name} ${fmtQty(lineQty(l), l.unit)}`).join('\n')).catch(() => {}); setShare(false); showToast({ msg: tr("待买清单已复制，可以发给家人") }) }}><Copy className="h-4 w-4" />{tr("先复制清单发给家人")}</Button>
          </div>
        </SheetContent>}
      </Sheet>
    </Page>
  )
}
