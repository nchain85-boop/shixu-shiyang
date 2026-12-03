import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { Search, Check, MapPin, X, ChevronDown } from 'lucide-react'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { useApp } from '@/store/app'
import { PROVINCES, cityProvince, LOCAL_DATA } from '@/data/misc'
import { cn, has } from '@/lib/utils'

/** J03 地区选择 — draft until 「应用地区」; closing discards. */
export function RegionSheet() {
  const sheet = useApp((s) => s.sheet)
  const open = sheet?.name === 'j03'
  const city = useApp((s) => s.prefs.city)
  const savePrefs = useApp((s) => s.savePrefs)
  const openSheet = useApp((s) => s.openSheet)
  const showToast = useApp((s) => s.showToast)
  const [draft, setDraft] = React.useState(city)
  const [q, setQ] = React.useState('')
  const [expanded, setExpanded] = React.useState<string | null>('浙江省')
  const [busy, setBusy] = React.useState(false)
  React.useEffect(() => { if (open) { setDraft(city); setQ('') } }, [open, city])
  const results = q ? PROVINCES.flatMap((p) => p.cities.filter((c) => has(c, q) || has(tr(c), q)).map((c) => ({ c, p: p.p }))) : []
  const close = () => openSheet(null)
  const apply = () => {
    setBusy(true)
    setTimeout(() => {
      savePrefs({ city: draft }); setBusy(false); close()
      showToast({ msg: LOCAL_DATA.has(draft) ? trf("已切换到{0}，本地时令已更新", tr(draft)) : trf("已切换到{0} · 本地时令资料暂缺，显示通用内容", tr(draft)) })
    }, 450)
  }
  const CityRow = ({ c, p }: { c: string; p?: string }) => (
    <button role="radio" aria-checked={draft === c} onClick={() => setDraft(c)} className="press-soft flex min-h-[52px] w-full items-center gap-3 border-b border-line text-left last:border-0">
      <span className="flex-1"><span className="text-callout font-medium text-ink">{tr(c)}</span>{p && <span className="ml-2 text-caption text-ink-3">{tr(p)}</span>}
        {!LOCAL_DATA.has(c) && <span className="ml-2 text-caption text-ink-3">{tr("· 本地资料暂缺")}</span>}</span>
      {draft === c && <span className="flex items-center gap-1 text-footnote font-bold text-primary"><Check className="h-4 w-4" strokeWidth={3} />{tr("已选")}</span>}
    </button>
  )
  return (
    <Sheet open={open} onOpenChange={(o) => !o && close()}>
      {open && (
        <SheetContent title={tr("选择地区")} description={tr("影响首页时令、当季食材与地域食俗")} height="large"
          footer={<Button className="w-full" disabled={draft === city || busy} onClick={apply}>{busy ? tr("正在应用…") : draft === city ? tr("应用地区") : trf("应用地区 · {0}", tr(draft))}</Button>}>
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-ink-3" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("搜索城市")} aria-label={tr("搜索城市")}
              className="h-12 w-full rounded-input border border-line bg-card pl-11 pr-11 text-callout outline-none focus:border-violet focus:ring-4 focus:ring-violet/15" />
            {q && <button aria-label={tr("清空")} onClick={() => setQ('')} className="absolute right-1 top-0.5 grid h-11 w-11 place-items-center"><X className="h-4 w-4 text-ink-3" /></button>}
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-card bg-card p-3 shadow-card">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-violet-soft"><MapPin className="h-5 w-5 text-primary" /></span>
            <span className="flex-1"><span className="block text-caption text-ink-3">{tr("当前地区")}</span><span className="text-callout font-bold text-ink">{tr(city)}</span><span className="ml-1 text-caption text-ink-3">{tr(cityProvince(city))}</span></span>
          </div>
          {q ? (
            <div className="mt-4 rounded-card bg-card px-4 shadow-card">
              {results.length ? results.map((r) => <React.Fragment key={r.c}>{CityRow({ c: r.c, p: r.p })}</React.Fragment>) : <p className="py-6 text-center text-footnote text-ink-3">{trf("没有找到「{0}」，试试城市名称", q)}</p>}
            </div>
          ) : (
            <>
              <div className="mt-4 text-footnote font-bold text-ink-3">{tr("常用地区")}</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {['杭州', '上海', '宁波', '北京', '广州'].map((c) => (
                  <button key={c} onClick={() => setDraft(c)} className={cn('press h-9 rounded-full border px-4 text-footnote', draft === c ? 'border-action-pressed bg-violet-soft font-bold text-violet-ink' : 'border-line bg-card text-ink-2')}>{tr(c)}</button>
                ))}
              </div>
              <div className="mt-4 text-footnote font-bold text-ink-3">{tr("按省份")}</div>
              <div className="mt-2 rounded-card bg-card px-4 shadow-card">
                {PROVINCES.map((p) => (
                  <div key={p.p} className="border-b border-line last:border-0">
                    <button onClick={() => setExpanded(expanded === p.p ? null : p.p)} aria-expanded={expanded === p.p} className="press-soft flex min-h-[52px] w-full items-center justify-between text-callout font-bold text-ink">
                      {tr(p.p)}<ChevronDown className={cn('h-4 w-4 text-ink-3 transition-transform', expanded === p.p && 'rotate-180')} />
                    </button>
                    {expanded === p.p && <div className="pb-1 pl-3" role="radiogroup">{p.cities.map((c) => <React.Fragment key={c}>{CityRow({ c: c })}</React.Fragment>)}</div>}
                  </div>
                ))}
              </div>
            </>
          )}
        </SheetContent>
      )}
    </Sheet>
  )
}
