import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { ChevronLeft, ChevronRight, LocateFixed } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { Art } from '@/art'
import { useApp } from '@/store/app'
import { termsOfYear, fmtMDshort, lunar, fmtTime, TERM_ORDER } from '@/lib/solar'
import { TERMS, SEASON_COLOR, type Season } from '@/data/terms'
import { DEMO_NOW } from '@/data/misc'
import { cn } from '@/lib/utils'

const topIn = (el: HTMLElement, c: HTMLElement) => el.getBoundingClientRect().top - c.getBoundingClientRect().top + c.scrollTop

const SEASONS: { id: Season; label: string; range: number[] }[] = [
  { id: 'spring', label: tr("春"), range: [2, 3, 4, 5, 6, 7] },
  { id: 'summer', label: tr("夏"), range: [8, 9, 10, 11, 12, 13] },
  { id: 'autumn', label: tr("秋"), range: [14, 15, 16, 17, 18, 19] },
  { id: 'winter', label: tr("冬"), range: [20, 21, 22, 23, 24, 25] }, // 24/25 = next year's 小寒/大寒
]

/** J04 节气日历 — year switcher, season anchors and a vertical timeline. */
export default function J04() {
  const push = useApp((s) => s.push)
  const [year, setYear] = React.useState(2026)
  const [season, setSeason] = React.useState<Season>('winter')
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const rows = React.useMemo(() => {
    const a = termsOfYear(year), b = termsOfYear(year + 1)
    return SEASONS.map((s) => ({ ...s, items: s.range.map((i) => (i < 24 ? a[i] : { ...b[i - 24] })) }))
  }, [year])
  const all = rows.flatMap((r) => r.items)
  const curIdx = all.reduce((k, t, i) => (t.start <= DEMO_NOW ? i : k), -1)
  const cur = curIdx >= 0 && all[curIdx + 1] && all[curIdx + 1].start > DEMO_NOW ? all[curIdx] : null
  const jump = (s: Season, smooth = true) => {
    setSeason(s)
    const el = scrollRef.current?.querySelector(`[data-season=${s}]`) as HTMLElement | null
    if (el && scrollRef.current) scrollRef.current.scrollTo({ top: topIn(el, scrollRef.current) - 150, behavior: smooth && !useApp.getState().settings.reduceMotion ? 'smooth' : 'auto' })
  }
  React.useEffect(() => { setTimeout(() => { const el = scrollRef.current?.querySelector('[data-current]') as HTMLElement | null; if (el && scrollRef.current) scrollRef.current.scrollTop = topIn(el, scrollRef.current) - 260 }, 350) }, [])

  return (
    <Page innerRef={scrollRef}>
      <NavBar title={tr("节气日历")} subtitle={tr("交节时刻按北京时间计算")} />
      <div className="sticky top-[calc(var(--safe-top)+52px)] z-30 bg-bg/90 px-gutter pb-3 pt-1 backdrop-blur-xl">
        <div className="flex items-center justify-between rounded-card bg-card p-1 shadow-card">
          <button aria-label={tr("上一年")} onClick={() => setYear(year - 1)} className="press grid h-11 w-11 place-items-center rounded-full"><ChevronLeft className="h-5 w-5" /></button>
          <span className="tnum text-title-3 text-ink">{trf("{0} 年", year)}</span>
          <button aria-label={tr("下一年")} onClick={() => setYear(year + 1)} className="press grid h-11 w-11 place-items-center rounded-full"><ChevronRight className="h-5 w-5" /></button>
          <button onClick={() => { setYear(2026); setTimeout(() => { const el = scrollRef.current?.querySelector('[data-current]') as HTMLElement; el && scrollRef.current!.scrollTo({ top: topIn(el, scrollRef.current!) - 260, behavior: 'smooth' }) }, 60); setSeason('winter') }}
            className="press mr-1 flex h-9 items-center gap-1 rounded-full bg-violet-soft px-3 text-footnote font-bold text-violet-ink"><LocateFixed className="h-4 w-4" />{tr("回到当前")}</button>
        </div>
        <Segmented className="mt-2" value={season} onChange={(s) => jump(s)} options={SEASONS.map((s) => ({ value: s.id, label: s.label + tr("季") }))} />
      </div>
      <div className="px-gutter">
        {rows.map((s) => (
          <section key={s.id} data-season={s.id} className="pb-2">
            <h2 className="flex items-center gap-2 pb-2 pt-3 text-headline" style={{ color: 'rgb(var(--c-accent-ink))' }}>
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: SEASON_COLOR[s.id] }} />{trf("{0}季 · 6 个节气", s.label)}</h2>
            <ol className="relative">
              <span className="absolute bottom-3 left-[59px] top-3 w-0.5 bg-line" aria-hidden />
              {s.items.map((t) => {
                const T = TERMS[t.id]
                const isCur = cur && cur.id === t.id && cur.start.getTime() === t.start.getTime()
                const past = !isCur && t.start < DEMO_NOW
                return (
                  <li key={t.id + t.start.getTime()} {...(isCur ? { 'data-current': '' } : {})}>
                    <button onClick={() => push('J05', { id: t.id, year: t.start.getFullYear() })} className="press flex w-full items-center gap-3 py-1.5 text-left">
                      <span className="tnum w-[46px] shrink-0 text-right text-footnote font-bold text-ink-2">{fmtMDshort(t.start)}</span>
                      <span className={cn('relative z-[1] h-3.5 w-3.5 shrink-0 rounded-full border-2', isCur ? 'border-action-pressed bg-action ring-4 ring-violet-soft' : past ? 'border-muted bg-muted' : 'border-action-pressed bg-card')} />
                      <span className={cn('flex min-w-0 flex-1 items-center gap-3 rounded-card p-2.5 pr-3', isCur ? 'bg-night text-white shadow-float' : past ? 'bg-card/70 shadow-none ring-1 ring-line' : 'bg-card shadow-card')}>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2"><span className={cn('font-serif text-title-3', isCur ? 'text-sun' : 'text-ink')}>{T.name}</span>
                            <span className={cn('rounded-full px-1.5 py-px text-micro font-bold', isCur ? 'bg-sun text-onlight' : past ? 'bg-fill text-ink-3' : 'bg-violet-soft text-violet-ink')}>{isCur ? tr("当前") : past ? tr("已过") : tr("将至")}</span></span>
                          <span className={cn('block truncate text-caption', isCur ? 'text-white/70' : 'text-ink-3')}>{trf("{0} · {1} 交节", lunar(t.start) ?? '', fmtTime(t.start))}</span>
                        </span>
                        <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-thumb', isCur ? 'bg-white/10' : 'bg-violet-mist')}><Art name={T.icon} size={28} /></span>
                        <ChevronRight className={cn('h-4 w-4 shrink-0', isCur ? 'text-white/60' : 'text-ink-3')} />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </section>
        ))}
        <p className="pt-2 text-center text-caption text-ink-3">{trf("共 {0} 个节气 · 时刻按 Meeus 天文算法计算，误差约 ±15 分钟", TERM_ORDER.length)}</p>
      </div>
    </Page>
  )
}
