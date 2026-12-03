import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { Check, Pencil, Trash2, Plus, MapPin } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ConfirmDialog } from '@/components/ui/dialog'
import { useApp } from '@/store/app'
import { maskTel, type Address } from '@/data/orders'
import { uid, cn } from '@/lib/utils'
import { DemoNote } from './shop'

/** C06 地址管理: view, select, add, edit, delete and set default. Demo addresses only; no location access. */
export default function C06() {
  const addresses = useApp((s) => s.addresses)
  const current = useApp((s) => s.currentAddressId)
  const st = useApp.getState
  const [edit, setEdit] = React.useState<Address | null>(null)
  const [del, setDel] = React.useState<Address | null>(null)
  if (edit) return <AddressForm a={edit} onDone={() => setEdit(null)} />
  return (
    <Page tabBar={false} bottom={<Button className="w-full" onClick={() => setEdit({ id: 'a-' + uid(), name: '', phone: '', region: '', detail: '', isDefault: !addresses.length })}><Plus className="h-4 w-4" />{tr("新增地址")}</Button>}>
      <NavBar title={tr("收货地址")} />
      <div className="space-y-3 px-gutter">
        <DemoNote>{tr("示例地址，仅保存在本机。应用不会读取你的定位或通讯录。")}</DemoNote>
        {!addresses.length && <p className="py-10 text-center text-subhead text-ink-3">{tr("还没有收货地址")}</p>}
        {addresses.map((a) => {
          const on = a.id === current
          return (
            <article key={a.id} className={cn('rounded-panel bg-card p-4 shadow-card transition-shadow', on && 'ring-2 ring-action-pressed')}>
              <button onClick={() => { st().selectAddress(a.id); st().showToast({ msg: tr("已切换收货地址") }); st().pop() }} className="press-soft flex w-full items-start gap-3 text-left" aria-pressed={on}>
                <span className={cn('mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2', on ? 'border-action-pressed bg-action' : 'border-line')}>{on && <Check className="h-3.5 w-3.5 text-on-action" strokeWidth={3} aria-hidden />}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="text-headline text-ink">{a.name}</span><span className="tnum text-subhead text-ink-2">{maskTel(a.phone)}</span>
                    {a.tag && <span className="rounded-full bg-fill px-2 py-0.5 text-caption text-ink-2">{tr(a.tag)}</span>}
                    {a.isDefault && <span className="rounded-full bg-action-soft px-2 py-0.5 text-caption font-semibold text-on-action">{tr("默认")}</span>}
                  </span>
                  <span className="mt-1 block text-subhead text-ink-2">{a.region} {a.detail}</span>
                </span>
              </button>
              <div className="mt-3 flex items-center gap-1 border-t border-line pt-2">
                <button disabled={a.isDefault} onClick={() => { st().setDefaultAddress(a.id); st().showToast({ msg: tr("已设为默认地址") }) }} className="press-soft flex h-11 items-center gap-1 px-1 text-footnote font-semibold text-ink-2 disabled:opacity-40">{a.isDefault ? tr("默认地址") : tr("设为默认")}</button>
                <span className="flex-1" />
                <button onClick={() => setEdit(a)} className="press-soft flex h-11 items-center gap-1 px-2 text-footnote font-semibold text-ink"><Pencil className="h-4 w-4" aria-hidden />{tr("编辑")}</button>
                <button onClick={() => setDel(a)} className="press-soft flex h-11 items-center gap-1 px-2 text-footnote font-semibold text-bad"><Trash2 className="h-4 w-4" aria-hidden />{tr("删除")}</button>
              </div>
            </article>
          )
        })}
      </div>
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} title={tr("删除这个地址？")} description={del ? `${del.region} ${del.detail}` : ''} confirmText={tr("删除")} destructive
        onConfirm={() => { if (del) { st().deleteAddress(del.id); st().showToast({ msg: tr("地址已删除") }) } setDel(null) }} />
    </Page>
  )
}

function AddressForm({ a, onDone }: { a: Address; onDone: () => void }) {
  const [f, setF] = React.useState(a)
  const [err, setErr] = React.useState('')
  const isNew = !useApp.getState().addresses.some((x) => x.id === a.id)
  const save = () => {
    if (!f.name.trim()) return setErr(tr("请填写收货人"))
    if (!/^1\d{10}$/.test(f.phone)) return setErr(tr("请填写 11 位手机号"))
    if (!f.region.trim() || !f.detail.trim()) return setErr(tr("请填写所在地区和详细地址"))
    useApp.getState().saveAddress({ ...f, name: f.name.trim(), region: f.region.trim(), detail: f.detail.trim() })
    useApp.getState().showToast({ msg: isNew ? tr("地址已添加") : tr("地址已保存") })
    onDone()
  }
  const field = (k: 'name' | 'phone' | 'region' | 'detail', label: string, ph: string, mode?: 'tel') => (
    <label className="block"><span className="mb-1.5 block text-footnote font-semibold text-ink-2">{label}</span>
      <Input value={f[k]} inputMode={mode} placeholder={ph} onChange={(e) => { setErr(''); setF({ ...f, [k]: mode === 'tel' ? e.target.value.replace(/\D/g, '').slice(0, 11) : e.target.value }) }} /></label>
  )
  return (
    <Page tabBar={false} bottom={<Button className="w-full" onClick={save}>{tr("保存并返回")}</Button>}>
      <NavBar title={isNew ? tr("新增地址") : tr("编辑地址")} onBack={onDone} />
      <div className="space-y-4 px-gutter">
        {field('name', tr("收货人"), tr("姓名"))}
        {field('phone', tr("手机号"), '138 0000 0000', 'tel')}
        {field('region', tr("所在地区"), tr("省 市 区"))}
        {field('detail', tr("详细地址"), tr("街道、楼栋、门牌号"))}
        <div>
          <span className="mb-1.5 block text-footnote font-semibold text-ink-2">{tr("标签")}</span>
          <div className="flex gap-2">{['家', '公司', '学校'].map((t) => (
            <button key={t} role="radio" aria-checked={f.tag === t} onClick={() => setF({ ...f, tag: f.tag === t ? undefined : t })} className={cn('press h-11 rounded-full px-4 text-subhead', f.tag === t ? 'bg-action font-semibold text-on-action' : 'bg-card text-ink-2 shadow-card')}>{tr(t)}</button>
          ))}</div>
        </div>
        <label className="flex min-h-[52px] items-center justify-between rounded-card bg-card px-4 shadow-card">
          <span className="text-callout text-ink">{tr("设为默认地址")}</span>
          <input type="checkbox" checked={f.isDefault} onChange={(e) => setF({ ...f, isDefault: e.target.checked })} className="h-5 w-5 accent-[#EAC23C]" />
        </label>
        {err && <p role="alert" className="text-footnote font-semibold text-bad">{err}</p>}
        <p className="flex items-center gap-1.5 text-caption text-ink-3"><MapPin className="h-3.5 w-3.5" aria-hidden />{trf("仅保存在本机 · {0}", tr("演示数据"))}</p>
      </div>
    </Page>
  )
}
