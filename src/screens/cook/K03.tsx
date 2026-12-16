import { tr, trf } from '@/lib/i18n'
import { Clock, Users, Utensils, ChevronRight } from 'lucide-react'
import { Page, NavBar, Empty } from '@/components/shell'
import { Dish } from '@/art'
import { useApp } from '@/store/app'
import { RECIPE } from '@/data/recipes'
import { mdCN } from '@/lib/stats'
import { useRecordPhoto } from '@/lib/photos'
import type { CookRecord } from '@/data/records'

/** K03 当天记录 — second level of 开始做 → 下厨日历: one card per record saved that day; a card opens the record (M05). */
export default function K03({ date }: { date: string }) {
  const records = useApp((s) => s.records)
  const list = records.filter((r) => r.date === date)
  return (
    <Page>
      <NavBar title={trf("{0} · {1} 次", mdCN(date), list.length)} />
      {list.length ? (
        <div className="space-y-3 px-gutter pt-2">{list.map((r) => <RecordCard key={r.id} r={r} />)}</div>
      ) : <Empty art="spiral-calendar" title={tr("当天没有保存的记录")} />}
    </Page>
  )
}

function RecordCard({ r }: { r: CookRecord }) {
  const push = useApp((s) => s.push)
  const src = useRecordPhoto(r.id, r.photo)
  const recipe = RECIPE[r.recipeId]
  return (
    <button onClick={() => push('M05', { id: r.id })} className="press-card block w-full overflow-hidden rounded-panel bg-card text-left shadow-card">
      {src ? <img src={src} alt={tr("我的成品照片")} className="h-[168px] w-full object-cover" />
        : recipe ? <Dish art={recipe.art} bg={r.photo ? 'night' : 'soft'} className="h-[168px] w-full" steam={false} /> : null}
      <span className="flex items-center gap-3 p-4">
        <span className="min-w-0 flex-1">
          <span className="block truncate font-serif text-headline text-ink">{r.name}</span>
          <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-caption text-ink-2">
            <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden />{r.minutes ? trf("{0} 分钟", r.minutes) : tr("未记录")}</span>
            <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" aria-hidden />{trf("{0} 人", r.serves)}</span>
            {r.taste && <span className="inline-flex items-center gap-1"><Utensils className="h-3.5 w-3.5" aria-hidden />{tr(r.taste)}</span>}
          </span>
          {r.note && <span className="mt-1.5 block line-clamp-2 text-footnote text-ink-3">{r.note}</span>}
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-ink-3" aria-hidden />
      </span>
    </button>
  )
}
