import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { ChevronDown } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/ui/segmented'
import { useApp } from '@/store/app'
import { INGREDIENTS } from '@/data/ingredients'
import { orderTotal, type AfterSale, type AfterSaleStatus } from '@/data/orders'
import { cn, yuan } from '@/lib/utils'
import { DemoNote, Thumbs } from './shop'

const LABEL: Record<AfterSaleStatus, string> = { pending: '待处理', processing: '处理中', done: '已完成' }
const REASONS = ['商品破损或变质', '与描述不符', '少件或漏发', '不想要了', '其他']
const KINDS: AfterSale['kind'][] = ['仅退款', '退货退款', '换货']

/** C11 退款/售后: records in three states, their simulated progress, and a local application form. */
export default function C11({ orderId }: { orderId?: string }) {
  const list = useApp((s) => s.afterSales)
  const orders = useApp((s) => s.orders)
  const [tab, setTab] = React.useState<AfterSaleStatus>('pending')
  const [open, setOpen] = React.useState<string | null>(null)
  const [form, setForm] = React.useState<string | undefined>(orderId)
  if (form !== undefined) return <ApplyForm orderId={form} onDone={(id) => { setForm(undefined); setTab('pending'); setOpen(id ?? null) }} />
  const shown = list.filter((a) => a.status === tab)
  const eligible = orders.filter((o) => o.status === 'done' || o.status === 'review')
  return (
    <Page tabBar={false} bottom={<Button className="w-full" disabled={!eligible.length} onClick={() => setForm(eligible[0]?.id ?? '')}>{tr("申请退款/售后")}</Button>}>
      <NavBar title={tr("退款/售后")} subtitle={tr("演示数据")} />
      <div className="px-gutter">
        <Segmented value={tab} onChange={setTab} options={(['pending', 'processing', 'done'] as const).map((k) => ({ value: k, label: `${tr(LABEL[k])} ${list.filter((a) => a.status === k).length}` }))} />
        <div className="mt-3 space-y-3">
          {shown.length ? shown.map((a) => {
            const o = orders.find((x) => x.id === a.orderId)
            const on = open === a.id
            return (
              <article key={a.id} className="rounded-panel bg-card p-4 shadow-card">
                <button onClick={() => setOpen(on ? null : a.id)} aria-expanded={on} className="press-soft flex w-full items-center gap-3 text-left">
                  {o && <Thumbs o={o} size={44} />}
                  <span className="min-w-0 flex-1"><span className="block text-subhead font-semibold text-ink">{tr(a.kind)} · {tr(a.reason)}</span><span className="tnum block text-caption text-ink-3">{a.createdAt} · {o?.no}</span></span>
                  <span className="tnum text-subhead font-semibold text-ink">{yuan(a.amount)}</span>
                  <ChevronDown className={cn('h-4 w-4 text-ink-3 transition-transform', on && 'rotate-180')} aria-hidden />
                </button>
                {on && (
                  <div className="mt-3 border-t border-line pt-3">
                    {a.note && <p className="text-subhead text-ink-2">{a.note}</p>}
                    <ol className="mt-2 space-y-2">{a.steps.map((s, i) => (
                      <li key={s.t + i} className="flex gap-2.5"><span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', i === 0 ? 'bg-action-pressed' : 'bg-muted')} /><span><span className={cn('block text-subhead', i === 0 ? 'font-semibold text-ink' : 'text-ink-2')}>{s.text}</span><span className="tnum text-caption text-ink-3">{s.t}</span></span></li>
                    ))}</ol>
                  </div>
                )}
              </article>
            )
          }) : <p className="py-10 text-center text-subhead text-ink-3">{trf("没有{0}的售后记录", tr(LABEL[tab]))}</p>}
          <DemoNote />
        </div>
      </div>
    </Page>
  )
}

function ApplyForm({ orderId, onDone }: { orderId: string; onDone: (id?: string) => void }) {
  const orders = useApp((s) => s.orders.filter((o) => o.status === 'done' || o.status === 'review'))
  const [oid, setOid] = React.useState(orderId || orders[0]?.id)
  const [kind, setKind] = React.useState<AfterSale['kind']>('仅退款')
  const [reason, setReason] = React.useState('')
  const [note, setNote] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const o = orders.find((x) => x.id === oid)
  const submit = () => {
    if (!o || !reason || busy) return
    setBusy(true)
    window.setTimeout(() => {
      const id = useApp.getState().applyAfterSale({ orderId: o.id, kind, reason, note: note.trim(), amount: orderTotal(o) })
      useApp.getState().showToast({ msg: tr("售后申请已提交（模拟）") })
      onDone(id)
    }, 500)
  }
  return (
    <Page tabBar={false} bottom={<Button className="w-full" disabled={!o || !reason} loading={busy} onClick={submit}>{tr("提交申请")}</Button>}>
      <NavBar title={tr("申请退款/售后")} onBack={() => onDone()} />
      <div className="space-y-4 px-gutter">
        <label className="block"><span className="mb-1.5 block text-footnote font-semibold text-ink-2">{tr("选择订单")}</span>
          <select value={oid} onChange={(e) => setOid(e.target.value)} className="h-12 w-full rounded-input border border-line bg-card px-3 text-callout text-ink">
            {orders.map((x) => <option key={x.id} value={x.id}>{x.no} · {x.items.map((i) => INGREDIENTS[i.ing]?.name).join('、')}</option>)}
          </select></label>
        <div><span className="mb-1.5 block text-footnote font-semibold text-ink-2">{tr("售后类型")}</span>
          <div className="flex gap-2">{KINDS.map((k) => <button key={k} role="radio" aria-checked={kind === k} onClick={() => setKind(k)} className={cn('press h-11 flex-1 rounded-full text-subhead', kind === k ? 'bg-action font-semibold text-on-action' : 'bg-card text-ink-2 shadow-card')}>{tr(k)}</button>)}</div></div>
        <div><span className="mb-1.5 block text-footnote font-semibold text-ink-2">{tr("原因")}</span>
          <div className="flex flex-wrap gap-2">{REASONS.map((r) => <button key={r} role="radio" aria-checked={reason === r} onClick={() => setReason(r)} className={cn('press h-11 rounded-full px-4 text-subhead', reason === r ? 'bg-action font-semibold text-on-action' : 'bg-card text-ink-2 shadow-card')}>{tr(r)}</button>)}</div></div>
        <label className="block"><span className="mb-1.5 block text-footnote font-semibold text-ink-2">{tr("补充说明（选填）")}</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value.slice(0, 200))} rows={3} className="w-full rounded-input border border-line bg-card p-3 text-callout text-ink outline-none focus:border-action-pressed" /></label>
        {o && <p className="text-subhead text-ink-2">{trf("申请金额 {0}（演示，不会真实退款）", yuan(orderTotal(o)))}</p>}
        <DemoNote />
      </div>
    </Page>
  )
}
