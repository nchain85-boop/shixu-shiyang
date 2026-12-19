import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { Eye, LogOut, X, CalendarRange, Sparkles } from 'lucide-react'
import { useApp } from '@/store/app'
import { cn } from '@/lib/utils'

/** Shown on tab roots while the sample account is open: says the data is not the person's, with a way out. */
export function DemoNotice({ className }: { className?: string }) {
  const demo = useApp((s) => s.demo)
  if (!demo) return null
  return (
    <div role="status" className={cn('flex items-center gap-2.5 rounded-panel bg-night px-4 py-2.5 text-white', className)}>
      <Eye className="h-4 w-4 shrink-0 text-sun" aria-hidden />
      <span className="min-w-0 flex-1 text-footnote"><b className="font-semibold">{tr("正在查看示例账户")}</b><span className="block text-caption text-white/70">{tr("这些记录、购物车和订单都是演示数据")}</span></span>
      <button onClick={() => { useApp.getState().exitDemo(); useApp.getState().showToast({ msg: tr("已回到你自己的数据") }) }} className="press flex h-11 shrink-0 items-center gap-1 rounded-full bg-white/15 px-3 text-footnote font-semibold"><LogOut className="h-4 w-4" aria-hidden />{tr("退出示例")}</button>
    </div>
  )
}

/** Opens the sample account (the v1 demo data) without touching the person's own data. */
export function SampleAccountButton({ className, label }: { className?: string; label?: string }) {
  const demo = useApp((s) => s.demo)
  if (demo) return null
  return (
    <button onClick={() => { useApp.getState().enterDemo(); useApp.getState().showToast({ msg: tr("已打开示例账户 · 你的数据保持不变") }) }}
      className={cn('press flex h-11 items-center justify-center gap-1.5 rounded-full border border-line bg-card px-4 text-footnote font-semibold text-ink-2', className)}>
      <Eye className="h-4 w-4" aria-hidden />{label ?? tr("查看示例账户")}
    </button>
  )
}

/** First open: one line naming the current term, and the two ways to start. */
export function WelcomeCard({ termName }: { termName: string }) {
  const seen = useApp((s) => s.welcomeSeen || s.demo)
  const push = useApp((s) => s.push)
  if (seen) return null
  return (
    <section aria-label={tr("欢迎")} className="relative rounded-panel bg-card p-4 pr-12">
      <p className="flex items-center gap-1.5 text-micro font-bold tracking-[0.12em] text-ink-3"><Sparkles className="h-3.5 w-3.5" aria-hidden />{tr("欢迎来到时序食养")}</p>
      <p className="mt-1 font-serif text-title-3 text-ink">{trf("现在是{0}，从一道当季菜开始", termName)}</p>
      <p className="mt-1 text-footnote text-ink-3">{tr("不用登录就能看菜谱、跟着做；保存记录时再登录。")}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={() => { useApp.getState().dismissWelcome(); push('K04', { fill: true }) }} className="press flex h-11 items-center gap-1.5 rounded-full bg-action px-4 text-footnote font-semibold text-on-action"><CalendarRange className="h-4 w-4" aria-hidden />{tr("排一下这周吃什么")}</button>
        <SampleAccountButton />
      </div>
      <button onClick={() => useApp.getState().dismissWelcome()} aria-label={tr("关闭欢迎")} className="press absolute right-1 top-1 grid h-11 w-11 place-items-center text-ink-3"><X className="h-4 w-4" aria-hidden /></button>
    </section>
  )
}

/** Keep keyboard focus inside a modal surface while it is open, and move focus into it. */
export function useFocusTrap(ref: React.RefObject<HTMLElement>, active = true) {
  React.useEffect(() => {
    const el = ref.current
    if (!active || !el) return
    const sel = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])'
    const items = () => Array.from(el.querySelectorAll<HTMLElement>(sel)).filter((x) => x.offsetParent !== null || x === document.activeElement)
    if (!el.contains(document.activeElement)) (items()[0] ?? el).focus?.()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const list = items(); if (!list.length) return
      const first = list[0], last = list[list.length - 1]
      if (e.shiftKey && (document.activeElement === first || !el.contains(document.activeElement))) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && (document.activeElement === last || !el.contains(document.activeElement))) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [ref, active])
}

/** Start of the demo week (Monday) and its 7 dates, in China time. */
export function weekDates(today: string) {
  const d = new Date(today + 'T12:00:00+08:00')
  const dow = (d.getUTCDay() + 6) % 7
  return Array.from({ length: 7 }, (_, i) => new Date(d.getTime() + (i - dow) * 864e5).toISOString().slice(0, 10))
}
export const WEEKDAY = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

/** Days since a timestamp, for pantry notes. */
export const daysAgo = (t: number) => Math.max(0, Math.floor((Date.now() - t) / 864e5))
export const PANTRY_DAYS = 30

/**
 * v2 · T7 (demo): a 12-month price curve built from the reference price and the in-season months.
 * There is no market feed in this prototype, so the curve is illustrative and labelled 示例 on screen.
 */
export function PriceTrendDemo({ id, base, per, months, nowMonth }: { id: string; base: number; per: string; months?: number[]; nowMonth: number }) {
  let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const pts = Array.from({ length: 12 }, (_, m) => {
    const inSeason = !months || months.includes(m + 1)
    const jitter = (((h >> (m % 16)) & 7) - 3.5) / 60
    return base * (inSeason ? 0.85 : 1.2) * (1 + jitter)
  })
  const lo = Math.min(...pts), hi = Math.max(...pts), W = 300, H = 64, pad = 6
  const x = (m: number) => pad + (m * (W - pad * 2)) / 11
  const y = (v: number) => (hi === lo ? H / 2 : H - pad - ((v - lo) / (hi - lo)) * (H - pad * 2))
  const d = pts.map((v, m) => `${m ? 'L' : 'M'}${x(m).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const now = nowMonth - 1
  const cheapest = pts.indexOf(lo)
  return (
    <figure className="mt-3 rounded-thumb bg-fill/60 p-3">
      <figcaption className="flex items-center justify-between text-caption">
        <span className="font-semibold text-ink">{tr("全年价格走势")}</span>
        <span className="rounded-full border border-line px-2 py-0.5 text-micro font-bold text-ink-3">{tr("示例 · 非实时行情")}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-16 w-full" role="img" aria-label={trf("示例走势：{0}月最便宜，约 {1} 元/{2}", cheapest + 1, lo.toFixed(1), per)}>
        {months && pts.map((_, m) => months.includes(m + 1) && <rect key={m} x={x(m) - (W - pad * 2) / 22} y={0} width={(W - pad * 2) / 11} height={H} className="fill-ok/10" />)}
        <path d={d} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="stroke-ink-2" />
        <circle cx={x(now)} cy={y(pts[now])} r={4} className="fill-action stroke-card" strokeWidth={2} />
      </svg>
      <div className="flex justify-between text-micro text-ink-3"><span>{tr("1月")}</span><span>{tr("6月")}</span><span>{tr("12月")}</span></div>
      <p className="mt-1 text-caption text-ink-2">{trf("本月约 {0} 元/{1}；绿色为当季月份，通常更便宜。正式版会接入各城市菜价数据。", pts[now].toFixed(1), per)}</p>
    </figure>
  )
}
