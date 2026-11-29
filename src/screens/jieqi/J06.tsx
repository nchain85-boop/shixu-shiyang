import * as React from 'react'
import { Search, X } from 'lucide-react'
import { Page, NavBar, IngredientTile, Empty, Chip } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { useApp } from '@/store/app'
import { INGREDIENTS } from '@/data/ingredients'
import { TERMS } from '@/data/terms'
import { LOCAL_DATA } from '@/data/misc'
import type { TermId } from '@/lib/solar'

const VEG = ['daikon', 'bamboo', 'napa', 'bokchoy', 'shiitake', 'spinach', 'carrot', 'lotus-root', 'yam', 'pumpkin', 'broccoli', 'leek', 'tomato', 'potato', 'cucumber', 'winter-melon', 'pickled', 'pepper']
const FRUIT = ['tangerine', 'apple', 'chestnut', 'persimmon', 'pear', 'kiwi', 'orange', 'grape', 'strawberry', 'banana', 'lemon']

/** J06 当季食材列表 */
export default function J06({ kind = 'veg', term = 'xiaoxue' }: { kind?: 'veg' | 'fruit'; term?: TermId }) {
  const city = useApp((s) => s.prefs.city)
  const [tab, setTab] = React.useState(kind)
  const [q, setQ] = React.useState('')
  const [supply, setSupply] = React.useState<'all' | 'local' | 'outside'>('all')
  const hasLocal = LOCAL_DATA.has(city)
  const list = (tab === 'veg' ? VEG : FRUIT).map((id) => INGREDIENTS[id])
    .filter((i) => !q || i.name.includes(q) || i.alias?.includes(q))
    .filter((i) => supply === 'all' || i.supply === supply)
    .sort((a, b) => (a.supply === 'local' ? 0 : 1) - (b.supply === 'local' ? 0 : 1))
  return (
    <Page>
      <NavBar title="当季食材" subtitle={`${TERMS[term].name} · ${city}`} />
      <div className="px-gutter">
        {!hasLocal && <p className="mb-3 rounded-input bg-sun-soft px-3 py-2 text-footnote text-[#6B4C00]">{city}本地供应资料暂缺，以下为全国通用时令，供应状态仅供参考</p>}
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-ink-3" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="名称或别名，如 莱菔" aria-label="搜索食材"
            className="h-12 w-full rounded-input bg-card pl-11 pr-11 text-callout shadow-card outline-none focus:ring-4 focus:ring-violet/15" />
          {q && <button aria-label="清除" onClick={() => setQ('')} className="absolute right-0.5 top-0.5 grid h-11 w-11 place-items-center"><X className="h-4 w-4 text-ink-3" /></button>}
        </div>
        <Segmented className="mt-3" value={tab} onChange={setTab} options={[{ value: 'veg', label: '蔬菜' }, { value: 'fruit', label: '水果' }]} />
        <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto">
          <Chip active={supply === 'all'} onClick={() => setSupply('all')}>全部供应</Chip>
          {supply !== 'all' ? <Chip active onRemove={() => setSupply('all')}>{supply === 'local' ? '本地当季' : '外地供应'}</Chip>
            : <><Chip onClick={() => setSupply('local')}>本地当季</Chip><Chip onClick={() => setSupply('outside')}>外地供应</Chip></>}
          <span className="ml-auto shrink-0 text-footnote text-ink-3" aria-live="polite">共 {list.length} 种</span>
        </div>
        {list.length ? (
          <div className="mt-3 grid grid-cols-2 gap-3">
            {list.map((i) => <IngredientTile key={i.id} id={i.id} note={`${i.supply === 'local' ? '本地当季' : i.supply === 'outside' ? '外地供应' : '资料待核实'}${i.price ? ` · ${i.price.v} 元/${i.price.per}` : ''}`} />)}
          </div>
        ) : (
          <Empty art="leafy-green" title="没有符合条件的食材" text={`仍在查看${TERMS[term].name} · ${city} · ${tab === 'veg' ? '蔬菜' : '水果'}`}>
            {supply !== 'all' && <button onClick={() => setSupply('all')} className="press h-10 rounded-full bg-violet-soft px-4 text-footnote font-bold text-primary">清除供应筛选</button>}
            {q && <button onClick={() => setQ('')} className="press h-10 rounded-full border border-line bg-card px-4 text-footnote font-bold text-ink-2">清除关键词</button>}
          </Empty>
        )}
      </div>
    </Page>
  )
}
