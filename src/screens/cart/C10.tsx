import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { Send, Headphones, Package } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { useApp } from '@/store/app'
import { INGREDIENTS } from '@/data/ingredients'
import { cn } from '@/lib/utils'

const FAQ = ['我的订单到哪了？', '怎么申请退款？', '食材有破损怎么办？', '怎么修改收货地址？', '可以转人工客服吗？']

/** C10 客服 — a local demonstration chat. Replies are predefined (data/orders.ts); no human agent is connected. */
export default function C10({ orderId }: { orderId?: string }) {
  const chat = useApp((s) => s.chat)
  const orders = useApp((s) => s.orders)
  const push = useApp((s) => s.push)
  const [text, setText] = React.useState('')
  const [linked, setLinked] = React.useState<string | undefined>(orderId)
  const endRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }) }, [chat.length])
  const send = (t: string) => { const v = t.trim(); if (!v) return; useApp.getState().sendChat(v, linked); setText('') }
  const order = orders.find((o) => o.id === linked)
  return (
    <Page tabBar={false} bottom={
      <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="glass flex items-center gap-2 rounded-full p-1.5 pl-4">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={tr("输入你的问题")} aria-label={tr("输入消息")} className="h-11 min-w-0 flex-1 bg-transparent text-callout text-ink outline-none placeholder:text-ink-3" />
        <button type="submit" disabled={!text.trim()} aria-label={tr("发送")} className="press grid h-11 w-11 shrink-0 place-items-center rounded-full bg-action text-on-action disabled:opacity-40"><Send className="h-5 w-5" aria-hidden /></button>
      </form>}>
      <NavBar title={tr("客服 · 小时")} subtitle={tr("演示客服 · 预设回复")} />
      <div className="px-gutter">
        <p className="mb-3 rounded-input bg-fill px-3 py-2 text-center text-caption text-ink-3">{tr("这是本地模拟对话，不会连接真人客服，也不会发送到任何服务器。")}</p>
        {order ? (
          <div className="mb-3 flex items-center gap-3 rounded-card bg-card p-3 shadow-card">
            <Package className="h-5 w-5 text-ink-2" aria-hidden />
            <button onClick={() => push('C09', { id: order.id })} className="press-soft min-w-0 flex-1 text-left"><span className="block text-caption text-ink-3">{trf("相关订单 · {0}", order.no)}</span><span className="block truncate text-subhead font-semibold text-ink">{order.items.map((x) => INGREDIENTS[x.ing]?.name).join('、')}</span></button>
            <button onClick={() => setLinked(undefined)} className="press-soft h-11 px-2 text-footnote text-ink-3">{tr("取消关联")}</button>
          </div>
        ) : (
          <div className="no-scrollbar -mx-gutter mb-3 flex gap-2 overflow-x-auto px-gutter">
            {orders.filter((o) => o.status !== 'cancelled').slice(0, 4).map((o) => (
              <button key={o.id} onClick={() => setLinked(o.id)} className="press flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-card px-3.5 text-footnote text-ink-2 shadow-card"><Package className="h-4 w-4" aria-hidden />{trf("关联订单 {0}", o.no.slice(-4))}</button>
            ))}
          </div>
        )}
        <ol className="space-y-3 pb-2">
          {chat.map((m) => (
            <li key={m.id} className={cn('flex items-end gap-2', m.from === 'me' && 'flex-row-reverse')}>
              {m.from === 'cs' && <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-action"><Headphones className="h-4 w-4 text-on-action" aria-hidden /></span>}
              <span className={cn('max-w-[78%] rounded-[18px] px-3.5 py-2.5 text-callout leading-6', m.from === 'me' ? 'rounded-br-[6px] bg-action text-on-action' : 'rounded-bl-[6px] bg-card text-ink shadow-card')}>{m.text}</span>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-2 pt-1">
          {FAQ.map((q) => <button key={q} onClick={() => send(tr(q))} className="press h-11 rounded-full border border-line bg-card px-3.5 text-footnote text-ink">{tr(q)}</button>)}
        </div>
        <div ref={endRef} />
      </div>
    </Page>
  )
}
