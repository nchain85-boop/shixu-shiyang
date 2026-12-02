import { tr, trf, comma, tSoft, isEn } from '@/lib/i18n'
/**
 * Chart kit for 时序食养 — hand-built SVG so each chart matches its reference (bullet bars,
 * calendar heat-map, pictograph, radar). Rules (dataviz skill): one axis, thin marks with 4px
 * rounded data-ends, 2px surface gaps, recessive hairline grid, text in ink tokens, a legend for
 * ≥2 series, selective direct labels, and a table view behind every chart.
 * Categorical order (light surface): warm brand set, the same in every season: 赭 red-brown, gold, pine green, slate (--s1…--s4 in index.css).
 */
import * as React from 'react'
import { Table2 } from 'lucide-react'
import { Art } from '@/art'
import { cn } from '@/lib/utils'

export const SERIES = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)']
export const MUTED = 'rgb(var(--c-muted))'
const SEQ = ['rgb(var(--c-primary) / .08)', 'rgb(var(--c-primary) / .2)', 'rgb(var(--c-primary) / .38)', 'rgb(var(--c-primary) / .58)', 'rgb(var(--c-primary) / .8)', 'rgb(var(--c-primary-700))'] // one hue, light → dark

/* ---------- Chart card: insight headline + subtitle + body + footnote + table toggle ---------- */
export function ChartCard({ title, sub, children, foot, table, className, action, level = 3 }: {
  level?: 2 | 3; title: React.ReactNode; sub?: React.ReactNode; children: React.ReactNode; foot?: React.ReactNode
  table?: { head: string[]; rows: (string | number)[][] }; className?: string; action?: React.ReactNode
}) {
  const [showTable, setShowTable] = React.useState(false)
  return (
    <section className={cn('rounded-panel bg-card p-4', className)}>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          {React.createElement(level === 2 ? 'h2' : 'h3', { className: 'text-headline font-bold leading-6 text-ink' }, title)}
          {sub && <p className="mt-0.5 text-footnote text-ink-3">{sub}</p>}
        </div>
        {action}
      </div>
      <div className="mt-2 h-px bg-line" />
      <div className="mt-3">{showTable && table ? <DataTable {...table} /> : children}</div>
      {(foot || table) && (
        <div className="mt-3 flex items-center gap-2">
          {foot && <p className="flex-1 text-caption italic text-ink-3">{foot}</p>}
          {table && (
            <button onClick={() => setShowTable((s) => !s)} aria-pressed={showTable} className="press-soft ml-auto flex h-9 items-center gap-1 rounded-full px-2 text-caption font-bold text-primary">
              <Table2 className="h-3.5 w-3.5" />{showTable ? tr("查看图表") : tr("查看数据")}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
export function DataTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <table className="w-full text-footnote">
      <thead><tr className="border-b border-line text-left text-ink-3">{head.map((h, i) => <th key={h} className={cn('py-1.5 font-medium', i && 'text-right')}>{tSoft(h)}</th>)}</tr></thead>
      <tbody className="divide-y divide-line">{rows.map((r, i) => <tr key={i}>{r.map((c, k) => <td key={k} className={cn('tnum py-1.5 text-ink', k && 'text-right font-bold')}>{typeof c === 'string' ? tSoft(c) : c}</td>)}</tr>)}</tbody>
    </table>
  )
}
export function Legend({ items }: { items: { label: string; color: string; value?: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1 text-caption text-ink-2">
      {items.map((i) => <li key={i.label} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: i.color }} />{i.label}{i.value && <b className="tnum text-ink">{i.value}</b>}</li>)}
    </ul>
  )
}
function Tip({ x, y, children }: { x: number; y: number; children: React.ReactNode }) {
  return <div className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-[10px] bg-night px-2.5 py-1.5 text-caption font-bold text-white shadow-float" style={{ left: x, top: y - 6 }}>{children}</div>
}

/* ---------- Donut (macros, preference split) ---------- */
export function Donut({ data, size = 132, thickness = 16, center, label }: {
  data: { label: string; value: number; color: string }[]; size?: number; thickness?: number; center?: React.ReactNode; label: string
}) {
  const [hover, setHover] = React.useState<number | null>(null)
  const total = data.reduce((s, d) => s + d.value, 0) || 1
  const r = size / 2 - thickness / 2 - 2, c = 2 * Math.PI * r, gap = 2
  let acc = 0
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={trf("{0}：{1}", label, data.map((d) => `${d.label}${Math.round((d.value / total) * 100)}%`).join(comma()))}>
      <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {data.map((d, i) => {
          const len = (d.value / total) * c
          const el = (
            <circle key={d.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={d.color} strokeWidth={hover === i ? thickness + 4 : thickness}
              strokeDasharray={`${Math.max(0, len - gap)} ${c}`} strokeDashoffset={-acc} className="cursor-pointer transition-all duration-200"
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onClick={() => setHover(hover === i ? null : i)} />
          )
          acc += len
          return el
        })}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        {hover !== null ? <div><div className="tnum text-title-3 text-ink">{Math.round((data[hover].value / total) * 100)}%</div><div className="text-micro text-ink-3">{data[hover].label}</div></div> : center}
      </div>
    </div>
  )
}
export function MacroDonut({ p, f, c, kcal, size = 120 }: { p: number; f: number; c: number; kcal?: number; size?: number }) {
  // share of energy: protein & carbs 4 kcal/g, fat 9 kcal/g
  return (
    <Donut size={size} label={tr("三大营养素供能占比")}
      data={[{ label: tr("蛋白质"), value: p * 4, color: SERIES[0] }, { label: tr("脂肪"), value: f * 9, color: SERIES[1] }, { label: tr("碳水"), value: c * 4, color: SERIES[2] }]}
      center={<div><div className="tnum text-title-3 text-ink">{kcal ?? Math.round(p * 4 + f * 9 + c * 4)}</div><div className="text-micro text-ink-3">kcal</div></div>} />
  )
}

/* ---------- Horizontal bars (常做什么) — first bar highlighted, the rest muted ---------- */
export function HBars({ data, max, unit = tr("次"), highlight = 0, onSelect, selected, labelW = isEn() ? 88 : 72 }: {
  data: { label: string; value: number; art?: string }[]; max?: number; unit?: string; highlight?: number; onSelect?: (i: number) => void; selected?: number | null; labelW?: number
}) {
  const m = max ?? Math.max(...data.map((d) => d.value), 1)
  return (
    <ul className="space-y-1">
      {data.map((d, i) => {
        const on = selected != null ? selected === i : i === highlight
        return (
          <li key={d.label}>
            <button onClick={() => onSelect?.(i)} aria-pressed={selected === i} className={cn('flex min-h-[40px] w-full items-center gap-2 rounded-[12px] px-1 text-left', onSelect && 'press-soft', selected === i && 'bg-violet-mist')}>
              <span className="flex shrink-0 items-center gap-1.5 text-footnote text-ink-2" style={{ width: labelW }}>{d.art && <Art name={d.art} size={18} />}<span className="truncate">{tSoft(d.label)}</span></span>
              <span className="relative h-5 flex-1">
                <span className="absolute inset-y-0 left-0 rounded-r-[4px] transition-all duration-500" style={{ width: `${(d.value / m) * 100}%`, background: on ? SERIES[0] : MUTED }} />
              </span>
              <span className="tnum w-12 shrink-0 text-right text-footnote font-bold text-ink">{d.value}<span className="ml-0.5 text-caption font-normal text-ink-3">{unit}</span></span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/* ---------- Bullet bars (image 5): qualitative bands + target marker ---------- */
export function BulletBars({ data, bands, target, max, unit = '' , fmt = (v: number) => String(v) }: {
  data: { label: string; value: number }[]; bands: [number, number]; target: number; max: number; unit?: string; fmt?: (v: number) => string
}) {
  const [hover, setHover] = React.useState<number | null>(null)
  const pct = (v: number) => `${(v / max) * 100}%`
  return (
    <div>
      <div className="space-y-2.5">
        {data.map((d, i) => (
          <div key={d.label} className="flex items-center gap-2" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <span className={cn("shrink-0 text-footnote text-ink-2", isEn() ? "w-[76px]" : "w-[60px]")}>{tSoft(d.label)}</span>
            <div className="relative h-7 flex-1">
              <div className="absolute inset-y-0 rounded-[4px] bg-fill/60" style={{ left: pct(bands[0]), width: `calc(${pct(bands[1])} - ${pct(bands[0])})` }} />
              <div className="absolute inset-y-0 right-0 rounded-r-[4px] bg-line" style={{ left: pct(bands[1]) }} />
              <div className={cn('absolute left-0 top-1.5 h-4 rounded-r-[4px] transition-all duration-500', hover === i && 'brightness-110')} style={{ width: pct(Math.min(d.value, max)), background: d.value >= target ? SERIES[0] : 'rgb(var(--c-primary) / .55)' }} />
              <span className="tnum absolute top-1.5 -translate-x-full pr-1.5 text-micro font-bold leading-4 text-white" style={{ left: pct(Math.min(d.value, max)) }}>{fmt(d.value)}</span>
              <div className="absolute -bottom-0.5 -top-0.5 w-0.5 bg-ink" style={{ left: pct(target) }} />
            </div>
          </div>
        ))}
      </div>
      <div className={cn("relative mt-1.5 h-8", isEn() ? "ml-[84px]" : "ml-[68px]")}>
        <span className="absolute text-micro text-ink-3" style={{ left: pct(bands[0]) }}><span className="-translate-x-1/2">{fmt(bands[0])}{unit}</span><br /><i>{tr("未达标")}</i></span>
        <span className="absolute font-bold text-ink" style={{ left: pct(target), transform: 'translateX(-50%)' }}>{trf("目标 {0}", fmt(target))}</span>
        <span className="absolute right-0 text-right">{fmt(max)}{unit}<br /><i>{tr("超出目标")}</i></span>
      </div>
    </div>
  )
}

/* ---------- Calendar heat-map (image 6): weeks as rows, Mon–Sun columns ---------- */
export function CalendarHeat({ days, selected, onSelect, today }: {
  days: { date: string; count: number; inRange: boolean }[]; selected?: string | null; onSelect?: (d: string) => void; today?: string
}) {
  const weeks: typeof days[] = []
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7))
  // Warm ochre scale in the brand's colours: pale yellow → brand yellow → ochre (赭)
  const color = (n: number) => (n === 0 ? 'rgb(var(--c-fill))' : n === 1 ? '#F7D878' : n === 2 ? '#E9A800' : 'rgb(var(--c-primary))')
  return (
    <div>
      <div className="grid grid-cols-[34px_repeat(7,1fr)] gap-1 text-center text-micro text-ink-3">
        <span />{['一', '二', '三', '四', '五', '六', '日'].map((d) => <span key={d}>{tr(d)}</span>)}
      </div>
      <div className="mt-1 space-y-1">
        {weeks.map((w, k) => (
          <div key={k} className="grid grid-cols-[34px_repeat(7,1fr)] gap-1">
            <span className="tnum self-center text-micro text-ink-3">{w[0].date.slice(5).replace('-', '/')}</span>
            {w.map((d) => (
              <button key={d.date} disabled={!d.inRange} onClick={() => onSelect?.(d.date)}
                aria-label={trf("{0} 月 {1} 日 · {2}", +d.date.slice(5, 7), +d.date.slice(8), d.inRange ? trf("{0} 次", d.count) : tr("不在范围内"))}
                className={cn('relative aspect-square rounded-[6px] transition-transform', d.inRange ? 'press' : 'opacity-40', selected === d.date && 'ring-2 ring-ink ring-offset-1', today === d.date && selected !== d.date && 'ring-2 ring-sun-deep ring-offset-1')}
                style={{ background: d.inRange ? color(d.count) : 'transparent', border: d.inRange ? 'none' : '1px dashed rgb(var(--c-line))' }}>
                {d.count > 1 && <span className={cn('absolute inset-0 grid place-items-center text-[10px] font-bold', d.count >= 3 ? 'text-white' : 'text-[#3A2A00]')}>{d.count}</span>}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-3 text-micro text-ink-3">
        {[['0', 0], [trf('{0} 次', 1), 1], [trf('{0} 次', 2), 2], [trf('{0} 次', '3+'), 3]].map(([l, n]) => <span key={l} className="flex items-center gap-1"><span className="h-3 w-3 rounded-[3px]" style={{ background: color(n as number) }} />{l}</span>)}
        {today && <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-[3px] ring-2 ring-sun-deep" />{tr("今天")}</span>}
      </div>
    </div>
  )
}

/* ---------- Matrix heat-map: month × category (seasonal habits) ---------- */
export function MatrixHeat({ rows, cols, highlightCol }: { rows: { label: string; counts: number[] }[]; cols: string[]; highlightCol?: number }) {
  const [hover, setHover] = React.useState<{ r: number; c: number; x: number; y: number } | null>(null)
  const max = Math.max(...rows.flatMap((r) => r.counts))
  const step = (v: number) => SEQ[Math.min(SEQ.length - 1, Math.round((v / max) * (SEQ.length - 1)))]
  return (
    <div className="relative">
      <div className="grid gap-[3px]" style={{ gridTemplateColumns: `56px repeat(${cols.length}, 1fr)` }}>
        <span />{cols.map((c, i) => <span key={c} className={cn('text-center text-[10px]', i === highlightCol ? 'font-bold text-ink' : 'text-ink-3')}>{c}</span>)}
        {rows.map((r, ri) => (
          <React.Fragment key={r.label}>
            <span className="self-center truncate text-right text-caption text-ink-2 pr-1">{tSoft(r.label)}</span>
            {r.counts.map((v, ci) => (
              <span key={ci} className={cn('grid aspect-square place-items-center rounded-[5px] text-[10px] font-bold', ci === highlightCol && 'ring-1 ring-ink/40')}
                style={{ background: step(v), color: v / max > 0.5 ? '#fff' : 'rgb(var(--c-ink-2))' }}
                onMouseEnter={(e) => { const b = (e.target as HTMLElement).getBoundingClientRect(), p = (e.target as HTMLElement).closest('.relative')!.getBoundingClientRect(); setHover({ r: ri, c: ci, x: b.left - p.left + b.width / 2, y: b.top - p.top }) }}
                onMouseLeave={() => setHover(null)}>{v || ''}</span>
            ))}
          </React.Fragment>
        ))}
      </div>
      {hover && <Tip x={hover.x} y={hover.y}>{trf("{0} · {1} · {2} 次", rows[hover.r].label, cols[hover.c], rows[hover.r].counts[hover.c])}</Tip>}
      <div className="mt-2 flex items-center gap-1 text-micro text-ink-3">{trf("少{0}多", SEQ.map((c) => <span key={c} className="h-2.5 w-5 rounded-[2px]" style={{ background: c }} />))}</div>
    </div>
  )
}

/* ---------- Pictograph (image 7): 1 icon = N units, one row highlighted ---------- */
export function Pictograph({ rows, unit, unitLabel, highlight }: { rows: { label: string; value: number; art: string }[]; unit: number; unitLabel: string; highlight?: number }) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-1.5 text-caption font-bold text-ink-2"><Art name={rows[0].art} size={16} /> = {unitLabel}</p>
      <ul className="space-y-1.5">
        {rows.map((r, i) => {
          const n = Math.round(r.value / unit), on = i === highlight
          return (
            <li key={r.label} className="flex min-h-[30px] items-center gap-2">
              <span className="w-12 shrink-0 text-right text-footnote text-ink-2">{r.label}</span>
              <span className="tnum w-7 shrink-0 text-footnote font-bold text-ink">{r.value}</span>
              <span className="flex flex-1 flex-wrap gap-0.5">
                {Array.from({ length: Math.min(n, 14) }, (_, k) => <Art key={k} name={r.art} size={18} className={cn(!on && 'opacity-35 grayscale')} />)}
                {n > 14 && <span className="text-caption text-ink-3">+{n - 14}</span>}
                {n === 0 && <span className="text-caption text-ink-3">—</span>}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ---------- Radar (image 8): pentagon, 0–100 coverage per axis ---------- */
export function Radar({ axes, values, size = 240 }: { axes: string[]; values: number[]; size?: number }) {
  const [hover, setHover] = React.useState<number | null>(null)
  const cx = size / 2, cy = size / 2 + 6, R = size / 2 - 38, n = axes.length
  const pt = (i: number, v: number) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v] }
  const poly = (v: (i: number) => number) => axes.map((_, i) => pt(i, v(i)).join(',')).join(' ')
  return (
    <svg viewBox={`0 0 ${size} ${size + 6}`} className="mx-auto w-full max-w-[280px]" role="img" aria-label={axes.map((a, i) => `${tr(a)} ${values[i]}%`).join(comma())}>
      {[0.25, 0.5, 0.75, 1].map((s) => <polygon key={s} points={poly(() => s)} fill={s === 1 ? 'rgb(var(--c-fill) / .5)' : 'none'} stroke="rgb(var(--c-line))" strokeWidth="1" />)}
      {axes.map((_, i) => { const [x, y] = pt(i, 1); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgb(var(--c-line))" /> })}
      <polygon points={poly((i) => values[i] / 100)} fill={SERIES[0]} fillOpacity=".85" stroke={SERIES[0]} strokeWidth="2" strokeLinejoin="round" />
      {axes.map((a, i) => {
        const [x, y] = pt(i, values[i] / 100), [lx, ly] = pt(i, 1.22)
        return (
          <g key={a} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onClick={() => setHover(hover === i ? null : i)} className="cursor-pointer">
            <circle cx={x} cy={y} r={hover === i ? 6 : 4} fill={SERIES[0]} stroke="#fff" strokeWidth="2" />
            <circle cx={x} cy={y} r={14} fill="transparent" />
            <text x={lx} y={ly - 5} textAnchor="middle" className="fill-ink text-micro font-bold">{tr(a)}</text>
            <text x={lx} y={ly + 9} textAnchor="middle" className="fill-ink-3 text-micro tnum">{values[i]}%</text>
          </g>
        )
      })}
    </svg>
  )
}

/* ---------- Line chart (trend) with crosshair tooltip ---------- */
export function LineChart({ points, unit = tr("分钟"), height = 150, target }: { points: { label: string; value: number | null }[]; unit?: string; height?: number; target?: number }) {
  const [hover, setHover] = React.useState<number | null>(null)
  const ref = React.useRef<HTMLDivElement>(null)
  const W = 320, H = height, padL = 28, padB = 22, padT = 12
  const vals = points.map((p) => p.value).filter((v): v is number => v !== null)
  const max = Math.ceil(Math.max(...vals, target ?? 0) / 10) * 10 + 10
  const x = (i: number) => padL + (i * (W - padL - 8)) / (points.length - 1)
  const y = (v: number) => padT + (1 - v / max) * (H - padT - padB)
  const segs: string[] = []; let cur = ''
  points.forEach((p, i) => { if (p.value === null) { if (cur) segs.push(cur); cur = '' } else cur += `${cur ? 'L' : 'M'}${x(i)},${y(p.value)}` })
  if (cur) segs.push(cur)
  const ticks = [0, max / 2, max]
  return (
    <div ref={ref} className="relative" onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={trf("趋势：{0}", points.map((p) => trf("{0} {1}", p.label, p.value ?? tr("无记录"))).join(comma()))}
        onMouseMove={(e) => { const b = (e.currentTarget as SVGElement).getBoundingClientRect(); const rx = ((e.clientX - b.left) / b.width) * W; setHover(Math.max(0, Math.min(points.length - 1, Math.round(((rx - padL) / (W - padL - 8)) * (points.length - 1))))) }}>
        {ticks.map((t) => <g key={t}><line x1={padL} x2={W - 4} y1={y(t)} y2={y(t)} stroke="rgb(var(--c-line))" /><text x={padL - 6} y={y(t) + 3} textAnchor="end" className="fill-ink-3 text-[10px] tnum">{t}</text></g>)}
        {target && <g><line x1={padL} x2={W - 4} y1={y(target)} y2={y(target)} stroke="rgb(var(--c-ink))" strokeWidth="1" strokeDasharray="0" opacity=".5" /><text x={W - 6} y={y(target) - 4} textAnchor="end" className="fill-ink text-[10px] font-bold">{trf("平均 {0}", target)}</text></g>}
        {segs.map((d, i) => <path key={i} d={d + `L${x(points.length - 1)},${H - padB}`} fill="none" />)}
        {segs.map((d, i) => <path key={'l' + i} d={d} fill="none" stroke={SERIES[0]} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />)}
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={padT} y2={H - padB} stroke="rgb(var(--c-ink-3))" strokeWidth="1" />}
        {points.map((p, i) => p.value !== null && <circle key={i} cx={x(i)} cy={y(p.value)} r={hover === i ? 5.5 : 4} fill={SERIES[0]} stroke="#fff" strokeWidth="2" />)}
        {points.map((p, i) => (i % Math.ceil(points.length / 6) === 0 || i === points.length - 1) && <text key={'t' + i} x={x(i)} y={H - 6} textAnchor="middle" className="fill-ink-3 text-[10px]">{p.label}</text>)}
      </svg>
      {hover !== null && ref.current && (
        <Tip x={(x(hover) / W) * ref.current.clientWidth} y={points[hover].value !== null ? (y(points[hover].value!) / H) * ref.current.clientHeight : 20}>
          {points[hover].label} · {points[hover].value !== null ? `${points[hover].value} ${unit}` : tr("无记录")}
        </Tip>
      )}
    </div>
  )
}

/* ---------- Column chart (duration buckets) ---------- */
export function Columns({ data, unit = tr("分钟"), selected, onSelect, height = 150 }: { data: { label: string; value: number | null; n?: number }[]; unit?: string; selected?: number | null; onSelect?: (i: number) => void; height?: number }) {
  const max = Math.ceil(Math.max(...data.map((d) => d.value ?? 0)) / 10) * 10 || 10
  return (
    <div>
      <div className="relative flex items-end gap-2 border-b border-line pl-7" style={{ height }}>
        {[0, 0.5, 1].map((t) => <span key={t} className="absolute left-0 right-0 border-t border-line" style={{ bottom: `${t * 100}%` }}><span className="tnum absolute -top-2 left-0 text-[10px] text-ink-3">{Math.round(max * t)}</span></span>)}
        {data.map((d, i) => (
          <button key={d.label} onClick={() => onSelect?.(i)} aria-pressed={selected === i} aria-label={trf("{0}：{1}", d.label, d.value === null ? tr("无有效记录") : trf("平均 {0} {1}，{2} 次", d.value, unit, d.n))}
            className="press relative z-[1] flex h-full flex-1 flex-col items-center justify-end">
            {d.value === null ? <span className="mb-1 text-[10px] text-ink-3">{tr("空")}</span> : <>
              <span className="tnum mb-1 text-caption font-bold text-ink">{d.value}</span>
              <span className="w-full max-w-[24px] rounded-t-[4px] transition-all duration-500" style={{ height: `${(d.value / max) * 82}%`, background: selected == null || selected === i ? SERIES[0] : MUTED }} />
            </>}
          </button>
        ))}
      </div>
      <div className="flex gap-2 pl-7 pt-1">{data.map((d) => <span key={d.label} className="flex-1 text-center text-[10px] text-ink-3">{d.label}</span>)}</div>
    </div>
  )
}

/* ---------- Single coverage ring (9/12) ---------- */
export function Ring({ value, total, size = 72, label }: { value: number; total: number; size?: number; label: string }) {
  const r = size / 2 - 6, c = 2 * Math.PI * r
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${label} ${value}/${total}`}>
      <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90"><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--c-fill))" strokeWidth="8" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={SERIES[0]} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(value / total) * c} ${c}`} /></svg>
      <span className="tnum absolute inset-0 grid place-items-center text-footnote font-bold text-ink">{value}/{total}</span>
    </div>
  )
}
