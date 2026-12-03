import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Page, RecipeRow } from '@/components/shell'
import { Art, Dish, IngImg } from '@/art'
import { useApp } from '@/store/app'
import { STORY } from '@/data/misc'
import { photoFor } from '@/data/photos'
import { INGREDIENTS } from '@/data/ingredients'
import { cn } from '@/lib/utils'

let lastScene = 0 // reopen at the scene the reader left

/** J08 节气故事 — focused reading, one scene per screen. */
export default function J08() {
  const pop = useApp((s) => s.pop)
  const push = useApp((s) => s.push)
  const [i, setI] = React.useState(lastScene)
  React.useEffect(() => { lastScene = i }, [i])
  const s = STORY.scenes[i]
  const n = STORY.scenes.length
  return (
    <Page tabBar={false} bg="bg-[#FBF8F2] [[data-theme=dark]_&]:bg-bg"
      bottom={
        <div className="glass flex h-[60px] items-center justify-between rounded-full px-1.5">
          <button disabled={i === 0} onClick={() => setI(i - 1)} className="press flex h-12 items-center gap-1 rounded-full px-4 text-callout font-bold text-primary disabled:opacity-30"><ChevronLeft className="h-5 w-5" />{tr("上一幕")}</button>
          <span className="tnum text-callout font-bold text-ink" aria-live="polite">{i + 1} / {n}</span>
          <button disabled={i === n - 1} onClick={() => setI(i + 1)} className="press flex h-12 items-center gap-1 rounded-full bg-action px-4 text-callout font-bold text-on-action disabled:opacity-30">{tr("下一幕")}<ChevronRight className="h-5 w-5" /></button>
        </div>
      }>
      <div className="sticky top-0 z-20 flex items-center justify-between bg-[#FBF8F2]/90 [[data-theme=dark]_&]:bg-bg/90 px-3 backdrop-blur" style={{ paddingTop: 'var(--safe-top)' }}>
        <button onClick={pop} aria-label={tr("关闭阅读")} className="press grid h-11 w-11 place-items-center"><X className="h-5 w-5" /></button>
        <span className="text-footnote font-bold text-ink-2">{STORY.term} · {STORY.region}</span>
        <span className="w-11" />
      </div>
      <article className="px-gutter">
        <p className="text-micro font-bold tracking-[0.16em] text-primary">{STORY.category}</p>
        <h1 className="mt-1 font-editorial text-title-1 font-bold leading-9 text-ink">{STORY.title}</h1>
        <div className="mt-2 flex gap-1.5">{STORY.scenes.map((_, k) => <span key={k} className={cn('h-1 flex-1 rounded-full', k <= i ? 'bg-action' : 'bg-line')} />)}</div>
        <figure key={i} className="mt-4 animate-fade-up">
          <div className="relative aspect-[4/3] overflow-hidden rounded-panel bg-night shadow-float" role="img" aria-label={s.alt}>
            <Dish art={{ v: i === 0 ? 'board' : 'bowl', items: s.art.concat(i === 0 ? ['x:daikon', 'leafy-green'] : ['x:daikon']), liquid: '#F1DDB0', photo: [photoFor('i:daikon'), photoFor('r:daikon-chicken'), photoFor('r:shiitake-chicken')][i] }} bg="night" className="absolute inset-0" />
            {i === 0 && <div className="snowfield absolute inset-0">{Array.from({ length: 18 }, (_, k) => <span key={k} style={{ left: `${(k * 29) % 100}%`, animationDuration: `${5 + (k % 4)}s`, animationDelay: `${-k * 0.6}s` }} />)}</div>}
          </div>
          <figcaption className="mt-1.5 text-caption text-ink-3">{s.alt}</figcaption>
        </figure>
        <blockquote className="mt-5 border-l-4 border-sun pl-3 font-serif text-title-3 text-ink">{s.quote}</blockquote>
        <p className="mt-3 text-headline leading-[1.85] text-ink-2">{s.text}</p>
        {i === n - 1 && (
          <div className="mt-6 animate-fade-up">
            <h2 className="text-headline text-ink">{tr("故事里的食材和菜")}</h2>
            <div className="mt-2 flex gap-2.5">
              {STORY.ingredients.map((id) => (
                <button key={id} onClick={() => push('J07', { id })} className="press flex flex-1 items-center gap-2 rounded-card bg-card p-2.5 shadow-card"><IngImg ing={INGREDIENTS[id]} size={36} /><span className="text-callout font-bold">{INGREDIENTS[id].name}</span></button>
              ))}
            </div>
            <div className="mt-2.5 divide-y divide-line rounded-card bg-card px-3 shadow-card">{STORY.recipes.map((id) => <RecipeRow key={id} id={id} />)}</div>
          </div>
        )}
        <p className="mt-6 text-caption text-ink-3">{trf("来源：{0}", STORY.source)}</p>
      </article>
    </Page>
  )
}
