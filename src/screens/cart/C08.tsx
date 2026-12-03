import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { Page, NavBar } from '@/components/shell'
import { useApp } from '@/store/app'
import { type Order, type OrderStatus } from '@/data/orders'
import { cn } from '@/lib/utils'
import { OrderCard, Pill, DemoNote, useShopCounts } from './shop'
import { buyAgain } from './C09'

type Tab = 'all' | 'ship' | 'receive' | 'review' | 'done'
const TABS: [Tab, string][] = [['all', '全部'], ['ship', '待发货'], ['receive', '待收货'], ['review', '待评价'], ['done', '已完成']]

/** C08 历史订单 / 待发货 / 待收货 / 待评价: one list over the shared order model, filtered by status. */
export default function C08({ tab: t0 = 'all' }: { tab?: Tab }) {
  const orders = useApp((s) => s.orders)
  const push = useApp((s) => s.push)
  const counts = useShopCounts()
  const [tab, setTab] = React.useState<Tab>(t0)
  const list = orders.filter((o) => tab === 'all' || o.status === tab || (tab === 'done' && o.status === 'cancelled'))
  const title = tab === 'all' ? tr("历史订单") : tr(TABS.find((x) => x[0] === tab)![1])
  const actions = (o: Order) => {
    const st = useApp.getState()
    const by: Record<OrderStatus, React.ReactNode> = {
      ship: <><Pill onClick={() => push('C09', { id: o.id })}>{tr("查看地址")}</Pill><Pill primary onClick={() => { st.remindShip(o.id); st.showToast({ msg: tr("已提醒商家发货（模拟）") }) }}>{tr("提醒发货")}</Pill></>,
      receive: <><Pill onClick={() => push('C09', { id: o.id })}>{tr("查看物流")}</Pill><Pill primary onClick={() => push('C09', { id: o.id, confirm: true })}>{tr("确认收货")}</Pill></>,
      review: <><Pill onClick={() => buyAgain(o)}>{tr("再次购买")}</Pill><Pill primary onClick={() => push('C09', { id: o.id, review: true })}>{tr("评价")}</Pill></>,
      done: <><Pill onClick={() => push('C11', { orderId: o.id })}>{tr("申请售后")}</Pill><Pill primary onClick={() => buyAgain(o)}>{tr("再次购买")}</Pill></>,
      cancelled: <Pill primary onClick={() => buyAgain(o)}>{tr("再次购买")}</Pill>,
    }
    return by[o.status]
  }
  return (
    <Page tabBar={false}>
      <NavBar title={title} subtitle={tr("演示数据")} />
      <div className="no-scrollbar -mt-1 flex gap-2 overflow-x-auto px-gutter pb-3" role="tablist">
        {TABS.map(([k, l]) => {
          const n = k === 'ship' ? counts.ship : k === 'receive' ? counts.receive : k === 'review' ? counts.review : 0
          return (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
              className={cn('press flex h-11 shrink-0 items-center gap-1 rounded-full px-4 text-subhead', tab === k ? 'bg-action font-semibold text-on-action' : 'bg-card text-ink-2 shadow-card')}>
              {tr(l)}{n > 0 && <span className="tnum text-caption">{n}</span>}
            </button>
          )
        })}
      </div>
      <div className="space-y-3 px-gutter">
        {list.length ? list.map((o) => <OrderCard key={o.id} o={o} actions={actions(o)} />)
          : <p className="py-12 text-center text-subhead text-ink-3">{trf("没有{0}的订单", title)}</p>}
        <DemoNote />
      </div>
    </Page>
  )
}
