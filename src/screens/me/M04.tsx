import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { has } from '@/lib/utils'
import { Search, ChevronRight } from 'lucide-react'
import { Page, NavBar, Chip, Empty } from '@/components/shell'
import { Dish } from '@/art'
import { useApp } from '@/store/app'
import { RECIPE } from '@/data/recipes'
import { mdCN } from '@/lib/stats'

/** M04 做过记录列表 */
export default function M04({ date, cat }: { date?: string; cat?: string }) {
  const records = useApp((s) => s.records)
  const push = useApp((s) => s.push)
  const [month, setMonth] = React.useState('all')
  const [q, setQ] = React.useState('')
  const [d, setD] = React.useState(date), [c, setC] = React.useState(cat)
  const list = records.filter((r) => (month === 'all' || r.date.slice(5, 7) === month) && (!q.trim() || has(r.name, q)) && (!d || r.date === d) && (!c || r.cat === c))
  const byDay = Array.from(new Set(list.map((r) => r.date)))
  return (
    <Page>
      <NavBar title={tr("做过记录")} subtitle={trf("共 {0} 条", records.length)} />
      <div className="px-gutter">
        <div className="flex gap-2">
          <select value={month} onChange={(e) => setMonth(e.target.value)} aria-label={tr("月份")} className="h-12 rounded-input bg-card px-3 text-callout font-bold shadow-card"><option value="all">{tr("全部月份")}</option>{['11', '10', '09', '08'].map((m) => <option key={m} value={m}>{trf("{0} 月", +m)}</option>)}</select>
          <div className="relative flex-1"><Search className="absolute left-3.5 top-3.5 h-5 w-5 text-ink-3" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("按菜名搜索")} aria-label={tr("按菜名搜索")} className="h-12 w-full rounded-input bg-card pl-11 pr-3 text-callout shadow-card outline-none" /></div>
        </div>
        {(d || c) && <div className="mt-3 flex gap-2">{d && <Chip active onRemove={() => setD(undefined)}>{mdCN(d)}</Chip>}{c && <Chip active onRemove={() => setC(undefined)}>{tr(c)}</Chip>}</div>}
        {list.length ? byDay.map((day) => (
          <section key={day} className="mt-4">
            <h2 className="pb-1.5 text-footnote font-bold text-ink-3">{mdCN(day)}</h2>
            <div className="rounded-card bg-card px-3 shadow-card">
              {list.filter((r) => r.date === day).map((r) => (
                <button key={r.id} onClick={() => push('M05', { id: r.id })} className="press-soft flex min-h-[72px] w-full items-center gap-3 border-b border-line text-left last:border-0">
                  <Dish art={RECIPE[r.recipeId].art} bg={r.photo ? 'night' : 'soft'} className="h-14 w-14 shrink-0" rounded="rounded-thumb" steam={false} />
                  <span className="min-w-0 flex-1"><span className="block text-callout font-bold text-ink">{r.name}</span><span className="block line-clamp-2 text-caption text-ink-3">{trf("{0} 人 · {1}", r.serves, r.note ?? tr(r.cat))}</span></span>
                  <span className="tnum text-footnote font-bold text-ink-2">{r.minutes ? trf("{0} 分", r.minutes) : <span className="font-normal text-ink-3">{tr("未记录")}</span>}</span><ChevronRight className="h-4 w-4 text-ink-3" />
                </button>
              ))}
            </div>
          </section>
        )) : <Empty art="spiral-calendar" title={records.length ? tr("没有符合条件的记录") : tr("还没有做过记录")}>{records.length ? <button onClick={() => { setD(undefined); setC(undefined); setQ(''); setMonth('all') }} className="press h-10 rounded-full bg-violet-soft px-4 text-footnote font-bold text-primary-700">{tr("清除条件")}</button> : <button onClick={() => useApp.getState().switchTab('recipes')} className="press h-10 rounded-full bg-violet-soft px-4 text-footnote font-bold text-primary-700">{tr("去做一道菜")}</button>}</Empty>}
      </div>
    </Page>
  )
}
