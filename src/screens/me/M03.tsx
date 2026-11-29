import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { has } from '@/lib/utils'
import { Search } from 'lucide-react'
import { Page, NavBar, RecipeRow, IngredientTile, Empty, FavButton } from '@/components/shell'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useApp } from '@/store/app'
import { RECIPE } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'

/** M03 我的收藏 */
export default function M03() {
  const favR = useApp((s) => s.favRecipes), favI = useApp((s) => s.favIngs)
  const toggleR = useApp((s) => s.toggleFavRecipe), toggleI = useApp((s) => s.toggleFavIng)
  const setState = useApp.setState
  const showToast = useApp((s) => s.showToast)
  const push = useApp((s) => s.push)
  const [tab, setTab] = React.useState<'r' | 'i'>('r')
  const [q, setQ] = React.useState('')
  const rs = favR.filter((id) => has(RECIPE[id].name, q))
  const is = favI.filter((id) => has(INGREDIENTS[id].name, q))
  const unfav = (id: string) => { const before = favR; toggleR(id); showToast({ msg: trf("已取消收藏「{0}」", RECIPE[id].name), undo: () => setState({ favRecipes: before }) }) }
  return (
    <Page>
      <NavBar title={tr("我的收藏")} />
      <div className="px-gutter">
        <Tabs value={tab} onValueChange={(v) => setTab(v as any)}><TabsList className="w-full"><TabsTrigger value="r">{trf("食谱 {0}", favR.length)}</TabsTrigger><TabsTrigger value="i">{trf("食材 {0}", favI.length)}</TabsTrigger></TabsList></Tabs>
        <div className="relative mt-3"><Search className="absolute left-3.5 top-3.5 h-5 w-5 text-ink-3" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={trf("在收藏的{0}中搜索", tab === 'r' ? tr("食谱") : tr("食材"))} aria-label={tr("搜索收藏")} className="h-12 w-full rounded-input bg-card pl-11 pr-3 text-callout shadow-card outline-none" /></div>
        {tab === 'r' ? (rs.length ? (
          <div className="mt-3 divide-y divide-line rounded-card bg-card px-3 shadow-card">{rs.map((id) => <RecipeRow key={id} id={id} trailing={<FavButton on label={RECIPE[id].name} size="sm" onToggle={() => unfav(id)} />} />)}</div>
        ) : <Empty art="red-heart" title={q ? trf("没有找到「{0}」", q) : tr("还没有收藏的食谱")}>{q ? <button onClick={() => setQ('')} className="press h-10 rounded-full bg-violet-soft px-4 text-footnote font-bold text-primary-700">{tr("清除关键词")}</button> : <button onClick={() => useApp.getState().switchTab('recipes')} className="press h-10 rounded-full bg-violet-soft px-4 text-footnote font-bold text-primary-700">{tr("去找食谱")}</button>}</Empty>)
          : (is.length ? <div className="mt-3 grid grid-cols-2 gap-3">{is.map((id) => <IngredientTile key={id} id={id} />)}</div>
            : <Empty art="leafy-green" title={tr("还没有收藏的食材")}><button onClick={() => push('J06', {})} className="press h-10 rounded-full bg-violet-soft px-4 text-footnote font-bold text-primary-700">{tr("看当季食材")}</button></Empty>)}
      </div>
    </Page>
  )
}
