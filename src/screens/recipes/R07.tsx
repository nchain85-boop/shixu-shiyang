import { tr, trf, isEn } from '@/lib/i18n'
import { CheckCircle2, XCircle, ChevronLeft } from 'lucide-react'
import { Page, NavBar, RecipeRow } from '@/components/shell'
import { Button } from '@/components/ui/button'
import { Art } from '@/art'
import { useApp } from '@/store/app'
import { TECHNIQUES, RECIPE } from '@/data/recipes'

/** R07 烹饪技巧 — reading doesn't touch the session or records. */
export default function R07({ id, recipeId, step }: { id: string; recipeId?: string; step?: number }) {
  const T = TECHNIQUES[id]
  const pop = useApp((s) => s.pop)
  return (
    <Page tabBar={false} bottom={step ? <Button variant="dark" className="w-full shadow-float" onClick={pop}><ChevronLeft className="h-4 w-4" />{trf("回第 {0} 步 · {1}", step, RECIPE[recipeId!].name)}</Button> : undefined}>
      <NavBar title={tr("烹饪技巧")} subtitle={recipeId ? RECIPE[recipeId].name : undefined} />
      <div className="px-gutter">
        <span className="inline-flex h-6 items-center rounded-full bg-violet-soft px-2.5 text-micro font-bold text-violet-ink">{T.tag}</span>
        <h1 className="mt-2 font-display text-title-1 text-ink">{T.name}</h1>
        <div className="mt-4 grid aspect-video grid-cols-3 gap-1.5 overflow-hidden rounded-panel" role="img" aria-label={trf("分步示范：{0}", T.demo.join(isEn() ? '; ' : '；'))}>
          {T.demo.map((d, i) => (
            <div key={i} className="relative flex flex-col items-center justify-center bg-night p-2 text-center">
              <span className="absolute left-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-sun text-caption font-bold text-onlight">{i + 1}</span>
              <Art name={T.art} size={40 + i * 8} className="drop-shadow-lg"/>
              <Art name={i === 2 ? 'sparkles' : 'fire'} size={18} className="mt-1 opacity-80" />
            </div>
          ))}
        </div>
        <ol className="mt-4 space-y-2.5">
          {T.demo.map((d, i) => <li key={i} className="flex gap-3"><span className="tnum grid h-6 w-6 shrink-0 place-items-center rounded-full bg-night text-caption font-bold text-sun">{i + 1}</span><span className="text-callout text-ink-2">{d}</span></li>)}
        </ol>
        <div className="mt-5 rounded-panel bg-ok-soft p-4"><div className="flex items-center gap-1.5 text-footnote font-bold text-ok"><CheckCircle2 className="h-4 w-4" />{tr("完成参照")}</div><p className="mt-1 text-callout text-ink">{T.cue}</p></div>
        <div className="mt-3 rounded-panel bg-card p-4 shadow-card">
          <div className="flex items-center gap-1.5 text-footnote font-bold text-bad"><XCircle className="h-4 w-4" />{tr("常见错误")}</div>
          <ul className="mt-2 space-y-1.5">{T.mistakes.map((m) => <li key={m} className="text-subhead text-ink-2">· {m}</li>)}</ul>
        </div>
        <h2 className="mt-5 text-headline text-ink">{tr("用这道菜练习")}</h2>
        <div className="mt-2 divide-y divide-line rounded-card bg-card px-3 shadow-card">{T.practice.map((p) => <RecipeRow key={p} id={p} />)}</div>
      </div>
    </Page>
  )
}
