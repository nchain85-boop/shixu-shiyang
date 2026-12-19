import { tr, trf, tSoft } from '@/lib/i18n'
import * as React from 'react'
import { TermGlyph } from '@/components/term-glyph'
import { has } from '@/lib/utils'
import { ChevronLeft, Search, X, Clock, TrendingUp, ChevronRight, SlidersHorizontal } from 'lucide-react'
import { Page, RecipeRow, Empty, SupplyBadge } from '@/components/shell'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ConfirmDialog } from '@/components/ui/dialog'
import { Art, IngImg } from '@/art'
import { useApp } from '@/store/app'
import { RECIPES, thumb } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import { TERMS } from '@/data/terms'
import { photoFor } from '@/data/photos'
import { termsOfYear, fmtMD } from '@/lib/solar'

type Kind = 'all' | 'recipe' | 'ing' | 'term'

/** J02 全局搜索 */
export default function J02({ q: initial = '', from }: { q?: string; from?: 'recipes' }) {
  const pop = useApp((s) => s.pop)
  const push = useApp((s) => s.push)
  const history = useApp((s) => s.searchHistory)
  const setHistory = useApp((s) => s.setSearchHistory)
  const [text, setText] = React.useState(initial)
  const [q, setQ] = React.useState(initial)
  const [kind, setKind] = React.useState<Kind>(from === 'recipes' ? 'recipe' : 'all')
  const [confirm, setConfirm] = React.useState(false)
  const composing = React.useRef(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  React.useEffect(() => { if (!initial) setTimeout(() => inputRef.current?.focus(), 350) }, [initial])
  React.useEffect(() => { if (initial) setHistory([initial, ...history.filter((h) => h !== initial)].slice(0, 8)) /* eslint-disable-next-line */ }, [])

  const search = (q: string) => {
    if (!q.trim()) return { recipes: [] as { id: string; field: string | null }[], ings: [] as (typeof INGREDIENTS)[string][], terms: [] as ReturnType<typeof termsOfYear> }
    const recipes = RECIPES.map((r) => {
      const hitIng = r.ings.map((x) => INGREDIENTS[x.id]).find((i) => has(i.name, q) || has(i.alias, q))
      const field = has(r.name, q) ? null : hitIng ? trf("含{0}", hitIng.name) : has(r.desc, q) ? tr("简介提到") : undefined
      return field === undefined ? null : { id: r.id, field, rank: field === null ? 0 : hitIng ? 1 : 2 }
    }).filter(Boolean).sort((a, b) => a!.rank - b!.rank) as { id: string; field: string | null }[] // v2 · F17: name matches first
    const ings = Object.values(INGREDIENTS).filter((i) => has(i.name, q) || has(i.alias, q))
    const year = termsOfYear(2026)
    const terms = year.filter((t) => has(TERMS[t.id].name, q) || has(TERMS[t.id].pinyin, q) || TERMS[t.id].foods.some((f) => has(INGREDIENTS[f]?.name, q)))
    return { recipes, ings, terms }
  }
  const submit = (w: string) => {
    const v = w.trim().slice(0, 40); if (!v) return
    setText(v); setQ(v); inputRef.current?.blur()
    // Only remember searches that found something, so history stays useful.
    const r = search(v)
    if (r.recipes.length + r.ings.length + r.terms.length) setHistory([v, ...history.filter((h) => h !== v)].slice(0, 8))
  }
  const res = React.useMemo(() => search(q), [q])

  const count = { all: res.recipes.length + res.ings.length + res.terms.length, recipe: res.recipes.length, ing: res.ings.length, term: res.terms.length }

  return (
    <Page tabBar={false}>
      <div className="sticky top-0 z-30 bg-bg/90 pb-2 backdrop-blur-xl" style={{ paddingTop: 'var(--safe-top)' }}>
        <div className="flex items-center gap-1 px-3 pt-1">
          <button onClick={pop} aria-label={tr("返回")} className="press grid h-11 w-11 place-items-center"><ChevronLeft className="h-6 w-6 text-ink" strokeWidth={2.4} /></button>
          <form className="relative flex-1" onSubmit={(e) => { e.preventDefault(); if (!composing.current) submit(text) }}>
            <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-ink-3" />
            <input ref={inputRef} value={text} maxLength={40} enterKeyHint="search" type="search" aria-label={tr("搜索食谱、食材或节气")} placeholder={tr("搜食谱、食材或节气")}
              onCompositionStart={() => (composing.current = true)} onCompositionEnd={() => (composing.current = false)}
              onChange={(e) => { setText(e.target.value); if (!e.target.value) setQ('') }}
              className="h-12 w-full rounded-input border border-transparent bg-card pl-11 pr-11 text-callout shadow-card outline-none focus:border-violet focus:ring-4 focus:ring-violet/15 [&::-webkit-search-cancel-button]:hidden" />
            {text && <button type="button" aria-label={tr("清除")} onClick={() => { setText(''); setQ(''); inputRef.current?.focus() }} className="absolute right-0.5 top-0.5 grid h-11 w-11 place-items-center"><span className="grid h-5 w-5 place-items-center rounded-full bg-ink-3/40"><X className="h-3 w-3 text-white" strokeWidth={3} /></span></button>}
          </form>
          <button onClick={() => submit(text)} className="press-soft h-11 px-2 text-callout font-bold text-primary">{tr("搜索")}</button>
        </div>
        {q && (
          <Tabs value={kind} onValueChange={(v) => setKind(v as Kind)} className="px-gutter pt-2">
            <TabsList className="w-full">
              {([['all', '全部'], ['recipe', '食谱'], ['ing', '食材'], ['term', '节气']] as const).map(([k, l]) => <TabsTrigger key={k} value={k}>{tr(l)} <span className="tnum text-micro">{count[k]}</span></TabsTrigger>)}
            </TabsList>
          </Tabs>
        )}
      </div>

      {!q && (
        <div className="px-gutter pt-2">
          {!!history.length && (
            <>
              <div className="flex items-center justify-between"><h2 className="text-headline text-ink">{tr("最近搜索")}</h2><button onClick={() => setConfirm(true)} className="press-soft h-11 text-footnote font-medium text-ink-3">{tr("清空历史")}</button></div>
              <div className="divide-y divide-line rounded-card bg-card px-4 shadow-card">
                {history.map((h) => (
                  <div key={h} className="flex h-[52px] items-center gap-3">
                    <button onClick={() => submit(tSoft(h))} className="press-soft flex h-full min-h-11 flex-1 items-center gap-3 text-left text-callout text-ink"><Clock className="h-4 w-4 text-ink-3" />{tSoft(h)}</button>
                    <button aria-label={trf("删除 {0}", tSoft(h))} onClick={() => setHistory(history.filter((x) => x !== h))} className="press-soft grid h-11 w-11 place-items-center"><X className="h-4 w-4 text-ink-3" /></button>
                  </div>
                ))}
              </div>
            </>
          )}
          <h2 className="mt-6 text-headline text-ink">{tr("小雪时令")}</h2>
          <div className="mt-2 divide-y divide-line rounded-card bg-card px-4 shadow-card">
            {([['白萝卜', photoFor('i:daikon'), '食材'], ['冬笋', photoFor('i:bamboo'), '食材'], ['腌笃鲜', thumb('yanduxian', 's'), '食谱'], ['小雪', null, '节气']] as [string, string | null | undefined, string][]).map(([w, pic, k]) => (
              <button key={w} onClick={() => submit(tr(w))} className="press-soft flex h-[52px] w-full items-center gap-3 text-left">{pic ? <img src={pic} alt="" width={32} height={32} loading="lazy" className="h-8 w-8 rounded-full object-cover" /> : <TermGlyph id="xiaoxue" size={32} />}<span className="flex-1 text-callout text-ink">{tr(w)}</span><span className="text-caption text-ink-3">{tr(k)}</span></button>
            ))}
          </div>
          <h2 className="mt-6 text-headline text-ink">{tr("快手做饭")}</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {['番茄', '鸡蛋', '豆腐', '面', '汤'].map((w) => <button key={w} onClick={() => submit(tr(w))} className="press flex h-9 items-center gap-1 rounded-full bg-card px-3.5 text-footnote font-medium text-ink-2 shadow-card"><TrendingUp className="h-3.5 w-3.5 text-primary" />{tr(w)}</button>)}
          </div>
        </div>
      )}

      {q && count[kind] === 0 && (
        <Empty art="magnifying-glass-tilted-left" title={trf("没有找到「{0}」", q)} text={tr("试试更短的关键词，或换成食材名称")}>
          <button className="press h-10 rounded-full bg-violet-soft px-4 text-footnote font-bold text-violet-ink" onClick={() => { setText(''); setQ(''); inputRef.current?.focus() }}>{tr("修改关键词")}</button>
          {kind !== 'all' && <button className="press h-10 rounded-full border border-line bg-card px-4 text-footnote font-bold text-ink-2" onClick={() => setKind('all')}>{tr("清除筛选")}</button>}
        </Empty>
      )}
      {q && count[kind] > 0 && (
        <div className="space-y-5 px-gutter pt-2">
          {(kind === 'all' || kind === 'recipe') && !!res.recipes.length && (
            <section>
              <div className="flex items-center justify-between"><h2 className="text-headline text-ink">{trf("食谱 · {0}", res.recipes.length)}</h2>
                <button onClick={() => push('R01', { q, title: trf("“{0}”的食谱", q) })} className="press-soft flex h-11 items-center gap-1 text-footnote font-bold text-primary"><SlidersHorizontal className="h-4 w-4" />{tr("在食谱中筛选")}</button></div>
              <div className="divide-y divide-line rounded-card bg-card px-3 shadow-card">
                {res.recipes.slice(0, kind === 'all' ? 3 : 50).map((r) => <RecipeRow key={r.id} id={r.id} highlight={r.field && <span className="rounded bg-sun-soft px-1 font-bold text-[#7A5600]">{r.field}</span>} />)}
              </div>
            </section>
          )}
          {(kind === 'all' || kind === 'ing') && !!res.ings.length && (
            <section>
              <h2 className="pb-2 text-headline text-ink">{trf("食材 · {0}", res.ings.length)}</h2>
              <div className="divide-y divide-line rounded-card bg-card px-3 shadow-card">
                {res.ings.map((i) => (
                  <button key={i.id} onClick={() => push('J07', { id: i.id, from: 'explore' })} className="press-soft flex min-h-[64px] w-full items-center gap-3 py-2 text-left">
                    <span className="grid h-12 w-12 place-items-center rounded-thumb bg-violet-mist"><IngImg ing={i} size={44} /></span>
                    <span className="flex-1"><span className="block text-callout font-bold text-ink">{i.name}{i.alias && <span className="ml-1.5 text-caption font-normal text-ink-3">{trf("又名{0}", i.alias)}</span>}</span>
                      <span className="mt-0.5 block text-caption text-ink-3">{i.origin ?? tr("产地待核实")}</span></span>
                    <SupplyBadge s={i.supply} months={i.months} /><ChevronRight className="h-4 w-4 text-ink-3" />
                  </button>
                ))}
              </div>
            </section>
          )}
          {(kind === 'all' || kind === 'term') && !!res.terms.length && (
            <section>
              <h2 className="pb-2 text-headline text-ink">{trf("节气 · {0}", res.terms.length)}</h2>
              <div className="divide-y divide-line rounded-card bg-card px-3 shadow-card">
                {res.terms.map((t) => (
                  <button key={t.id} onClick={() => push('J05', { id: t.id })} className="press-soft flex min-h-[60px] w-full items-center gap-3 py-2 text-left">
                    <TermGlyph id={t.id} size={44} />
                    <span className="flex-1"><span className="block font-serif text-callout font-bold text-ink">{TERMS[t.id].name}</span><span className="block text-caption text-ink-3">{fmtMD(t.start)} · {TERMS[t.id].hint}</span></span>
                    <ChevronRight className="h-4 w-4 text-ink-3" />
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
      <ConfirmDialog open={confirm} onOpenChange={setConfirm} title={tr("清空搜索历史？")} description={trf("将删除 {0} 条最近搜索，热门词不受影响。", history.length)} confirmText={tr("清空")} destructive onConfirm={() => { setHistory([]); setConfirm(false) }} />
    </Page>
  )
}
