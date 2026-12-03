import { tr, trf, isEn } from '@/lib/i18n'
import * as React from 'react'
import { Info, ChevronRight } from 'lucide-react'
import { Page, NavBar, RecipeRow } from '@/components/shell'
import { useApp } from '@/store/app'
import { RESTAURANT } from '@/data/restaurants'
import { RECIPE, CUISINE_LABEL } from '@/data/recipes'
import { useNowTerm } from '@/lib/term'

/** J09 餐厅详情 (demo data): the restaurant's signature dishes, in-season ones first, linked to the app's recipes. */
export default function J09({ id }: { id: string }) {
  const r = RESTAURANT[id]
  const push = useApp((s) => s.push)
  const { term } = useNowTerm()
  const dishes = [...r.dishes].filter((d) => RECIPE[d]).sort((a, b) => +RECIPE[b].terms.includes(term.id) - +RECIPE[a].terms.includes(term.id))
  const hero = RECIPE[r.dishes[0]]
  return (
    <Page tabBar={false}>
      <NavBar title={isEn() ? r.nameEn : r.name} />
      <div className="px-gutter">
        <div className="relative h-[200px] overflow-hidden rounded-panel bg-fill">
          {hero?.art.photo && <img src={hero.art.photo} alt="" className="food-grade h-full w-full object-cover" />}
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-caption font-semibold text-onlight">{tr("示例餐厅 · 演示数据")}</span>
        </div>
        <h1 className="mt-4 text-title-2 text-ink">{isEn() ? r.nameEn : r.name}</h1>
        <p className="mt-1 text-subhead text-ink-3">{isEn() ? r.regionEn : r.region}</p>
        <p className="mt-3 text-callout leading-6 text-ink-2">{isEn() ? r.introEn : r.intro}</p>
        <p className="mt-3 flex items-start gap-2 rounded-input bg-fill px-3 py-2.5 text-footnote text-ink-2"><Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{tr("这是演示用的示例餐厅，不提供评分、地址或营业信息。招牌菜链接到应用内的家常做法，可以在家做。")}</p>
        <h2 className="mt-6 text-title-3 text-ink">{tr("招牌菜 · 在家做")}</h2>
        <div className="mt-2 divide-y divide-line rounded-card bg-card px-3 shadow-card">
          {dishes.map((d) => <RecipeRow key={d} id={d} highlight={RECIPE[d].terms.includes(term.id) ? <span className="rounded-full bg-action-soft px-2 py-0.5 font-semibold text-on-action">{trf("{0}当季", term.name)}</span> : undefined} />)}
        </div>
        <button onClick={() => push('R01', { cuisine: r.cuisine, title: CUISINE_LABEL[r.cuisine] })} className="press-soft mt-3 flex h-12 w-full items-center justify-between rounded-card bg-card px-4 text-callout text-ink shadow-card">
          {trf("查看全部{0}食谱", CUISINE_LABEL[r.cuisine])}<ChevronRight className="h-4 w-4 text-ink-3" aria-hidden />
        </button>
      </div>
    </Page>
  )
}
