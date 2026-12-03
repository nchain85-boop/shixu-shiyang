import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { Check, CalendarCheck } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/ui/segmented'
import { useApp } from '@/store/app'
import { ACTIVITIES, type Activity } from '@/data/orders'
import { photoFor } from '@/data/photos'
import { appNow, ymd } from '@/lib/clock'
import { cn } from '@/lib/utils'
import { DemoNote } from '@/screens/cart/shop'

/** M16 活动中心 — seasonal cooking activities (demo). Join, check in and complete locally; state lives in the store. */
export default function M16({ id: openId }: { id?: string }) {
  const state = useApp((s) => s.activities)
  const [tab, setTab] = React.useState<'now' | 'joined' | 'done'>('now')
  const [open, setOpen] = React.useState<string | undefined>(openId)
  const done = (a: Activity) => (state[a.id]?.checkins.length ?? 0) >= a.target
  const list = ACTIVITIES.filter((a) => (tab === 'now' ? !done(a) : tab === 'joined' ? state[a.id]?.joined && !done(a) : done(a)))
  const a = ACTIVITIES.find((x) => x.id === open)
  if (a) return <Detail a={a} onBack={() => setOpen(undefined)} />
  return (
    <Page tabBar={false}>
      <NavBar title={tr("活动中心")} subtitle={tr("演示活动")} />
      <div className="px-gutter">
        <Segmented value={tab} onChange={setTab} options={[{ value: 'now', label: tr("当前活动") }, { value: 'joined', label: tr("已参加") }, { value: 'done', label: tr("已完成") }]} />
        <div className="mt-3 space-y-3">
          {list.length ? list.map((x) => {
            const st = state[x.id], n = st?.checkins.length ?? 0
            return (
              <button key={x.id} onClick={() => setOpen(x.id)} className="press-card block w-full overflow-hidden rounded-panel bg-card text-left shadow-card">
                <span className="relative block h-[120px]">
                  <img src={photoFor(x.cover)} alt="" className="food-grade h-full w-full object-cover" />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-caption font-semibold text-onlight">{done(x) ? tr("已完成") : st?.joined ? tr("进行中") : tr("可参加")}</span>
                </span>
                <span className="block p-4">
                  <span className="block text-headline text-ink">{tr(x.title)}</span>
                  <span className="mt-0.5 block text-subhead text-ink-2">{tr(x.desc)}</span>
                  {st?.joined && <span className="mt-3 block"><span className="flex justify-between text-caption text-ink-3"><span>{trf("进度 {0}/{1} {2}", Math.min(n, x.target), x.target, tr(x.unit))}</span><span className="tnum">{x.start.slice(5)} – {x.end.slice(5)}</span></span>
                    <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-fill"><span className="block h-full rounded-full bg-action" style={{ width: `${Math.min(100, (n / x.target) * 100)}%` }} /></span></span>}
                </span>
              </button>
            )
          }) : <p className="py-12 text-center text-subhead text-ink-3">{tab === 'done' ? tr("还没有完成的活动") : tab === 'joined' ? tr("还没有参加活动") : tr("当前没有新活动")}</p>}
          <DemoNote>{tr("演示活动：参加和打卡只保存在本机，不发放真实奖励。")}</DemoNote>
        </div>
      </div>
    </Page>
  )
}

function Detail({ a, onBack }: { a: Activity; onBack: () => void }) {
  const st = useApp((s) => s.activities[a.id])
  const today = ymd(appNow())
  const n = st?.checkins.length ?? 0
  const done = n >= a.target
  const checkedToday = st?.checkins.includes(today)
  const app = useApp.getState()
  return (
    <Page tabBar={false} bottom={done ? undefined : !st?.joined
      ? <Button className="w-full" onClick={() => { app.joinActivity(a.id); app.showToast({ msg: tr("已参加活动") }) }}>{tr("参加活动")}</Button>
      : <Button className="w-full" disabled={checkedToday} onClick={() => { app.checkIn(a.id, today); app.showToast({ msg: n + 1 >= a.target ? tr("打卡成功，活动已完成！") : tr("打卡成功") }) }}>{checkedToday ? tr("今天已打卡") : tr("今日打卡")}</Button>}>
      <NavBar title={tr(a.title)} onBack={onBack} />
      <div className="px-gutter">
        <img src={photoFor(a.cover)} alt="" className="food-grade h-[180px] w-full rounded-panel object-cover" />
        <h1 className="mt-4 text-title-2 text-ink">{tr(a.title)}</h1>
        <p className="mt-1 text-callout text-ink-2">{tr(a.desc)}</p>
        <p className="tnum mt-1 text-footnote text-ink-3">{trf("活动时间 {0} – {1}", a.start, a.end)}</p>
        <section className="mt-4 rounded-panel bg-card p-4 shadow-card">
          <div className="flex items-baseline justify-between"><h2 className="text-headline text-ink">{tr("我的进度")}</h2><span className="tnum text-subhead font-semibold text-ink">{Math.min(n, a.target)}/{a.target} {tr(a.unit)}</span></div>
          <div className="mt-3 flex gap-1.5">{Array.from({ length: a.target }, (_, i) => <span key={i} className={cn('grid h-9 flex-1 place-items-center rounded-inner', i < n ? 'bg-action text-on-action' : 'bg-fill text-ink-3')}>{i < n ? <Check className="h-4 w-4" aria-hidden /> : <span className="text-caption">{i + 1}</span>}</span>)}</div>
          {!!st?.checkins.length && <p className="mt-3 flex flex-wrap items-center gap-1.5 text-caption text-ink-3"><CalendarCheck className="h-3.5 w-3.5" aria-hidden />{st.checkins.map((d) => d.slice(5)).join('、')}</p>}
          {done && <p className="mt-3 rounded-input bg-ok-soft px-3 py-2 text-subhead font-semibold text-ok">{tr("活动已完成")}</p>}
        </section>
        <section className="mt-3 rounded-panel bg-card p-4 shadow-card">
          <h2 className="text-headline text-ink">{tr("活动规则")}</h2>
          <ul className="mt-2 space-y-1.5">{a.rules.map((r) => <li key={r} className="flex gap-2 text-subhead text-ink-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-action-pressed" />{tr(r)}</li>)}</ul>
        </section>
      </div>
    </Page>
  )
}
