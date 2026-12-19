import * as React from 'react'
import { X, ChevronDown, Camera, Eye, EyeOff, Check, Info, Mail } from 'lucide-react'
import { tr, trf, isEn } from '@/lib/i18n'
import { cn, uid } from '@/lib/utils'
import { useApp, type User, type AuthMethod } from '@/store/app'
import { BrandMark, BrandLockup } from '@/components/brand'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Segmented } from '@/components/ui/segmented'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { ConfirmDialog } from '@/components/ui/dialog'
import { photoFor } from '@/data/photos'
import { shrinkImage, savePhoto } from '@/lib/photos'
import { appNow, ymd } from '@/lib/clock'
import { useFocusTrap } from '@/components/v2'

/* ------------------------------------------------------------------------------------------------
 * Sign-in / registration.
 * There is no account server yet, so this runs as a clearly labelled demo:
 * - verification codes are generated on the device and shown in a "demo" notice (no SMS, e-mail or
 *   WhatsApp gateway is connected);
 * - e-mail passwords are stored as salted SHA-256 hashes in this browser only;
 * - WeChat sign-in needs a WeChat Open Platform AppID, so its button opens a "needs configuration" notice.
 * Replace `sendCode`, `checkPassword` and `wechat` with real API calls when the backend exists.
 * --------------------------------------------------------------------------------------------- */

// Owner-supplied: a hand lifting the lid off a clay pot of garlic prawns. Pre-cropped to lid + pot (public/photos).
const HERO = photoFor('ui:login-hero')
/** 780px copy for 2× screens; the full 1880px file is picked by 3× screens. */
const HERO_2X = import.meta.env.BASE_URL + 'photos/login-hero-780.jpg'

/** Country / region dialling codes with a local-number pattern (digits only, no trunk prefix). */
export const DIAL_CODES: { code: string; zh: string; en: string; re: RegExp; ph: string }[] = [
  { code: '+86', zh: '中国大陆', en: 'Chinese mainland', re: /^1\d{10}$/, ph: '138 0000 0000' },
  { code: '+852', zh: '中国香港', en: 'Hong Kong, China', re: /^[4-9]\d{7}$/, ph: '5123 4567' },
  { code: '+853', zh: '中国澳门', en: 'Macao, China', re: /^6\d{7}$/, ph: '6612 3456' },
  { code: '+886', zh: '中国台湾', en: 'Taiwan, China', re: /^9\d{8}$/, ph: '912 345 678' },
  { code: '+65', zh: '新加坡', en: 'Singapore', re: /^[89]\d{7}$/, ph: '8123 4567' },
  { code: '+60', zh: '马来西亚', en: 'Malaysia', re: /^1\d{8,9}$/, ph: '12 345 6789' },
  { code: '+81', zh: '日本', en: 'Japan', re: /^[789]0\d{8}$/, ph: '90 1234 5678' },
  { code: '+82', zh: '韩国', en: 'South Korea', re: /^10\d{8}$/, ph: '10 1234 5678' },
  { code: '+1', zh: '美国 / 加拿大', en: 'US / Canada', re: /^[2-9]\d{9}$/, ph: '212 555 0123' },
  { code: '+44', zh: '英国', en: 'United Kingdom', re: /^7\d{9}$/, ph: '7400 123456' },
  { code: '+61', zh: '澳大利亚', en: 'Australia', re: /^4\d{8}$/, ph: '412 345 678' },
  { code: '+64', zh: '新西兰', en: 'New Zealand', re: /^2\d{7,9}$/, ph: '21 123 4567' },
]
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const strongEnough = (pw: string) => pw.length >= 8 && /[A-Za-z]/.test(pw) && /\d/.test(pw)

async function hashPw(email: string, pw: string) {
  const data = new TextEncoder().encode('shixu-shiyang:' + email.toLowerCase() + ':' + pw)
  try { const buf = await crypto.subtle.digest('SHA-256', data); return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('') }
  catch { let h = 0; for (const b of data) h = (h * 31 + b) | 0; return 'weak' + h } // insecure context fallback (demo only)
}

/** Masked display forms for the profile: never show a full phone number or e-mail address. */
export const maskPhone = (dial = '', p = '') => (p.length >= 7 ? `${dial} ${p.slice(0, 3)}****${p.slice(-4)}` : `${dial} ****`)
export const maskEmail = (e = '') => { const [n, d] = e.split('@'); return d ? `${n.slice(0, Math.min(2, n.length))}***@${d}` : '***' }

type Code = { value: string; target: string; at: number }
const CODE_TTL = 5 * 60e3, RESEND = 60

/** Six-digit code + resend countdown. In this build the code is shown on screen (demo notice). */
function useCode() {
  const [code, setCode] = React.useState<Code | null>(null)
  const [left, setLeft] = React.useState(0)
  React.useEffect(() => { if (left <= 0) return; const t = window.setTimeout(() => setLeft((n) => n - 1), 1000); return () => window.clearTimeout(t) }, [left])
  const send = (target: string) => { const value = String(Math.floor(100000 + Math.random() * 900000)); setCode({ value, target, at: Date.now() }); setLeft(RESEND) }
  const check = (target: string, input: string): string | null => {
    if (!code || code.target !== target) return tr("请先获取验证码")
    if (Date.now() - code.at > CODE_TTL) return tr("验证码已过期，请重新获取")
    if (input.trim() !== code.value) return tr("验证码错误，请重新输入")
    return null
  }
  return { code, left, send, check, reset: () => { setCode(null); setLeft(0) } }
}

/* ---------- third-party marks (official colours; simplified glyphs) ---------- */
function WeChatMark({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
      <rect width="32" height="32" rx="8" fill="#07C160" />
      <path d="M13.2 7.5c-4.6 0-8.2 3-8.2 6.8 0 2.2 1.2 4.1 3.1 5.4l-.8 2.4 2.8-1.5c1 .3 2 .4 3.1.4h.6a5.9 5.9 0 0 1-.2-1.6c0-3.6 3.5-6.5 7.8-6.5h.5c-.7-3.1-4.4-5.4-8.7-5.4Z" fill="#fff" />
      <path d="M27 18.9c0-3-3-5.5-6.8-5.5s-6.8 2.5-6.8 5.5 3 5.5 6.8 5.5c.8 0 1.6-.1 2.4-.3l2.2 1.2-.6-2c1.7-1 2.8-2.6 2.8-4.4Z" fill="#fff" />
      <circle cx="10.4" cy="12.3" r="1.1" fill="#07C160" /><circle cx="16" cy="12.3" r="1.1" fill="#07C160" />
      <circle cx="18" cy="17.6" r=".9" fill="#07C160" /><circle cx="22.4" cy="17.6" r=".9" fill="#07C160" />
    </svg>
  )
}
function WhatsAppMark({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
      <rect width="32" height="32" rx="8" fill="#25D366" />
      <path d="M16 6.5a9.4 9.4 0 0 0-8.1 14.2L6.6 25.4l4.8-1.3A9.4 9.4 0 1 0 16 6.5Z" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M12.7 11.6c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.8 1.8c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6.4.7 1 1.4 1.6 1.9.6.5 1.2.8 1.6 1 .2.1.4.1.5-.1l.7-.9c.2-.2.4-.2.6-.1l1.7.8c.2.1.4.2.4.4 0 .3 0 1.2-.6 1.7-.5.5-1.4.8-2.4.5-1-.3-2.3-.8-3.6-2-1.3-1.2-2.2-2.6-2.5-3.5-.3-.9 0-1.9.4-2.3Z" fill="#fff" />
    </svg>
  )
}

/* ---------- legal sheets (drafts until reviewed) ---------- */
const TERMS_ZH = ['欢迎使用时序食养。本协议为草案，正式上线前需经法务审核。', '1. 你可以浏览节气内容、食谱和食材信息，并在设备上保存收藏、购物清单与下厨记录。', '2. 你发布的餐食分享由你本人负责，请勿上传侵犯他人权益的图片或文字。', '3. 食谱中的营养与成本信息为估算，仅供参考，不构成医学或营养建议。', '4. 我们可能更新本协议，重大变更会在应用内提示。']
const PRIVACY_ZH = ['本政策为草案，正式上线前需经法务审核。', '我们收集什么：登录所需的手机号或邮箱、你主动填写的昵称与头像、你保存的下厨记录与照片。', '存储位置：当前版本未接入服务器，以上数据只保存在你这台设备的浏览器中；密码以加盐哈希形式保存。', '我们不会：出售你的个人信息，或在未经你同意时公开你的记录。记录默认私密，你可以逐条设为公开。', '你的权利：你可以随时编辑或删除记录、退出登录，或在「显示、语言与帮助」中清除本机数据。']
function LegalSheet({ kind, onClose }: { kind: 'terms' | 'privacy' | null; onClose: () => void }) {
  const lines = kind === 'terms' ? TERMS_ZH : PRIVACY_ZH
  return (
    <Sheet open={!!kind} onOpenChange={(o) => !o && onClose()}>
      {kind && (
        <SheetContent title={kind === 'terms' ? tr("用户协议") : tr("隐私政策")} description={tr("草案 · 待法务审核")} height="large">
          <div className="space-y-3 text-callout leading-7 text-ink-2">{lines.map((l) => <p key={l}>{tr(l)}</p>)}</div>
        </SheetContent>
      )}
    </Sheet>
  )
}

/* ---------- small form pieces ---------- */
function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: React.ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-footnote font-semibold text-ink-2">{label}</span>{children}{hint && <span className="mt-1 block text-caption text-ink-3">{hint}</span>}</label>
}
function DemoNotice({ code, channel }: { code: string; channel: string }) {
  return (
    <p role="status" className="mt-2 flex items-start gap-2 rounded-input bg-sun-soft px-3 py-2 text-caption text-[#5C4300]">
      <Info className="mt-px h-4 w-4 shrink-0" aria-hidden />
      <span>{trf("演示环境：{0}服务待配置，未真实发送。本次验证码", channel)} <b className="tnum tracking-[0.2em]">{code}</b></span>
    </p>
  )
}
function CodeRow({ value, onChange, onSend, left, disabled, sent }: { value: string; onChange: (v: string) => void; onSend: () => void; left: number; disabled?: boolean; sent: boolean }) {
  return (
    <div className="flex gap-2">
      <Input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))} placeholder={tr("6 位验证码")} aria-label={tr("验证码")} className="tnum flex-1 tracking-[0.2em]" />
      <button type="button" onClick={onSend} disabled={disabled || left > 0} className="press h-12 min-w-[112px] shrink-0 rounded-input border border-line bg-card px-3 text-footnote font-semibold text-primary disabled:text-ink-3">
        {left > 0 ? trf("重新获取 {0}s", left) : sent ? tr("重新获取") : tr("获取验证码")}
      </button>
    </div>
  )
}

type Mode = 'login' | 'register' | 'forgot'
type Method = 'phone' | 'email' | 'whatsapp'

/** True while the sign-in page or the first-run profile step covers the app. */
export const authVisible = (s: ReturnType<typeof useApp.getState>) => s.account.status === 'new' || !!s.auth || (s.account.status === 'user' && !!s.account.user && !s.account.user.profileDone)

/** Full-screen sign-in page. Shown on first launch and whenever a guest tries something that needs an account. */
export function AuthGate() {
  const status = useApp((s) => s.account.status)
  const auth = useApp((s) => s.auth)
  const user = useApp((s) => s.account.user)
  const needsProfile = status === 'user' && !!user && !user.profileDone
  const open = status === 'new' || !!auth || needsProfile
  if (!open) return null
  return needsProfile ? <ProfileStep /> : <SignIn reason={auth?.reason} dismissible={status !== 'new'} />
}

function SignIn({ reason, dismissible }: { reason?: string; dismissible: boolean }) {
  const st = useApp.getState
  const reduceMotion = useApp((s) => s.settings.reduceMotion)
  const known = useApp((s) => s.account.known)
  const [mode, setMode] = React.useState<Mode>('login')
  const [method, setMethod] = React.useState<Method>('phone')
  const [emailWay, setEmailWay] = React.useState<'password' | 'code'>('password')
  const [dial, setDial] = React.useState('+86')
  const [phone, setPhone] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [pw, setPw] = React.useState('')
  const [showPw, setShowPw] = React.useState(false)
  const [codeIn, setCodeIn] = React.useState('')
  const [agree, setAgree] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [legal, setLegal] = React.useState<'terms' | 'privacy' | null>(null)
  const [wechat, setWechat] = React.useState(false)
  const [agreeNudge, setAgreeNudge] = React.useState(0)
  // v2 · F16: keep keyboard focus inside the sign-in dialog (paused while a legal/WeChat sheet is open)
  const trapRef = React.useRef<HTMLDivElement>(null)
  useFocusTrap(trapRef, !legal && !wechat)
  const code = useCode()
  const D = DIAL_CODES.find((d) => d.code === dial)!
  const digits = phone.replace(/\D/g, '')
  const phoneOk = D.re.test(digits)
  const emailOk = EMAIL_RE.test(email.trim())
  const target = method === 'email' ? email.trim().toLowerCase() : `${method}:${dial}${digits}`
  const usesCode = method !== 'email' || emailWay === 'code' || mode !== 'login'
  const channel = method === 'whatsapp' ? 'WhatsApp' : method === 'email' ? tr("邮件") : tr("短信")

  React.useEffect(() => { setError(null); setCodeIn(''); code.reset() }, [mode, method, emailWay]) // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    if (!dismissible) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('[role=dialog][data-state=open]')) st().closeAuth() }
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey)
  }, [dismissible, st])

  const sendCode = () => {
    setError(null)
    if (method === 'email' ? !emailOk : !phoneOk) { setError(method === 'email' ? tr("请输入有效的邮箱地址") : trf("请输入有效的{0}手机号", isEn() ? D.en : D.zh)); return }
    if (method === 'email' && mode === 'register' && st().localAccounts.some((a) => a.email === target)) { setError(tr("这个邮箱已注册，请直接登录")); return }
    if (method === 'email' && mode === 'forgot' && !st().localAccounts.some((a) => a.email === target)) { setError(tr("这个邮箱还没有注册")); return }
    code.send(target)
  }

  const finish = (u: User) => {
    st().signIn(u); st().closeAuth()
    st().showToast({ msg: u.profileDone ? trf("欢迎回来，{0}", u.nickname) : tr("登录成功") })
  }
  const userFor = (id: string, base: Partial<User>): User => known[id]
    ? { ...known[id], ...base, method: base.method ?? known[id].method }
    : { id, nickname: '', profileDone: false, since: ymd(appNow()), method: 'phone', ...base }

  const submit = async () => {
    setError(null)
    if (!agree && mode !== 'forgot') { setError(tr("请先阅读并同意用户协议和隐私政策")); setAgreeNudge((n) => n + 1); return }
    if (method === 'email' ? !emailOk : !phoneOk) { setError(method === 'email' ? tr("请输入有效的邮箱地址") : trf("请输入有效的{0}手机号", isEn() ? D.en : D.zh)); return }
    setBusy(true)
    try {
      if (method !== 'email') {
        const err = code.check(target, codeIn); if (err) { setError(err); return }
        finish(userFor(`${method === 'whatsapp' ? 'w' : 'p'}:${dial}${digits}`, { method: method as AuthMethod, dial, phone: digits }))
        return
      }
      const mail = email.trim().toLowerCase()
      const acct = st().localAccounts.find((a) => a.email === mail)
      if (mode === 'login' && emailWay === 'password') {
        if (!acct || acct.pwHash !== await hashPw(mail, pw)) { setError(tr("邮箱或密码不正确")); return }
        finish(userFor(acct.userId, { method: 'email', email: mail })); return
      }
      const err = code.check(target, codeIn); if (err) { setError(err); return }
      if (mode === 'login') { finish(userFor(acct?.userId ?? 'e:' + mail, { method: 'email', email: mail })); return }
      if (!strongEnough(pw)) { setError(tr("密码至少 8 位，需同时包含字母和数字")); return }
      if (mode === 'forgot') {
        if (!acct) { setError(tr("这个邮箱还没有注册")); return }
        st().setLocalPassword(mail, await hashPw(mail, pw)); setMode('login'); setEmailWay('password'); setPw('')
        st().showToast({ msg: tr("密码已重置，请用新密码登录") }); return
      }
      const id = 'e:' + mail
      st().addLocalAccount({ email: mail, pwHash: await hashPw(mail, pw), userId: id })
      finish(userFor(id, { method: 'email', email: mail }))
    } finally { setBusy(false) }
  }

  const title = mode === 'forgot' ? tr("重置密码") : mode === 'register' ? tr("创建账号") : tr("登录")
  return (
    <div ref={trapRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={tr("登录或注册")} className="absolute inset-0 z-[65] animate-fade-up bg-bg">
      <div className="no-scrollbar h-full overflow-y-auto overscroll-contain pb-[calc(var(--safe-bottom)+16px)]">
        {/* Brand photograph, dissolving into the page */}
        <div className="relative h-[384px]">
          {HERO && <img src={HERO} srcSet={`${HERO_2X} 780w, ${HERO} 1880w`} sizes="(max-width: 500px) 100vw, 390px" alt="" {...{ fetchpriority: "high" }} decoding="async" className="absolute inset-0 h-full w-full object-cover object-[50%_30%]" draggable={false} />}
          {/* Soft steam rising from the pot (hidden with reduce motion) */}
          {!reduceMotion && (
            <div aria-hidden className="steam pointer-events-none absolute inset-x-0 top-[22%] h-[42%]">
              {[[30, 0, 7], [46, 2.3, 8], [58, 4.6, 7.5], [40, 5.8, 9]].map(([x, d, t], i) => <span key={i} style={{ left: `${x}%`, animationDelay: `${d}s`, animationDuration: `${t}s` }} />)}
            </div>
          )}
          <div aria-hidden className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/45 to-transparent" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(var(--c-bg)/0)_76%,rgb(var(--c-bg)/.75)_88%,rgb(var(--c-bg))_98%)]" />
          {dismissible && (
            <button onClick={() => st().closeAuth()} aria-label={tr("关闭")} className="press absolute right-3 grid h-11 w-11 place-items-center" style={{ top: 'calc(var(--safe-top) - 4px)' }}>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-black/30 text-white backdrop-blur-md"><X className="h-4 w-4" aria-hidden /></span>
            </button>
          )}
          {/* Same lockup, size and position as the home top bar */}
          <div className="absolute inset-x-0 flex h-11 items-center px-gutter" style={{ top: 'calc(var(--safe-top) - 2px)' }}>
            <BrandLockup size={27} hideNameBelow="max-[340px]:hidden" />
          </div>
          <div className="absolute inset-x-0 bottom-0 px-gutter">
            <p className="text-callout text-ink-2">{tr("顺时而食，好好生活。")}</p>
          </div>
        </div>

        <div className="px-gutter pt-5">
          {reason && <p className="mb-4 flex items-center gap-2 rounded-input bg-card px-3 py-2.5 text-footnote text-ink-2"><Info className="h-4 w-4 shrink-0 text-ink-3" aria-hidden />{trf("登录后即可{0}", reason)}</p>}
          <div className="flex items-end justify-between">
            <h1 className="text-title-2 text-ink">{title}</h1>
            {mode !== 'forgot'
              ? <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="press-soft flex h-11 items-center text-footnote font-semibold text-primary">{mode === 'login' ? tr("没有账号？注册") : tr("已有账号？登录")}</button>
              : <button onClick={() => setMode('login')} className="press-soft flex h-11 items-center text-footnote font-semibold text-primary">{tr("返回登录")}</button>}
          </div>

          {method !== 'phone' && mode !== 'forgot' && (
            <p className="mt-1 flex items-center justify-between text-footnote text-ink-2">
              <span>{method === 'email' ? tr("邮箱登录") : tr("WhatsApp 验证码登录")}</span>
              <button type="button" onClick={() => setMethod('phone')} className="press-soft flex h-11 items-center font-semibold text-primary">{tr("用手机号登录")}</button>
            </p>
          )}

          <form className="mt-2 space-y-3" onSubmit={(e) => { e.preventDefault(); submit() }} noValidate>
            {method !== 'email' && mode !== 'forgot' ? (<>
              <div>
                <div className="flex gap-2">
                  {/* Shows just the code; the native list (code + country) opens on tap */}
                  <span className="relative flex h-12 shrink-0 items-center gap-1 rounded-input border border-line bg-card pl-3 pr-2.5 text-callout font-semibold text-ink focus-within:border-violet">
                    <span className="tnum">{dial}</span><ChevronDown className="h-4 w-4 text-ink-3" aria-hidden />
                    <select value={dial} onChange={(e) => setDial(e.target.value)} aria-label={trf("国家或地区区号，当前 {0}", `${dial} ${isEn() ? D.en : D.zh}`)} className="absolute inset-0 cursor-pointer opacity-0">
                      {DIAL_CODES.map((d) => <option key={d.code + d.zh} value={d.code}>{`${d.code} ${isEn() ? d.en : d.zh}`}</option>)}
                    </select>
                  </span>
                  <Input type="tel" inputMode="tel" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d\s-]/g, ''))} placeholder={D.ph} aria-label={method === 'whatsapp' ? tr("WhatsApp 号码") : tr("手机号")} className="tnum" />
                </div>
                {mode === 'login' && <p className="mt-1 text-caption text-ink-3">{tr("未注册的号码验证后将自动创建账号")}</p>}
              </div>
              <CodeRow value={codeIn} onChange={setCodeIn} onSend={sendCode} left={code.left} sent={!!code.code} />
              {code.code && <DemoNotice code={code.code.value} channel={channel} />}
            </>) : (<>
              <Field label={tr("邮箱")}>
                <Input type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" aria-label={tr("邮箱")} />
              </Field>
              {mode === 'login' && emailWay === 'password' ? (
                <Field label={tr("密码")}>
                  <div className="relative">
                    <Input type={showPw ? 'text' : 'password'} autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} aria-label={tr("密码")} className="pr-12" />
                    <button type="button" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? tr("隐藏密码") : tr("显示密码")} className="press absolute right-0 top-0 grid h-12 w-12 place-items-center text-ink-3">{showPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button>
                  </div>
                </Field>
              ) : (<>
                <CodeRow value={codeIn} onChange={setCodeIn} onSend={sendCode} left={code.left} sent={!!code.code} />
                {code.code && <DemoNotice code={code.code.value} channel={channel} />}
                {mode !== 'login' && (
                  <Field label={mode === 'forgot' ? tr("新密码") : tr("设置密码")} hint={tr("至少 8 位，包含字母和数字")}>
                    <div className="relative">
                      <Input type={showPw ? 'text' : 'password'} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} aria-label={mode === 'forgot' ? tr("新密码") : tr("设置密码")} className="pr-12" />
                      <button type="button" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? tr("隐藏密码") : tr("显示密码")} className="press absolute right-0 top-0 grid h-12 w-12 place-items-center text-ink-3">{showPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button>
                    </div>
                  </Field>
                )}
              </>)}
              {mode === 'login' && (
                <div className="-mt-1 flex justify-between">
                  <button type="button" onClick={() => setEmailWay(emailWay === 'password' ? 'code' : 'password')} className="press-soft flex h-11 items-center text-footnote font-semibold text-primary">{emailWay === 'password' ? tr("用验证码登录") : tr("用密码登录")}</button>
                  <button type="button" onClick={() => { setMode('forgot'); setMethod('email') }} className="press-soft flex h-11 items-center text-footnote text-ink-2">{tr("忘记密码？")}</button>
                </div>
              )}
            </>)}

            {error && <p role="alert" className="rounded-input bg-bad-soft px-3 py-2 text-footnote text-bad">{error}</p>}

            {mode !== 'forgot' && (
              <div key={agreeNudge} className={cn('flex items-start gap-2.5', agreeNudge > 0 && !agree && 'animate-[fav-pop_.26s_ease-out]')}>
                <button type="button" role="checkbox" aria-checked={agree} onClick={() => setAgree((v) => !v)} aria-label={tr("同意用户协议和隐私政策")} className="press -m-2.5 grid h-11 w-11 shrink-0 place-items-center">
                  <span className={cn('grid h-5 w-5 place-items-center rounded-full border transition-colors', agree ? 'border-ink bg-ink text-bg' : 'border-ink-3')}>{agree && <Check className="h-3.5 w-3.5" aria-hidden />}</span>
                </button>
                <p className="pt-px text-caption leading-5 text-ink-2">
                  {tr("我已阅读并同意")}<button type="button" onClick={() => setLegal('terms')} className="-my-3 py-3 font-semibold text-ink underline-offset-2 hover:underline">{tr("《用户协议》")}</button>{tr("和")}<button type="button" onClick={() => setLegal('privacy')} className="-my-3 py-3 font-semibold text-ink underline-offset-2 hover:underline">{tr("《隐私政策》")}</button>
                </p>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={busy}>{busy ? tr("请稍候…") : mode === 'forgot' ? tr("重置密码") : mode === 'register' ? tr("注册并登录") : tr("登录")}</Button>
          </form>

          {mode !== 'forgot' && (
            <div className="mt-5">
              <div className="flex items-center gap-3 text-caption text-ink-3"><span className="h-px flex-1 bg-line" />{tr("其他方式")}<span className="h-px flex-1 bg-line" /></div>
              <div className="mt-2 flex justify-center gap-7">
                {([
                  ['wechat', tr("微信"), <WeChatMark size={26} />, () => setWechat(true)],
                  ['whatsapp', 'WhatsApp', <WhatsAppMark size={26} />, () => setMethod(method === 'whatsapp' ? 'phone' : 'whatsapp')],
                  ['email', tr("邮箱"), <Mail className="h-[22px] w-[22px] text-ink" aria-hidden />, () => setMethod(method === 'email' ? 'phone' : 'email')],
                ] as const).map(([k, label, icon, run]) => (
                  <button key={k} type="button" onClick={run} aria-pressed={k !== 'wechat' ? method === k : undefined} aria-label={k === 'wechat' ? tr("微信登录") : k === 'whatsapp' ? tr("WhatsApp 验证") : tr("邮箱登录")} className="press flex flex-col items-center gap-1">
                    <span className={cn('grid h-12 w-12 place-items-center rounded-full border bg-card', method === k ? 'border-ink' : 'border-line')}>{icon}</span>
                    <span className="text-caption text-ink-2">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <button onClick={() => st().continueAsGuest()} className="press-soft mx-auto mt-3 flex h-11 items-center px-4 text-footnote font-semibold text-ink-2">{dismissible ? tr("暂不登录") : tr("先逛逛，稍后登录")}</button>
          <p className="text-center text-caption text-ink-3">{tr("游客可以浏览全部内容；保存下厨记录、发布分享和同步收藏需要登录。")}</p>
        </div>
      </div>
      <LegalSheet kind={legal} onClose={() => setLegal(null)} />
      <ConfirmDialog open={wechat} onOpenChange={setWechat} title={tr("微信登录待配置")} description={tr("需要先在微信开放平台注册移动应用并获得 AppID，接入后即可一键授权登录。现在可以用手机号、邮箱或 WhatsApp 登录。")}
        confirmText={tr("用手机号登录")} cancelText={tr("知道了")} onConfirm={() => { setWechat(false); setMethod('phone') }} />
    </div>
  )
}

/** First-run profile: nickname and avatar. Skippable; shown once per account. */
function ProfileStep() {
  const user = useApp((s) => s.account.user)!
  const update = useApp((s) => s.updateUser)
  const [nick, setNick] = React.useState(user.nickname || '')
  const [photo, setPhoto] = React.useState<string | null>(null)
  const [err, setErr] = React.useState<string | null>(null)
  const fileRef = React.useRef<HTMLInputElement>(null)
  const fallback = user.method === 'email' ? (user.email ?? '').split('@')[0] : trf("食友{0}", (user.phone ?? '').slice(-4))
  const done = async (skip: boolean) => {
    const name = (skip ? '' : nick.trim()) || fallback
    if (!skip && nick.trim().length > 16) { setErr(tr("昵称最多 16 个字")); return }
    let avatarKey = user.avatarKey
    if (!skip && photo) { avatarKey = 'avatar:' + user.id + ':' + uid(); await savePhoto(avatarKey, photo) }
    update({ nickname: name, avatarKey, profileDone: true })
    useApp.getState().showToast({ msg: trf("欢迎，{0}", name) })
  }
  return (
    <div role="dialog" aria-modal="true" aria-label={tr("完善资料")} className="absolute inset-0 z-[65] animate-fade-up overflow-y-auto bg-bg px-gutter" style={{ paddingTop: 'calc(var(--safe-top) + 24px)' }}>
      <BrandMark size={44} />
      <h1 className="mt-4 text-title-1 text-ink">{tr("完善资料")}</h1>
      <p className="mt-1 text-callout text-ink-2">{tr("头像和昵称会显示在「我的」和你发布的分享上。")}</p>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) shrinkImage(f, 480).then(setPhoto).catch(() => setErr(tr("这张照片无法读取，换一张试试"))) }} />
      <button onClick={() => fileRef.current?.click()} className="press relative mx-auto mt-8 grid h-24 w-24 place-items-center overflow-hidden rounded-full bg-[rgb(var(--c-soft))] text-violet-ink" aria-label={tr("上传头像")}>
        {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : <Camera className="h-8 w-8" aria-hidden />}
      </button>
      <p className="mt-2 text-center text-caption text-ink-3">{photo ? tr("点击更换") : tr("上传头像（选填）")}</p>
      <div className="mt-6"><Field label={tr("昵称")}><Input value={nick} onChange={(e) => setNick(e.target.value)} maxLength={20} placeholder={fallback} aria-label={tr("昵称")} /></Field></div>
      {err && <p role="alert" className="mt-3 rounded-input bg-bad-soft px-3 py-2 text-footnote text-bad">{err}</p>}
      <Button className="mt-6 w-full" onClick={() => done(false)}>{tr("完成")}</Button>
      <button onClick={() => done(true)} className="press-soft mx-auto mt-2 flex h-11 items-center px-4 text-footnote font-semibold text-ink-2">{tr("跳过")}</button>
    </div>
  )
}
