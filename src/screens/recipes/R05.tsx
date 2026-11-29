import { tr, trf, isEn, joinT } from '@/lib/i18n'
import * as React from 'react'
import { appNow } from '@/lib/clock'
import { Flame, Carrot, CookingPot, Clock, AlertTriangle } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/dialog'
import { Dish } from '@/art'
import { useApp } from '@/store/app'
import { RECIPE } from '@/data/recipes'

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.round(s % 60)).padStart(2, '0')}`
const ago = (t: number) => new Intl.DateTimeFormat(isEn() ? 'en-GB' : 'zh-CN', { month: isEn() ? 'short' : 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Shanghai' }).format(new Date(t)).replace(/(\d+)月(\d+)日/, '$1 月 $2 日 ')

/** R05 恢复跟做 — re-verify heat, food and tools before returning to the paused step. */
export default function R05({ sessionId }: { sessionId: string }) {
  const s = useApp((st) => st.sessions.find((x) => x.id === sessionId))
  const push = useApp((st) => st.push)
  const pop = useApp((st) => st.pop)
  const endSession = useApp((st) => st.endSession)
  const update = useApp((st) => st.updateSession)
  const [checks, setChecks] = React.useState<string[]>([])
  const [end, setEnd] = React.useState(false)
  if (!s) return (
    <Page tabBar={false}><NavBar title={tr("恢复跟做")} /><div className="px-gutter pt-10 text-center"><p className="text-callout text-ink-2">{tr("这次跟做已经结束或无法恢复。")}</p><Button className="mt-4" onClick={pop}>{tr("返回食谱")}</Button></div></Page>
  )
  const r = RECIPE[s.recipeId]
  const step = r.steps[s.step]
  const hours = s.pausedAt ? (appNow().getTime() - s.pausedAt) / 36e5 : 0
  const items = [
    { id: 'heat', Icon: Flame, title: tr("热源"), text: tr("确认灶具已关闭；继续时重新开中小火") },
    { id: 'food', Icon: Carrot, title: tr("现有食材"), text: hours > 2 ? trf("已暂停约 {0} 小时：锅内鸡汤需冷藏过，重新煮沸 3 分钟后再继续", Math.round(hours)) : tr("锅内食材状态正常") },
    { id: 'tool', Icon: CookingPot, title: tr("厨具"), text: trf("{0}在灶上，锅中水量不少于一半", joinT(r.tools)) },
  ]
  const ok = checks.length === items.length
  return (
    <Page tabBar={false} bottom={
      <div className="glass rounded-[30px] p-1.5">
        <Button className="w-full" disabled={!ok} onClick={() => { update(s.id, { pausedAt: null }); pop(); push('R04', { sessionId: s.id }) }}>{ok ? trf("回到第 {0} 步", s.step + 1) : trf("还需核对 {0} 项", items.length - checks.length)}</Button>
      </div>}>
      <NavBar title={tr("恢复跟做")} />
      <div className="px-gutter">
        <div className="overflow-hidden rounded-panel bg-night text-white shadow-float">
          <Dish art={r.art} bg="night" className="h-[140px] w-full" />
          <div className="p-4 pt-2">
            <div className="text-title-2">{r.name}</div>
            <div className="mt-1 text-subhead text-white/70">{trf("第 {0}/{1} 步 · {2}", s.step + 1, r.steps.length, step.t)}</div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-inner bg-white/10 p-3"><div className="flex items-center gap-1 text-caption text-white/60"><Clock className="h-3.5 w-3.5" />{tr("暂停于")}</div><div className="text-callout font-bold">{s.pausedAt ? ago(s.pausedAt) : tr("刚刚")}</div></div>
              <div className="rounded-inner bg-white/10 p-3"><div className="text-caption text-white/60">{tr("本步计时剩余")}</div><div className="tnum font-display text-title-2 text-sun">{s.timer ? mmss(s.timer.remaining) : tr("无计时")}</div></div>
            </div>
          </div>
        </div>
        {hours > 2 && <p className="mt-3 flex items-start gap-2 rounded-input bg-sun-soft p-3 text-footnote text-[#6B4C00]"><AlertTriangle className="mt-px h-4 w-4 shrink-0" />{tr("暂停时间较长，请先观察：汤面无异味、无气泡浑浊，再继续。")}</p>}
        <h2 className="mt-5 text-headline text-ink">{tr("继续前核对")}</h2>
        <div className="mt-2 rounded-panel bg-card px-3 shadow-card">
          {items.map(({ id, Icon, title, text }) => (
            <label key={id} className="flex min-h-[64px] items-center gap-2 border-b border-line py-2 last:border-0">
              <Checkbox tone="ok" checked={checks.includes(id)} onCheckedChange={(v) => setChecks((c) => (v ? [...c, id] : c.filter((x) => x !== id)))} className="-ml-1.5" />
              <span className="grid h-10 w-10 place-items-center rounded-thumb bg-violet-mist"><Icon className="h-5 w-5 text-primary" /></span>
              <span className="flex-1"><span className="block text-callout font-bold text-ink">{title}</span><span className="text-caption text-ink-3">{text}</span></span>
            </label>
          ))}
        </div>
        <p className="mt-3 text-center text-caption text-ink-3">{tr("计时不会自动开始，回到步骤后由你继续。")}</p>
        <button onClick={() => setEnd(true)} className="press-soft mx-auto mt-2 block h-11 text-footnote font-bold text-bad">{tr("结束本次跟做")}</button>
      </div>
      <ConfirmDialog open={end} onOpenChange={setEnd} title={tr("结束本次跟做？")} description={tr("不会生成做过记录；首页的继续入口将移除。")} destructive confirmText={tr("结束")} onConfirm={() => { endSession(s.id); setEnd(false); pop() }} />
    </Page>
  )
}
