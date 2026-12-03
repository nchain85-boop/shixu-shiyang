import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { ImagePlus, X, CheckCircle2 } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Button } from '@/components/ui/button'
import { useApp } from '@/store/app'
import { cn } from '@/lib/utils'
import { DemoNote } from '@/screens/cart/shop'

const CATS = ['商品或订单问题', '内容问题', '功能问题', '体验问题', '其他问题']

/** M17 投诉与举报 — a local form. Nothing is sent: submissions are stored on this device and labelled as such. */
export default function M17() {
  const history = useApp((s) => s.complaints)
  const [cat, setCat] = React.useState('')
  const [desc, setDesc] = React.useState('')
  const [imgs, setImgs] = React.useState<string[]>([])
  const [busy, setBusy] = React.useState(false)
  const [sent, setSent] = React.useState(false)
  const fileRef = React.useRef<HTMLInputElement>(null)
  React.useEffect(() => () => imgs.forEach((u) => URL.revokeObjectURL(u)), [imgs])
  const submit = () => {
    if (!cat || desc.trim().length < 5 || busy) return
    setBusy(true)
    window.setTimeout(() => { useApp.getState().addComplaint({ cat, desc: desc.trim(), images: imgs.length }); setBusy(false); setSent(true); setCat(''); setDesc(''); setImgs([]) }, 500)
  }
  return (
    <Page tabBar={false} bottom={sent ? undefined : <Button className="w-full" disabled={!cat || desc.trim().length < 5} loading={busy} onClick={submit}>{tr("提交")}</Button>}>
      <NavBar title={tr("投诉与举报")} />
      <div className="space-y-4 px-gutter">
        {sent ? (
          <div className="rounded-panel bg-card p-5 text-center shadow-card">
            <CheckCircle2 className="mx-auto h-10 w-10 text-ok" aria-hidden />
            <h2 className="mt-2 text-title-3 text-ink">{tr("已记录在本机")}</h2>
            <p className="mt-1 text-subhead text-ink-2">{tr("演示环境没有连接客服或监管平台，这条反馈只保存在你的设备上，不会被他人收到。")}</p>
            <Button variant="secondary" className="mt-4" onClick={() => setSent(false)}>{tr("再写一条")}</Button>
          </div>
        ) : (<>
          <div><span className="mb-1.5 block text-footnote font-semibold text-ink-2">{tr("问题类型")}</span>
            <div className="flex flex-wrap gap-2">{CATS.map((c) => <button key={c} role="radio" aria-checked={cat === c} onClick={() => setCat(c)} className={cn('press h-11 rounded-full px-4 text-subhead', cat === c ? 'bg-action font-semibold text-on-action' : 'bg-card text-ink-2 shadow-card')}>{tr(c)}</button>)}</div></div>
          <label className="block"><span className="mb-1.5 flex justify-between text-footnote font-semibold text-ink-2"><span>{tr("问题描述")}</span><span className="tnum font-normal text-ink-3">{desc.length}/500</span></span>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value.slice(0, 500))} rows={5} placeholder={tr("请描述发生了什么，至少 5 个字")} className="w-full rounded-input border border-line bg-card p-3 text-callout text-ink outline-none focus:border-action-pressed" /></label>
          <div><span className="mb-1.5 block text-footnote font-semibold text-ink-2">{tr("图片（选填，最多 3 张，仅本机预览）")}</span>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) setImgs((x) => [...x, URL.createObjectURL(f)].slice(0, 3)) }} />
            <div className="flex gap-2">
              {imgs.map((u, i) => <span key={u} className="relative h-20 w-20 overflow-hidden rounded-card bg-fill"><img src={u} alt={trf("附图 {0}", i + 1)} className="h-full w-full object-cover" /><button aria-label={tr("移除图片")} onClick={() => setImgs((x) => x.filter((y) => y !== u))} className="press absolute right-0 top-0 grid h-8 w-8 place-items-center"><span className="grid h-6 w-6 place-items-center rounded-full bg-black/50 text-white"><X className="h-3.5 w-3.5" /></span></button></span>)}
              {imgs.length < 3 && <button onClick={() => fileRef.current?.click()} className="press grid h-20 w-20 place-items-center rounded-card border border-dashed border-line bg-card text-ink-3" aria-label={tr("添加图片")}><ImagePlus className="h-6 w-6" /></button>}
            </div></div>
          <DemoNote>{tr("演示环境：提交只保存在本机，不会发送给客服或监管平台。")}</DemoNote>
        </>)}
        {!!history.length && (
          <section className="rounded-panel bg-card p-4 shadow-card">
            <h2 className="text-headline text-ink">{tr("我的反馈记录")}</h2>
            <ul className="mt-2 divide-y divide-line">{history.map((c) => (
              <li key={c.id} className="py-2.5"><span className="flex justify-between text-caption text-ink-3"><span>{tr(c.cat)}</span><span className="tnum">{c.at}</span></span><span className="mt-0.5 block text-subhead text-ink">{c.desc}</span><span className="text-caption text-ink-3">{tr(c.status)}{c.images ? trf(" · {0} 张图片", c.images) : ''}</span></li>
            ))}</ul>
          </section>
        )}
      </div>
    </Page>
  )
}
