import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { ShieldCheck, Users, Ban, Package, X } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { Stepper } from '@/components/shell'
import { useApp } from '@/store/app'
import { INGREDIENTS } from '@/data/ingredients'
import { daysAgo, PANTRY_DAYS } from '@/components/v2'
import { cn } from '@/lib/utils'

const ALLERGENS = ['鸡蛋', '花生', '乳制品', '甲壳类', '鱼', '大豆', '小麦', '贝类']
const DISLIKES = ['香菜', '葱', '姜', '蒜', '辣椒', '肥肉', '羊肉', '苦瓜']

const Chip = ({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) => (
  <button onClick={onClick} aria-pressed={on} className={cn('press h-11 rounded-full border px-4 text-footnote', on ? 'border-ink bg-ink font-semibold text-bg' : 'border-line bg-card text-ink-2')}>{children}</button>
)

/** M18 家庭档案 (v2 · T2/E5/F12, T3): who eats, allergies and dislikes — set once, used by every recipe, the prep page and the weekly plan. */
export default function M18() {
  const prefs = useApp((s) => s.prefs)
  const save = useApp((s) => s.savePrefs)
  const pantry = useApp((s) => s.pantry)
  const forget = useApp((s) => s.forgetPantry)
  const tog = (k: 'allergies' | 'dislikes', v: string) => save({ [k]: prefs[k].includes(v) ? prefs[k].filter((x) => x !== v) : [...prefs[k], v] } as any)
  const items = Object.entries(pantry).filter(([id]) => INGREDIENTS[id]).sort((a, b) => b[1] - a[1])
  return (
    <Page tabBar={false}>
      <NavBar title={tr("家庭档案")} />
      <div className="space-y-3 px-gutter">
        <p className="text-footnote text-ink-3">{tr("设置一次，之后的食谱、开做准备和这周吃什么都会用它。只保存在这台设备上。")}</p>

        <section className="rounded-panel bg-card p-4">
          <h2 className="flex items-center gap-2 text-headline text-ink"><Users className="h-5 w-5" aria-hidden />{tr("几个人吃")}</h2>
          <div className="mt-3 flex items-center justify-between"><span className="text-callout text-ink-2">{tr("默认份量")}</span>
            <Stepper value={prefs.serves} onChange={(v) => save({ serves: v })} min={1} max={8} format={(v) => trf("{0} 人", v)} label={tr("默认份量")} /></div>
        </section>

        <section className="rounded-panel bg-card p-4">
          <h2 className="flex items-center gap-2 text-headline text-ink"><ShieldCheck className="h-5 w-5" aria-hidden />{tr("过敏")}</h2>
          <Segmented className="mt-3" value={prefs.allergyMode} onChange={(v: any) => save({ allergyMode: v, allergies: v === 'list' ? prefs.allergies : [] })}
            options={[{ value: 'none', label: tr("没有人过敏") }, { value: 'list', label: tr("有人过敏") }, { value: 'unset', label: tr("暂不设置") }]} />
          {prefs.allergyMode === 'list' && <div className="mt-3 flex flex-wrap gap-2">{ALLERGENS.map((a) => <Chip key={a} on={prefs.allergies.includes(a)} onClick={() => tog('allergies', a)}>{tr(a)}</Chip>)}</div>}
          <p className="mt-2 text-caption text-ink-3">{prefs.allergyMode === 'list' ? tr("含这些过敏原的菜会在详情页和开做前提醒你，并从每周计划里排除。") : prefs.allergyMode === 'none' ? tr("开做前不再逐次确认过敏。") : tr("未设置时，含常见过敏原的菜会在开做前提醒一次。")}</p>
        </section>

        <section className="rounded-panel bg-card p-4">
          <h2 className="flex items-center gap-2 text-headline text-ink"><Ban className="h-5 w-5" aria-hidden />{tr("不吃的")}</h2>
          <div className="mt-3 flex flex-wrap gap-2">{DISLIKES.map((a) => <Chip key={a} on={prefs.dislikes.includes(a)} onClick={() => tog('dislikes', a)}>{tr(a)}</Chip>)}</div>
          <p className="mt-2 text-caption text-ink-3">{tr("每周计划会避开含这些食材的菜。")}</p>
        </section>

        <section className="rounded-panel bg-card p-4">
          <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-headline text-ink"><Package className="h-5 w-5" aria-hidden />{tr("家里常备")}</h2>
            {!!items.length && <button onClick={() => forget()} className="press-soft h-11 px-2 text-footnote font-semibold text-ink-2">{tr("全部清除")}</button>}</div>
          <p className="mt-1 text-caption text-ink-3">{trf("开做时确认过、或在购物车标为买到的食材会记在这里，{0} 天内开做准备会默认勾选，并写明原因。", PANTRY_DAYS)}</p>
          {items.length ? (
            <ul className="mt-2">
              {items.map(([id, t]) => {
                const d = daysAgo(t), stale = d >= PANTRY_DAYS
                return (
                  <li key={id} className="flex min-h-[48px] items-center gap-2 border-b border-line last:border-0">
                    <span className="flex-1 text-callout text-ink">{INGREDIENTS[id].name}</span>
                    <span className={cn('text-caption', stale ? 'text-ink-3 line-through' : 'text-ink-3')}>{d === 0 ? tr("今天确认") : trf("{0} 天前确认", d)}</span>
                    <button onClick={() => forget(id)} aria-label={trf("忘记{0}", INGREDIENTS[id].name)} className="press grid h-11 w-11 place-items-center text-ink-3"><X className="h-4 w-4" aria-hidden /></button>
                  </li>
                )
              })}
            </ul>
          ) : <p className="mt-2 text-footnote text-ink-3">{tr("还没有记录。")}</p>}
        </section>
      </div>
    </Page>
  )
}
