import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { ChevronRight } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChartCard, CalendarHeat, Columns, HBars, BulletBars, Ring, Pictograph } from '@/components/charts'
import { Dish } from '@/art'
import { useApp } from '@/store/app'
import { stats, rangeOf, calendarDays, durationBuckets, mdCN, type Period } from '@/lib/stats'
import { RECIPE } from '@/data/recipes'
import { TODAY } from '@/data/misc'
import type { CookRecord } from '@/data/records'

type Tab = 'activity' | 'duration' | 'often' | 'pairing'

/** M08 下厨回顾详情 */
export default function M08({ tab: t0 = 'activity', period: p0 = 30, date: d0, cat: c0 }: { tab?: Tab; period?: Period; date?: string; cat?: string }) {
  const records = useApp((s) => s.records)
  const push = useApp((s) => s.push)
  const [period, setPeriod] = React.useState<Period>(p0)
  const [tab, setTab] = React.useState<Tab>(t0)
  const [date, setDate] = React.useState<string | null>(d0 ?? (t0 === 'activity' ? '2026-11-16' : null))
  const [bucket, setBucket] = React.useState<number | null>(null)
  const [mode, setMode] = React.useState<'cat' | 'tag'>('cat')
  const [sel, setSel] = React.useState<number | null>(null)
  const s = React.useMemo(() => stats(records, period), [records, period])
  const days = React.useMemo(() => calendarDays(records, period), [records, period])
  const buckets = React.useMemo(() => durationBuckets(records, period), [records, period])
  React.useEffect(() => { if (c0) { const i = s.cats.findIndex((c) => c.label === c0); if (i >= 0) setSel(i) } }, [c0, s.cats])
  const range = rangeOf(period)

  let related: CookRecord[] = [], relTitle = ''
  if (tab === 'activity' && date) { related = s.rs.filter((r) => r.date === date); relTitle = trf("{0} · {1} 次", mdCN(date), related.length) }
  if (tab === 'duration') { const b = bucket !== null ? buckets[bucket] : null; related = s.rs.filter((r) => r.minutes && (!b || (r.date >= b.start && r.date <= b.end))); relTitle = b ? trf("{0}起 · 平均 {1} 分钟 · {2} 次", mdCN(b.start), b.value ?? '—', b.n) : trf("全部 {0} 次有效记录", related.length) }
  if (tab === 'often') { const item = sel !== null ? (mode === 'cat' ? s.cats[sel] : s.tags[sel]) : null; related = item ? s.rs.filter((r) => (mode === 'cat' ? r.cat === item.label : r.tags.includes(item.label))) : []; relTitle = item ? trf("{0} · {1} 次", tr(item.label), item.value) : tr("点选条形查看记录") }
  if (tab === 'pairing') { const g = sel !== null ? s.groups[sel] : null; related = g ? s.rs.filter((r) => r.groups?.includes(g.label)) : []; relTitle = g ? trf("含{0} · {1}/{2} 次", tr(g.label), g.value, s.classified) : tr("点选食材组查看记录") }

  return (
    <Page>
      <NavBar title={tr("下厨回顾")} subtitle={range.label} />
      <div className="sticky top-[calc(var(--safe-top)+52px)] z-20 space-y-2 bg-bg/90 px-gutter pb-3 backdrop-blur-xl">
        <Segmented value={String(period) as any} onChange={(v) => { setPeriod(+v as Period); setBucket(null) }} options={[{ value: '7', label: tr("7 天") }, { value: '30', label: tr("30 天") }, { value: '90', label: tr("90 天") }]} />
        <Tabs value={tab} onValueChange={(v) => { setTab(v as Tab); setSel(null) }}><TabsList className="w-full">{[['activity', '活动'], ['duration', '时长'], ['often', '常做'], ['pairing', '搭配']].map(([k, l]) => <TabsTrigger key={k} value={k}>{tr(l)}</TabsTrigger>)}</TabsList></Tabs>
      </div>
      <div className="space-y-3 px-gutter">
        {tab === 'activity' && (
          <ChartCard level={2} title={trf("{0} 天保存 {1} 次", period, s.count)} sub={trf("{0} · 每格一天 · 点日期回看", range.label)} table={{ head: ['日期', '次数'], rows: days.filter((d) => d.inRange && d.count).map((d) => [mdCN(d.date), d.count]) }}>
            {period === 90 ? (
              <Pictograph rows={Array.from({ length: 13 }, (_, k) => { const w = days.filter((d) => d.inRange).slice(k * 7, k * 7 + 7); return { label: w[0] ? `${+w[0].date.slice(5, 7)}/${+w[0].date.slice(8)}` : '', value: w.reduce((a, b) => a + b.count, 0), art: 'cooking' } }).filter((x) => x.label)} unit={1} unitLabel={tr("1 次保存")} highlight={12} />
            ) : <CalendarHeat days={days} selected={date} today={TODAY} onSelect={setDate} />}
            {date && period !== 90 && <p className="mt-3 rounded-thumb bg-violet-mist px-3 py-2 text-footnote font-bold text-primary-700">{trf("{0} · {1} 次{2}", mdCN(date), days.find((d) => d.date === date)?.count ?? 0, !days.find((d) => d.date === date)?.count && tr(" · 当天无记录"))}</p>}
          </ChartCard>
        )}
        {tab === 'duration' && (
          <ChartCard level={2} title={trf("平均 {0} 分钟 · {1}/{2} 次有耗时", s.avg ?? '—', s.timed, s.count)} sub={period === 7 ? tr("按天 · 纵轴为分钟，从 0 起") : tr("按 7 天分桶的平均耗时（分钟）")} foot={tr("总体均值 = 全部有效记录的算术平均；未记录与终止的会话不计")}
            table={{ head: ['起始', '平均分钟', '次数'], rows: buckets.map((b) => [b.label, b.value ?? tr("空"), b.n]) }}>
            {s.timed < 2 ? <p className="py-6 text-center text-footnote text-ink-3">{tr("有效时长不足 2 次，暂不绘制趋势")}</p> : <Columns data={buckets} selected={bucket} onSelect={(i) => setBucket(bucket === i ? null : i)} />}
          </ChartCard>
        )}
        {tab === 'often' && (
          <ChartCard level={2} title={mode === 'cat' ? trf("{0}最多 · 分母 {1} 次", s.cats[0] ? tr(s.cats[0].label) : '—', s.count) : trf("{0}最常用", s.tags[0] ? tr(s.tags[0].label) : '—')} sub={mode === 'cat' ? tr("每条记录只计主类别") : tr("同一记录内某食材只计一次，可跨类")}
            action={<Segmented size="sm" className="w-[148px]" value={mode} onChange={(v) => { setMode(v); setSel(null) }} options={[{ value: 'cat', label: tr("菜品类型") }, { value: 'tag', label: tr("常做食材") }]} />}
            table={{ head: [mode === 'cat' ? tr("类别") : tr("食材"), '次数'], rows: (mode === 'cat' ? s.cats : s.tags).map((c) => [c.label, c.value]) }} foot={tr("行为回顾，不会写回你的口味设置")}>
            <HBars data={mode === 'cat' ? s.cats : s.tags} max={mode === 'cat' ? undefined : s.count / 2} selected={sel} onSelect={(i) => setSel(sel === i ? null : i)} />
          </ChartCard>
        )}
        {tab === 'pairing' && (<>
          <ChartCard level={2} title={tr("食材组出现次数")} sub={trf("共同分母 {0} 次有分类记录 · 一条可含多组", s.classified)} table={{ head: ['食材组', '次数', '分母'], rows: s.groups.map((g) => [g.label, g.value, s.classified]) }}
            action={<Ring value={s.classified} total={s.count} size={60} label={tr("有分类记录")} />}>
            <HBars data={s.groups} max={s.classified} selected={sel} onSelect={(i) => setSel(sel === i ? null : i)} labelW={70} />
            <p className="mt-2 text-caption text-ink-3">{trf("{0} 条记录未分类，已从分母排除", s.count - s.classified)}</p>
          </ChartCard>
          <ChartCard level={2} title={tr("对照目标：水果和奶类偏少")} sub={tr("目标每 30 天出现 6 次以上")}>
            <BulletBars data={s.groups.map((g) => ({ label: g.label.replace('类', ''), value: g.value }))} bands={[3, 8]} target={6} max={Math.max(10, s.classified)} />
          </ChartCard>
          <section className="rounded-panel bg-card p-4 shadow-card"><h2 className="text-headline text-ink">{tr("每份配方估算")}</h2><p className="mt-1 text-footnote text-ink-3">{tr("暂无可核验的配方营养数据。能量、蛋白质、脂肪、碳水需逐条核对来源后显示。")}</p></section>
        </>)}

        <section>
          <h2 className="px-1 pb-2 pt-2 text-headline text-ink">{relTitle}</h2>
          {related.length ? (
            <div className="rounded-card bg-card px-3 shadow-card">
              {related.map((r) => (
                <button key={r.id} onClick={() => push('M05', { id: r.id })} className="press-soft flex min-h-[64px] w-full items-center gap-3 border-b border-line text-left last:border-0">
                  <Dish art={RECIPE[r.recipeId].art} bg="soft" className="h-12 w-12 shrink-0" rounded="rounded-thumb" steam={false} />
                  <span className="flex-1"><span className="block text-callout font-bold text-ink">{r.name}</span><span className="text-caption text-ink-3">{mdCN(r.date)} · {tr(r.cat)}</span></span>
                  <span className="tnum text-footnote font-bold text-ink-2">{r.minutes ? trf("{0} 分", r.minutes) : tr("未记录")}</span><ChevronRight className="h-4 w-4 text-ink-3" />
                </button>
              ))}
            </div>
          ) : <p className="rounded-card bg-card p-4 text-center text-footnote text-ink-3 shadow-card">{tab === 'activity' && date ? tr("当天没有保存的记录") : tr("选择图中的一项后在这里显示相关记录")}</p>}
          {(tab === 'activity' && date) && <button onClick={() => push('M04', { date })} className="press-soft mt-1 flex h-11 items-center px-1 text-footnote font-bold text-primary">{tr("在做过记录中查看")}<ChevronRight className="h-4 w-4" /></button>}
        </section>
        <p className="px-1 text-caption text-ink-3">{tr("数据口径：只统计已保存记录，按烹饪日期（北京时间）归属；删除记录会同步重算。")}</p>
      </div>
    </Page>
  )
}
