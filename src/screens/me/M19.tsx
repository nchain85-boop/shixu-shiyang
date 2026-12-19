import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { ChevronRight, MapPin, Trophy, Flag } from 'lucide-react'
import { ServiceIcon } from '@/art/service-icons'
import { useShopCounts } from '@/screens/cart/shop'
import { Page, NavBar, Row, PillLink } from '@/components/shell'
import { ACTIVITIES } from '@/data/orders'
import { useApp } from '@/store/app'

/** M19 订单与服务 (v2 · F11): the shopping side of 我的, grouped behind one row so the profile stays about cooking. */
export default function M19() {
  const push = useApp((s) => s.push)
  const counts = useShopCounts()
  const acts = useApp((s) => s.activities)
  const addrN = useApp((s) => s.addresses.length)
  const actSub = trf("进行中 {0} · 已完成 {1}", ACTIVITIES.filter((a) => acts[a.id]?.joined && acts[a.id].checkins.length < a.target).length, ACTIVITIES.filter((a) => (acts[a.id]?.checkins.length ?? 0) >= a.target).length)
  return (
    <Page tabBar={false}>
      <NavBar title={tr("订单与服务")} />
      {/* 我的订单 — all shopping orders and after-sales live here (the cart only holds what is still to buy) */}
      <section className="px-gutter pt-1" aria-labelledby="my-orders">
        <div className="rounded-panel bg-card p-3 shadow-card">
          <div className="flex items-start justify-between px-1 pb-1">
            <h2 id="my-orders" className="pt-1 text-headline text-ink">{tr("我的订单")}</h2>
            <PillLink onClick={() => push('C08')}>{tr("全部订单")}</PillLink>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {([['待发货', 'box', () => push('C08', { tab: 'ship' }), counts.ship], ['待收货', 'truck', () => push('C08', { tab: 'receive' }), counts.receive], ['待评价', 'star', () => push('C08', { tab: 'review' }), counts.review], ['退款/售后', 'refund', () => push('C11'), counts.afterSale], ['客服', 'chat', () => push('C10'), 0]] as const).map(([l, ic, go, n]) => (
              <button key={l} onClick={go} className="press relative flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-inner" aria-label={n ? trf("{0}，{1} 项", tr(l), n) : tr(l)}>
                <ServiceIcon name={ic} />
                <span className="whitespace-nowrap text-caption text-ink-2">{tr(l)}</span>
                {n > 0 && <span className="tnum absolute right-[16%] top-1 text-caption font-semibold text-ink-2">{n}</span>}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="px-gutter pt-3">
        <div className="rounded-card bg-card px-3">
          <Row onClick={() => push('C06')} icon={<MapPin className="h-5 w-5 text-ink" />} title={tr("收货地址")} sub={trf("{0} 个", addrN)} right={<ChevronRight className="h-4 w-4 text-ink-3" />} className="border-b border-line" />
          <Row onClick={() => push('M16')} icon={<Trophy className="h-5 w-5 text-ink" />} title={tr("活动中心")} sub={actSub} right={<ChevronRight className="h-4 w-4 text-ink-3" />} className="border-b border-line" />
          <Row onClick={() => push('M17')} icon={<Flag className="h-5 w-5 text-ink" />} title={tr("投诉与举报")} sub={tr("商品、内容或功能问题")} right={<ChevronRight className="h-4 w-4 text-ink-3" />} />
        </div>
        <p className="pt-3 text-caption text-ink-3">{tr("演示环境：订单、支付和配送都是模拟的。")}</p>
      </section>
    </Page>
  )
}
