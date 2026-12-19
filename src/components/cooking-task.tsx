import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { Play, X } from 'lucide-react'
import { useApp, type Session } from '@/store/app'
import { RECIPE } from '@/data/recipes'
import { DEMO_NOW } from '@/data/misc'
import { remainingOf } from '@/lib/timer'
import { cn } from '@/lib/utils'

const pad = (n: number) => String(n).padStart(2, '0')
export const mmss = (sec: number) => `${pad(Math.floor(sec / 60))}:${pad(Math.floor(sec % 60))}`
export function pausedLabel(t: number) {
  // Beijing time, whatever the device's time zone
  const bj = (x: number) => new Date(x + 8 * 36e5)
  const d = bj(t), now = bj(DEMO_NOW.getTime())
  const hm = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
  const days = Math.round((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())) / 864e5)
  return days <= 0 ? trf("今天 {0}", hm) : days === 1 ? trf("昨天 {0}", hm) : trf("{0} 月 {1} 日 {2}", d.getUTCMonth() + 1, d.getUTCDate(), hm)
}

/** Status line of a cooking session: running timer, paused time, or in progress. Ticks while a timer runs. */
export function useSessionStatus(s?: Session) {
  const [, tick] = React.useState(0)
  React.useEffect(() => { if (!s?.timer?.running) return; const t = window.setInterval(() => tick((n) => n + 1), 1000); return () => window.clearInterval(t) }, [s?.timer?.running])
  if (!s) return ''
  const left = s.timer ? remainingOf(s.timer) : null
  return s.timer?.running ? trf("计时中 {0}", mmss(left ?? 0)) : s.pausedAt ? trf("{0} 暂停", pausedLabel(s.pausedAt)) : tr("进行中")
}

/** Continue a session from anywhere: opens the resume check (R05) inside the 开始做 tab, so cooking always lives in one place. */
export function resumeSession(id: string) {
  const st = useApp.getState()
  if (st.tab !== 'cook') st.switchTab('cook')
  st.popToRoot('cook')
  useApp.getState().push('R05', { sessionId: id })
}

/**
 * The unfinished cooking task as one card: photo with step progress, name, step and timer status, and 继续.
 * `floating` is the translucent bar above the home tab bar; it can be closed (the session stays in 开始做).
 */
export function CookingTask({ sessionId, floating, compact, onClose }: { sessionId: string; floating?: boolean; compact?: boolean; onClose?: () => void }) {
  const s = useApp((st) => st.sessions.find((x) => x.id === sessionId))
  const status = useSessionStatus(s)
  if (!s || !RECIPE[s.recipeId]) return null
  const r = RECIPE[s.recipeId]
  const open = () => resumeSession(s.id)
  // v2 · F05: once the page scrolls, the floating card shrinks to a slim pill so it covers less content
  if (floating && compact) return (
    <div role="region" aria-label={tr("进行中的烹饪")} className="live-activity mx-auto flex h-11 w-fit max-w-full items-center gap-1 rounded-full border border-white/40 bg-card/85 pl-1 pr-0.5 shadow-float backdrop-blur-xl [[data-theme=dark]_&]:border-white/10">
      <button onClick={open} className="press-soft flex min-w-0 items-center gap-2 pl-0.5 pr-1 text-left" aria-label={trf("继续做{0}，第 {1}/{2} 步", r.name, s.step + 1, r.steps.length)}>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-action text-on-action"><Play className="h-3.5 w-3.5 fill-current" aria-hidden /></span>
        <span className="tnum min-w-0 truncate text-footnote font-semibold text-ink">{trf("{0} · 第 {1}/{2} 步", r.name, s.step + 1, r.steps.length)}</span>
      </button>
      {onClose && <button onClick={onClose} aria-label={tr("关闭悬浮入口")} className="press grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-3"><X className="h-4 w-4" aria-hidden /></button>}
    </div>
  )
  return (
    <div role="region" aria-label={tr("进行中的烹饪")} className={cn('flex items-center gap-3 py-2 pl-2',
      floating ? 'live-activity h-[72px] rounded-[22px] border border-white/40 bg-card/80 pr-1 shadow-float backdrop-blur-xl [[data-theme=dark]_&]:border-white/10' : 'rounded-panel bg-card pr-3 shadow-card')}>
      <button onClick={open} className="press-soft flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={trf("继续做{0}，第 {1}/{2} 步", r.name, s.step + 1, r.steps.length)}>
        <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[16px] bg-fill">
          {r.art.photo && <img src={r.art.photo} alt="" className="food-grade h-full w-full object-cover" />}
          <span className="absolute inset-x-1 bottom-1 h-1 overflow-hidden rounded-full bg-black/30"><span className="block h-full rounded-full bg-action" style={{ width: `${((s.step + 1) / r.steps.length) * 100}%` }} /></span>
        </span>
        <span className="min-w-0 flex-1">
          {floating && <span className="block text-caption font-semibold text-ink-3">{tr("做一顿节气饭")}</span>}
          <span className="block truncate text-headline text-ink">{r.name}</span>
          <span className="tnum block truncate text-caption text-ink-2">{trf("第 {0}/{1} 步 · {2}", s.step + 1, r.steps.length, status)}</span>
        </span>
      </button>
      <button onClick={open} className="press flex h-11 shrink-0 items-center gap-1 rounded-full bg-action px-4 text-subhead font-semibold text-on-action shadow-cta"><Play className="h-4 w-4 fill-current" aria-hidden />{tr("继续")}</button>
      {onClose && <button onClick={onClose} aria-label={tr("关闭悬浮入口")} className="press -ml-1 grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-3"><X className="h-4 w-4" aria-hidden /></button>}
    </div>
  )
}
