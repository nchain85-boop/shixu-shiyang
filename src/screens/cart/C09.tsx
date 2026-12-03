import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { MapPin, Truck, MessageCircle, Check } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/dialog'
import { RatingStars } from '@/components/ds'
import { useApp } from '@/store/app'
import { INGREDIENTS } from '@/data/ingredients'
import { orderTotal, maskTel, type Order } from '@/data/orders'
import { fmtQty } from '@/lib/cart'
import { cn, yuan } from '@/lib/utils'
import { STATUS_LABEL, STATUS_TONE, DemoNote } from './shop'

/** Add an order's items back to the shopping list (real cart action, manual source). */
export function buyAgain(o: Order) {
  const st = useApp.getState()
  st.upsertSources(o.items.map((x) => ({ ing: x.ing, unit: x.unit, qty: x.qty, recipeId: null, serves: 2 })))
  st.showToast({ msg: trf("已把 {0} 件商品加入购物车", o.items.length), action: { label: tr("去看看"), run: () => { st.switchTab('cart'); st.popToRoot('cart') } } })
}

/** C09 订单详情: items, address, logistics, and the action for the order's status (all simulated). */
export default function C09({ id, confirm: c0, review: r0 }: { id: string; confirm?: boolean; review?: boolean }) {
  const o = useApp((s) => s.orders.find((x) => x.id === id))
  const addr = useApp((s) => s.addresses.find((a) => a.id === o?.addressId))
  const push = useApp((s) => s.push)
  const [confirm, setConfirm] = React.useState(!!c0)
  const [cancel, setCancel] = React.useState(false)
  const [stars, setStars] = React.useState(5)
  const [text, setText] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const reviewRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => { if (r0) window.setTimeout(() => reviewRef.current?.scrollIntoView({ behavior: 'smooth' }), 300) }, [r0])
  if (!o) return <Page tabBar={false}><NavBar title={tr("订单详情")} /><p className="px-gutter py-12 text-center text-subhead text-ink-3">{tr("订单不存在")}</p></Page>
  const st = useApp.getState()
  const submit = () => {
    if (busy) return
    setBusy(true)
    window.setTimeout(() => { st.submitReview(o.id, { stars, text: text.trim() || tr("（未填写文字）"), at: new Date().toISOString().slice(0, 10) }); st.showToast({ msg: tr("评价已提交（本地）") }); setBusy(false) }, 500)
  }
  const bottom = o.status === 'ship' ? (
    <div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={() => setCancel(true)}>{tr("取消订单")}</Button><Button className="flex-1" onClick={() => { st.remindShip(o.id); st.showToast({ msg: tr("已提醒商家发货（模拟）") }) }}>{o.remindedAt ? tr("再次提醒") : tr("提醒发货")}</Button></div>
  ) : o.status === 'receive' ? (
    <div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={() => push('C10', { orderId: o.id })}>{tr("联系客服")}</Button><Button className="flex-1" onClick={() => setConfirm(true)}>{tr("确认收货")}</Button></div>
  ) : o.status === 'done' || o.status === 'cancelled' ? (
    <div className="flex gap-2">{o.status === 'done' && <Button variant="outline" className="flex-1" onClick={() => push('C11', { orderId: o.id })}>{tr("申请售后")}</Button>}<Button className="flex-1" onClick={() => buyAgain(o)}>{tr("再次购买")}</Button></div>
  ) : undefined
  return (
    <Page tabBar={false} bottom={bottom}>
      <NavBar title={tr("订单详情")} subtitle={o.no} />
      <div className="space-y-3 px-gutter">
        <div className="flex items-center justify-between rounded-panel bg-card p-4 shadow-card">
          <span className={cn('rounded-full px-3 py-1 text-subhead font-semibold', STATUS_TONE[o.status])}>{tr(STATUS_LABEL[o.status])}</span>
          <span className="tnum text-footnote text-ink-3">{o.date}</span>
        </div>
        <section className="rounded-panel bg-card p-4 shadow-card">
          <h2 className="flex items-center gap-1.5 text-headline text-ink"><MapPin className="h-4 w-4" aria-hidden />{tr("收货地址")}</h2>
          {addr ? <p className="mt-2 text-subhead text-ink-2"><b className="text-ink">{addr.name}</b> <span className="tnum">{maskTel(addr.phone)}</span><br />{addr.region} {addr.detail}</p>
            : <p className="mt-2 text-subhead text-ink-3">{tr("下单时的地址已删除")}</p>}
        </section>
        <section className="rounded-panel bg-card px-4 pb-2 pt-4 shadow-card">
          <h2 className="text-headline text-ink">{trf("商品 · {0} 件", o.items.length)}</h2>
          <ul className="mt-1">
            {o.items.map((x) => (
              <li key={x.ing} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
                <span className="h-12 w-12 shrink-0 overflow-hidden rounded-thumb bg-fill">{INGREDIENTS[x.ing]?.photo && <img src={INGREDIENTS[x.ing].photo} alt="" className="food-grade h-full w-full object-cover" />}</span>
                <span className="min-w-0 flex-1"><span className="block text-subhead font-semibold text-ink">{INGREDIENTS[x.ing]?.name}</span><span className="tnum block text-caption text-ink-3">{fmtQty(x.qty, x.unit)}</span></span>
                <span className="tnum text-subhead text-ink">{yuan(x.price)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t border-line py-3 text-headline"><span>{tr("合计")}</span><span className="tnum">{yuan(orderTotal(o))}</span></div>
        </section>
        <section className="rounded-panel bg-card p-4 shadow-card">
          <h2 className="flex items-center gap-1.5 text-headline text-ink"><Truck className="h-4 w-4" aria-hidden />{tr("物流进度（模拟）")}</h2>
          <ol className="mt-3 space-y-3">
            {o.track.map((e, i) => (
              <li key={e.t + i} className="flex gap-3">
                <span className="flex flex-col items-center"><span className={cn('mt-1 h-2.5 w-2.5 rounded-full', i === 0 ? 'bg-action-pressed' : 'bg-muted')} />{i < o.track.length - 1 && <span className="mt-1 w-px flex-1 bg-line" />}</span>
                <span className="pb-1"><span className={cn('block text-subhead', i === 0 ? 'font-semibold text-ink' : 'text-ink-2')}>{e.text}</span><span className="tnum text-caption text-ink-3">{e.t}</span></span>
              </li>
            ))}
          </ol>
        </section>
        {o.status === 'review' && (
          <section ref={reviewRef} className="rounded-panel bg-card p-4 shadow-card">
            <h2 className="text-headline text-ink">{tr("评价这笔订单")}</h2>
            <div className="mt-1 -ml-3"><RatingStars value={stars} size={26} onChange={setStars} label={tr("评分")} /></div>
            <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, 200))} rows={3} placeholder={tr("说说食材新鲜度、包装和配送（选填）")} className="mt-2 w-full rounded-input border border-line bg-bg p-3 text-callout text-ink outline-none focus:border-action-pressed" />
            <Button className="mt-3 w-full" loading={busy} onClick={submit}>{tr("提交评价")}</Button>
          </section>
        )}
        {o.review && (
          <section className="rounded-panel bg-card p-4 shadow-card">
            <h2 className="flex items-center gap-1.5 text-headline text-ink"><Check className="h-4 w-4 text-ok" aria-hidden />{tr("我的评价")}</h2>
            <div className="mt-2"><RatingStars value={o.review.stars} size={18} /></div>
            <p className="mt-1.5 text-subhead text-ink-2">{o.review.text}</p>
            <p className="tnum mt-1 text-caption text-ink-3">{o.review.at}</p>
          </section>
        )}
        <button onClick={() => push('C10', { orderId: o.id })} className="press-soft flex h-12 w-full items-center justify-center gap-1.5 rounded-panel bg-card text-subhead font-semibold text-ink shadow-card"><MessageCircle className="h-4 w-4" aria-hidden />{tr("就这笔订单联系客服")}</button>
        <DemoNote />
      </div>
      <ConfirmDialog open={confirm && o.status === 'receive'} onOpenChange={setConfirm} title={tr("确认已收到商品？")} description={tr("确认后订单进入「待评价」。演示环境不会真实结算。")} confirmText={tr("确认收货")}
        onConfirm={() => { st.confirmReceipt(o.id); setConfirm(false); st.showToast({ msg: tr("已确认收货，去评价一下吧") }) }} />
      <ConfirmDialog open={cancel} onOpenChange={setCancel} title={tr("取消这笔订单？")} description={tr("演示订单取消后不可恢复，不涉及真实退款。")} confirmText={tr("取消订单")} cancelText={tr("再想想")} destructive
        onConfirm={() => { st.cancelOrder(o.id); setCancel(false); st.showToast({ msg: tr("订单已取消") }) }} />
    </Page>
  )
}
