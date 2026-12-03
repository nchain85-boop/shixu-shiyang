import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { Info } from 'lucide-react'
import { INGREDIENTS } from '@/data/ingredients'
import { orderTotal, type Order, type OrderStatus } from '@/data/orders'
import { useApp } from '@/store/app'
import { cn, yuan } from '@/lib/utils'

/** Shared pieces for the V2 shop pages (orders, after-sales, support). All data is local demo data. */
export const STATUS_LABEL: Record<OrderStatus, string> = { ship: '待发货', receive: '待收货', review: '待评价', done: '已完成', cancelled: '已取消' }
export const STATUS_TONE: Record<OrderStatus, string> = {
  ship: 'bg-action-soft text-on-action', receive: 'bg-violet-soft text-violet-ink', review: 'bg-action-soft text-on-action', done: 'bg-ok-soft text-ok', cancelled: 'bg-fill text-ink-3',
}

/** Badge counts, all derived from the one order / after-sales model (never stored separately). */
export function useShopCounts() {
  const orders = useApp((s) => s.orders)
  const afterSales = useApp((s) => s.afterSales)
  return {
    ship: orders.filter((o) => o.status === 'ship').length,
    receive: orders.filter((o) => o.status === 'receive').length,
    review: orders.filter((o) => o.status === 'review').length,
    afterSale: afterSales.filter((a) => a.status !== 'done').length,
  }
}

export function DemoNote({ children }: { children?: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-input bg-fill px-3 py-2.5 text-footnote text-ink-2">
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>{children ?? tr("演示环境：订单、物流、退款和客服均为本地模拟数据，不会产生真实支付、配送或退款。")}</span>
    </p>
  )
}

export function Thumbs({ o, size = 48 }: { o: Order; size?: number }) {
  return (
    <span className="flex gap-1.5">
      {o.items.slice(0, 4).map((x) => (
        <span key={x.ing} className="relative overflow-hidden rounded-thumb bg-fill" style={{ width: size, height: size }}>
          {INGREDIENTS[x.ing]?.photo && <img src={INGREDIENTS[x.ing].photo} alt="" className="food-grade h-full w-full object-cover" />}
        </span>
      ))}
    </span>
  )
}

/** One order as a card: date, number, thumbnails, names, total, status; the whole card opens the detail. */
export function OrderCard({ o, actions }: { o: Order; actions?: React.ReactNode }) {
  const push = useApp((s) => s.push)
  return (
    <article className="rounded-panel bg-card p-4 shadow-card">
      <button onClick={() => push('C09', { id: o.id })} className="press-soft block w-full text-left">
        <span className="flex items-center justify-between gap-2">
          <span className="tnum text-footnote text-ink-3">{o.date} · {o.no}</span>
          <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-caption font-semibold', STATUS_TONE[o.status])}>{tr(STATUS_LABEL[o.status])}</span>
        </span>
        <span className="mt-3 flex items-center gap-3">
          <Thumbs o={o} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-subhead font-semibold text-ink">{o.items.map((x) => INGREDIENTS[x.ing]?.name).join('、')}</span>
            <span className="tnum block text-caption text-ink-3">{trf("共 {0} 件", o.items.length)}</span>
          </span>
          <span className="tnum shrink-0 text-headline text-ink">{yuan(orderTotal(o))}</span>
        </span>
      </button>
      {actions && <div className="mt-3 flex justify-end gap-2 border-t border-line pt-3">{actions}</div>}
    </article>
  )
}

/** Small pill buttons used inside order cards. */
export function Pill({ children, onClick, primary, danger }: { children: React.ReactNode; onClick: () => void; primary?: boolean; danger?: boolean }) {
  return (
    <button onClick={onClick} className={cn('press flex h-11 items-center rounded-full px-4 text-footnote font-semibold',
      primary ? 'bg-action text-on-action' : danger ? 'border border-line text-bad' : 'border border-line bg-card text-ink')}>{children}</button>
  )
}
