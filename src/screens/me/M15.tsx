import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { Check, Clock, NotebookPen } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { useApp } from '@/store/app'
import { RECIPE } from '@/data/recipes'
import { useRecordPhoto } from '@/lib/photos'
import type { CookRecord } from '@/data/records'

/**
 * M15 做饭足迹 — personal cooking memories as a timeline (V2). Reads the same cooking records as 下厨回顾 and
 * 餐食记录; nothing is copied. 下厨回顾 = statistics; 做饭足迹 = dates, photos and notes.
 */
export default function M15() {
  const records = useApp((s) => s.records)
  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date))
  const months = Array.from(new Set(sorted.map((r) => r.date.slice(0, 7))))
  return (
    <Page tabBar={false}>
      <NavBar title={tr("做饭足迹")} subtitle={trf("{0} 次下厨", records.length)} />
      <div className="px-gutter">
        {!sorted.length && <p className="py-12 text-center text-subhead text-ink-3">{tr("还没有下厨记录，做完一道菜保存后会出现在这里")}</p>}
        {months.map((m) => (
          <section key={m} className="pb-4">
            <h2 className="sticky top-[calc(var(--safe-top)+52px)] z-10 -mx-gutter bg-bg/90 px-gutter py-2 text-headline text-ink backdrop-blur">{trf("{0} 年 {1} 月", m.slice(0, 4), +m.slice(5))}</h2>
            <ol className="relative ml-2 border-l-2 border-line pl-5">
              {sorted.filter((r) => r.date.startsWith(m)).map((r) => <Entry key={r.id} r={r} />)}
            </ol>
          </section>
        ))}
      </div>
    </Page>
  )
}

function Entry({ r }: { r: CookRecord }) {
  const push = useApp((s) => s.push)
  const own = useRecordPhoto(r.id, r.photo)
  const src = own ?? RECIPE[r.recipeId]?.art.photo
  return (
    <li className="relative pb-4">
      <span aria-hidden className="absolute -left-[27px] top-4 h-3 w-3 rounded-full border-2 border-bg bg-action-pressed" />
      <button onClick={() => push('M05', { id: r.id })} className="press-card flex w-full gap-3 rounded-panel bg-card p-3 text-left shadow-card">
        <span className="relative h-[84px] w-[84px] shrink-0 overflow-hidden rounded-card bg-fill">
          {src && <img src={src} alt="" loading="lazy" className="food-grade h-full w-full object-cover" />}
          {!own && <span className="absolute bottom-1 left-1 rounded-[4px] bg-black/45 px-1 text-[10px] font-semibold text-white">{tr("示意")}</span>}
        </span>
        <span className="min-w-0 flex-1">
          <span className="tnum block text-caption text-ink-3">{trf("{0} 月 {1} 日", +r.date.slice(5, 7), +r.date.slice(8))}{r.term ? ` · ${tr(r.term)}` : ''}</span>
          <span className="mt-0.5 block truncate text-headline text-ink">{r.name}</span>
          <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-caption text-ink-2">
            <span className="inline-flex items-center gap-1 text-ok"><Check className="h-3.5 w-3.5" aria-hidden />{tr("已完成")}</span>
            {r.minutes ? <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden />{trf("{0} 分钟", r.minutes)}</span> : null}
          </span>
          {r.note && <span className="mt-1 flex items-start gap-1 text-footnote text-ink-2"><NotebookPen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-3" aria-hidden /><span className="line-clamp-2">{r.note}</span></span>}
        </span>
      </button>
    </li>
  )
}
