import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { Camera, LogOut, Repeat2, ChevronRight, Trash2 } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/dialog'
import { Avatar } from '@/components/brand'
import { useApp, type AuthMethod } from '@/store/app'
import { shrinkImage, savePhoto, deletePhoto } from '@/lib/photos'
import { maskPhone, maskEmail } from '@/screens/auth/Auth'
import { uid } from '@/lib/utils'

export const METHOD_LABEL: Record<AuthMethod, string> = { phone: '手机号验证码', email: '邮箱', wechat: '微信', whatsapp: 'WhatsApp 验证码' }

/** M10 个人资料 — avatar, nickname, masked account details, sign out and switch account. */
export default function M10() {
  const user = useApp((s) => s.account.user)
  const update = useApp((s) => s.updateUser)
  const showToast = useApp((s) => s.showToast)
  const [nick, setNick] = React.useState(user?.nickname ?? '')
  const [confirmOut, setConfirmOut] = React.useState<'out' | 'switch' | null>(null)
  const fileRef = React.useRef<HTMLInputElement>(null)
  if (!user) return (
    <Page tabBar={false}><NavBar title={tr("个人资料")} />
      <div className="px-gutter pt-10 text-center"><p className="text-callout text-ink-2">{tr("登录后可以编辑头像和昵称。")}</p>
        <Button className="mt-4" onClick={() => useApp.getState().openAuth(tr("编辑头像和昵称"))}>{tr("登录 / 注册")}</Button></div>
    </Page>
  )
  const dirty = nick.trim() !== user.nickname
  const saveNick = () => {
    const n = nick.trim()
    if (!n) { showToast({ msg: tr("昵称不能为空") }); return }
    if (n.length > 16) { showToast({ msg: tr("昵称最多 16 个字") }); return }
    update({ nickname: n }); showToast({ msg: tr("资料已更新") })
  }
  const pick = (f: File) => shrinkImage(f, 480).then(async (data) => {
    const key = 'avatar:' + user.id + ':' + uid()
    await savePhoto(key, data)
    if (user.avatarKey) deletePhoto(user.avatarKey)
    update({ avatarKey: key }); showToast({ msg: tr("头像已更新") })
  }).catch(() => showToast({ msg: tr("这张照片无法读取，换一张试试") }))
  const contact = user.email ? maskEmail(user.email) : maskPhone(user.dial, user.phone)

  return (
    <Page tabBar={false}>
      <NavBar title={tr("个人资料")} />
      <div className="px-gutter">
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) pick(f) }} />
        <div className="flex flex-col items-center pt-4">
          <button onClick={() => fileRef.current?.click()} className="press relative" aria-label={tr("更换头像")}>
            <Avatar size={96} />
            <span className="absolute bottom-0 right-0 grid h-8 w-8 place-items-center rounded-full bg-ink text-white ring-4 ring-bg"><Camera className="h-4 w-4" aria-hidden /></span>
          </button>
          {user.avatarKey && <button onClick={() => { deletePhoto(user.avatarKey!); update({ avatarKey: undefined }) }} className="press-soft mt-1 flex h-11 items-center gap-1 text-footnote text-ink-3"><Trash2 className="h-4 w-4" aria-hidden />{tr("移除头像")}</button>}
        </div>

        <label className="mt-6 block"><span className="mb-1.5 block text-footnote font-semibold text-ink-2">{tr("昵称")}</span>
          <div className="flex gap-2"><Input value={nick} onChange={(e) => setNick(e.target.value)} maxLength={20} aria-label={tr("昵称")} />
            <Button className="shrink-0" disabled={!dirty} onClick={saveNick}>{tr("保存")}</Button></div>
        </label>

        <section className="mt-6 rounded-card bg-card px-4">
          {[[tr("登录方式"), tr(METHOD_LABEL[user.method])], [user.email ? tr("绑定邮箱") : tr("绑定手机号"), contact], [tr("注册时间"), user.since]].map(([k, v]) => (
            <div key={k} className="flex min-h-[52px] items-center justify-between border-b border-line last:border-0"><span className="text-callout text-ink-2">{k}</span><span className="tnum text-callout font-semibold text-ink">{v}</span></div>
          ))}
        </section>
        <p className="mt-2 text-caption text-ink-3">{tr("为保护隐私，手机号和邮箱只显示部分字符。")}</p>

        <section className="mt-6 rounded-card bg-card px-4">
          <button onClick={() => setConfirmOut('switch')} className="press-soft flex min-h-[52px] w-full items-center gap-3 border-b border-line text-left"><Repeat2 className="h-5 w-5 text-ink" aria-hidden /><span className="flex-1 text-callout text-ink">{tr("切换账号")}</span><ChevronRight className="h-4 w-4 text-ink-3" aria-hidden /></button>
          <button onClick={() => setConfirmOut('out')} className="press-soft flex min-h-[52px] w-full items-center gap-3 text-left"><LogOut className="h-5 w-5 text-bad" aria-hidden /><span className="flex-1 text-callout text-bad">{tr("退出登录")}</span></button>
        </section>
        <p className="mt-2 text-caption text-ink-3">{trf("退出后，本机的收藏、清单和记录仍会保留；再次登录{0}即可继续使用。", contact)}</p>
      </div>
      <ConfirmDialog open={!!confirmOut} onOpenChange={(o) => !o && setConfirmOut(null)} title={confirmOut === 'switch' ? tr("切换到其他账号？") : tr("退出登录？")}
        description={tr("退出后将以游客身份浏览，保存记录和发布分享需要重新登录。")} confirmText={confirmOut === 'switch' ? tr("切换账号") : tr("退出登录")} destructive={confirmOut === 'out'}
        onConfirm={() => { const st = useApp.getState(); const sw = confirmOut === 'switch'; setConfirmOut(null); st.signOut(); st.pop(); if (sw) st.openAuth(); else st.showToast({ msg: tr("已退出登录") }) }} />
    </Page>
  )
}
