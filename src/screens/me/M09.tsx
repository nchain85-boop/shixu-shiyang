import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { ChevronDown, Lock, Globe2, Share2, Camera } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { Button } from '@/components/ui/button'
import { BrandMark } from '@/components/brand'
import { useApp } from '@/store/app'
import { RECIPE } from '@/data/recipes'
import { useRecordPhoto } from '@/lib/photos'
import { mdCN } from '@/lib/stats'
import { cn } from '@/lib/utils'
import type { CookRecord } from '@/data/records'

/** Meal-record summary used on 我的 and here. Streak = consecutive days with a record, ending today or yesterday. */
export function recordStats(records: CookRecord[], today: string) {
  const days = new Set(records.map((r) => r.date))
  const dayMs = 864e5, iso = (t: number) => new Date(t).toISOString().slice(0, 10)
  let t = Date.parse(today + 'T00:00:00Z'); if (!days.has(iso(t))) t -= dayMs
  let streak = 0; while (days.has(iso(t))) { streak++; t -= dayMs }
  return { meals: records.length, recipes: new Set(records.map((r) => r.recipeId)).size, shares: records.filter((r) => r.sharedAt).length, streak }
}

function Thumb({ r }: { r: CookRecord }) {
  const own = useRecordPhoto(r.id, r.photo)
  const src = own ?? RECIPE[r.recipeId]?.art.photo
  return (
    <span className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-thumb bg-fill">
      {src && <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />}
      {!own && <span className="absolute bottom-1 left-1 rounded-[4px] bg-black/45 px-1 text-[9px] font-semibold text-white">{tr("示意")}</span>}
    </span>
  )
}

const MONTHS = ['11', '10', '09', '08']

function FilterSelect({ value, onChange, label, options }: { value: string; onChange: (v: string) => void; label: string; options: [string, string][] }) {
  return (
    <span className="relative shrink-0">
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}
        className={cn('h-9 appearance-none rounded-full border pl-3 pr-7 text-footnote font-semibold outline-none', value !== 'all' ? 'border-ink bg-ink text-white' : 'border-line bg-card text-ink')}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <ChevronDown className={cn('pointer-events-none absolute right-2.5 top-2.5 h-4 w-4', value !== 'all' ? 'text-white' : 'text-ink-3')} aria-hidden />
    </span>
  )
}


/** M09 餐食记录与分享 — the user's own cooking records: filter, open, share. Reuses the 做过记录 store. */
export default function M09({ view: v0 }: { view?: 'all' | 'shared' }) {
  const records = useApp((s) => s.records)
  const signedIn = useApp((s) => s.account.status === 'user')
  const push = useApp((s) => s.push)
  const [view, setView] = React.useState<'all' | 'shared'>(v0 ?? 'all')
  const [month, setMonth] = React.useState('all')
  const [term, setTerm] = React.useState('all')
  const [cat, setCat] = React.useState('all')
  const cats = Array.from(new Set(records.map((r) => r.cat)))
  const terms = Array.from(new Set(records.map((r) => r.term).filter(Boolean))) as string[]
  const list = records.filter((r) => (view === 'all' || r.sharedAt) && (month === 'all' || r.date.slice(5, 7) === month) && (term === 'all' || r.term === term) && (cat === 'all' || r.cat === cat))
  const filtered = month !== 'all' || term !== 'all' || cat !== 'all'

  if (!signedIn) return (
    <Page>
      <NavBar title={tr("餐食记录与分享")} />
      <div className="flex flex-col items-center px-gutter pt-10 text-center">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-sun text-night"><BrandMark size={46} /></span>
        <h2 className="mt-5 text-title-2 text-ink">{tr("登录后查看你的餐食记录")}</h2>
        <p className="mt-1.5 max-w-[300px] text-callout text-ink-2">{tr("记录每一顿节气饭的照片和心得，选择私密保存或分享出去。")}</p>
        <Button className="mt-6" onClick={() => useApp.getState().openAuth(tr("查看和保存餐食记录"))}>{tr("登录 / 注册")}</Button>
      </div>
    </Page>
  )

  return (
    <Page>
      <NavBar title={tr("餐食记录与分享")} subtitle={trf("共 {0} 条 · 已分享 {1} 条", records.length, records.filter((r) => r.sharedAt).length)} />
      <div className="px-gutter">
        <Segmented value={view} onChange={setView} options={[{ value: 'all', label: tr("全部记录") }, { value: 'shared', label: tr("我的分享") }]} />
        <div className="no-scrollbar -mx-gutter mt-3 flex gap-2 overflow-x-auto px-gutter pb-1">
          <FilterSelect value={month} onChange={setMonth} label={tr("按日期筛选")} options={[['all', tr("全部日期")], ...MONTHS.map((m) => [m, trf("{0} 月", +m)] as [string, string])]} />
          <FilterSelect value={term} onChange={setTerm} label={tr("按节气筛选")} options={[['all', tr("全部节气")], ...terms.map((t) => [t, tr(t)] as [string, string])]} />
          <FilterSelect value={cat} onChange={setCat} label={tr("按餐食类型筛选")} options={[['all', tr("全部类型")], ...cats.map((c) => [c, tr(c)] as [string, string])]} />
        </div>
      </div>

      {list.length ? (
        <ul className="mt-2 px-gutter">
          {list.map((r) => (
            <li key={r.id} className="border-b border-line last:border-0">
              <button onClick={() => push('M05', { id: r.id })} className="press-soft flex w-full items-center gap-3.5 py-3.5 text-left">
                <Thumb r={r} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-callout font-bold text-ink">{r.name}</span>
                  <span className="block text-caption text-ink-3">{[mdCN(r.date), r.term ? tr(r.term) : null, tr(r.cat)].filter(Boolean).join(' · ')}</span>
                  {r.note && <span className="mt-0.5 block truncate text-footnote text-ink-2">{r.note}</span>}
                  <span className="mt-1 flex gap-1.5 text-[11px] font-semibold">
                    <span className="inline-flex items-center gap-0.5 text-ink-3">{r.visibility === 'public' ? <Globe2 className="h-3 w-3" aria-hidden /> : <Lock className="h-3 w-3" aria-hidden />}{r.visibility === 'public' ? tr("公开") : tr("私密")}</span>
                    {r.sharedAt && <span className="inline-flex items-center gap-0.5 text-primary"><Share2 className="h-3 w-3" aria-hidden />{tr("已分享")}</span>}
                    {!r.photo && <span className="inline-flex items-center gap-0.5 text-ink-3"><Camera className="h-3 w-3" aria-hidden />{tr("可补传照片")}</span>}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center px-gutter pt-12 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-[rgb(var(--c-soft))] text-primary-700"><BrandMark size={44} /></span>
          <h2 className="mt-5 text-title-3 text-ink">{filtered ? tr("没有符合条件的记录") : view === 'shared' ? tr("还没有发布过分享") : tr("还没有餐食记录")}</h2>
          <p className="mt-1.5 max-w-[290px] text-callout text-ink-2">{filtered ? tr("换个日期、节气或类型试试。") : view === 'shared' ? tr("打开一条记录，点「分享」即可发布。") : tr("跟着节气做一道菜，完成后保存，第一条记录就会出现在这里。")}</p>
          {filtered
            ? <Button variant="secondary" className="mt-5" onClick={() => { setMonth('all'); setTerm('all'); setCat('all') }}>{tr("清除筛选")}</Button>
            : <Button className="mt-5" onClick={() => { const st = useApp.getState(); st.switchTab('jieqi'); st.popToRoot('jieqi') }}>{tr("开始第一次节气烹饪")}</Button>}
        </div>
      )}
    </Page>
  )
}

