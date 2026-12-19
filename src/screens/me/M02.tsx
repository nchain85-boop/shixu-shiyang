import { joinT, tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { MapPin, ChevronRight, Plus, Check } from 'lucide-react'
import { Page, NavBar, Stepper, Chip } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/dialog'
import { Art } from '@/art'
import { useApp, type Prefs } from '@/store/app'
import { CUISINES } from '@/data/recipes'
import { cn } from '@/lib/utils'

const TASTES = [['清淡', 'leafy-green'], ['鲜香', 'mushroom'], ['酸甜', 'tomato'], ['麻辣', 'hot-pepper'], ['咸鲜', 'salt'], ['香甜', 'honey-pot']]
const ALLERGENS = [['鸡蛋', 'egg'], ['花生', 'peanuts'], ['乳制品', 'glass-of-milk'], ['甲壳类', 'shrimp'], ['鱼', 'fish'], ['大豆', 'beans'], ['小麦', 'bread'], ['贝类', 'oyster']]
const GOALS = ['多吃蔬菜', '控制油盐', '高蛋白', '控糖', '每周下厨 3 次', '少吃夜宵']
const MEALS = ['早餐', '午餐', '晚餐', '加餐']
const TOOLS = ['炒锅', '汤锅', '蒸锅', '砂锅', '平底锅', '电饭锅', '烤箱', '空气炸锅']

const Card = ({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) => (
  <section className="rounded-panel bg-card p-4 shadow-card"><h2 className="text-headline text-ink">{title}</h2>{sub && <p className="text-caption text-ink-3">{sub}</p>}<div className="mt-3">{children}</div></section>
)

/** M02 饮食偏好 — the user's saved dietary profile; edits stay a draft until saved. */
export default function M02() {
  const prefs = useApp((s) => s.prefs)
  const save = useApp((s) => s.savePrefs)
  const pop = useApp((s) => s.pop)
  const openSheet = useApp((s) => s.openSheet)
  const showToast = useApp((s) => s.showToast)
  const sessions = useApp((s) => s.sessions.length)
  const [d, setD] = React.useState<Prefs>(prefs)
  const [leave, setLeave] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [custom, setCustom] = React.useState('')
  React.useEffect(() => setD((x) => ({ ...x, city: prefs.city })), [prefs.city]) // region applies on its own
  const dirty = JSON.stringify({ ...d, city: '' }) !== JSON.stringify({ ...prefs, city: '' })
  const tog = (k: 'tastes' | 'dislikes' | 'allergies' | 'tools' | 'cuisines' | 'goals' | 'meals', v: string) => setD((x) => ({ ...x, [k]: (x[k] as string[]).includes(v) ? (x[k] as string[]).filter((y) => y !== v) : [...(x[k] as string[]), v] }))
  return (
    <Page tabBar={false} bottom={<div className="glass rounded-[30px] p-1.5"><Button className="w-full" disabled={!dirty || busy} onClick={() => { setBusy(true); setTimeout(() => { save(d); setBusy(false); showToast({ msg: sessions ? tr("偏好已保存 · 进行中的跟做会在恢复时重新核对") : tr("偏好已保存，推荐与筛选已更新") }) }, 500) }}>{busy ? tr("正在保存…") : dirty ? tr("保存偏好") : tr("已保存")}</Button></div>}>
      <NavBar title={tr("饮食偏好")} onBack={() => (dirty ? setLeave(true) : pop())} />
      <div className="space-y-3 px-gutter">
        <div className="relative overflow-hidden rounded-panel bg-night p-4 text-white shadow-float">
          <Art name="woman-cook" size={84} className="absolute -bottom-2 right-2" />
          <div className="text-micro font-bold tracking-[0.16em] text-sun">{tr("我的饮食档案")}</div>
          <div className="mt-1 w-[70%] text-title-3">{trf("{0}{1} 人份 · {2}", d.tastes.length ? joinT(d.tastes) + " · " : "", d.serves, d.allergyMode === 'none' ? tr("无已知过敏") : d.allergyMode === 'unset' ? tr("过敏未设置") : trf("{0} 项过敏", d.allergies.length))}</div>
          <div className="mt-1 text-caption text-white/60">{tr("用于时令推荐、食谱排序与跟做安全核对")}</div>
        </div>
        <Card title={tr("地区与人数")}>
          <button onClick={() => openSheet({ name: 'j03', params: { from: 'M02' } })} className="press-soft flex h-[52px] w-full items-center gap-3 border-b border-line text-left">
            <MapPin className="h-5 w-5 text-primary" /><span className="flex-1 text-callout text-ink">{tr("所在地区")}</span><span className="text-callout font-bold text-ink">{tr(prefs.city)}</span><ChevronRight className="h-4 w-4 text-ink-3" />
          </button>
          <div className="flex h-[60px] items-center justify-between"><span className="text-callout text-ink">{tr("常用人数")}</span><Stepper value={d.serves} onChange={(v) => setD({ ...d, serves: v })} min={1} max={20} format={(v) => trf("{0} 人", v)} label={tr("常用人数")} /></div>
        </Card>
        <Card title={tr("口味偏好")} sub={tr("可多选")}>
          <div className="grid grid-cols-3 gap-2">
            {TASTES.map(([t, a]) => {
              const on = d.tastes.includes(t)
              return (
                <button key={t} onClick={() => tog('tastes', t)} aria-pressed={on} className={cn('press relative flex flex-col items-center rounded-inner py-3 transition-all duration-300', on ? 'bg-card ring-2 ring-ink' : 'bg-fill/60')}>
                  <Art name={a} size={36} /><span className={cn('mt-1 text-footnote', on ? 'font-semibold text-ink' : 'text-ink-2')}>{tr(t)}</span>
                  {on && <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-action"><Check className="h-3 w-3 text-on-action" strokeWidth={3} /></span>}
                </button>
              )
            })}
          </div>
          <div className="mt-4 text-footnote font-bold text-ink-2">{tr("辣度")}</div>
          <Segmented className="mt-2" value={String(d.spice) as any} onChange={(v) => setD({ ...d, spice: +v })} options={[{ value: '0', label: tr("不吃辣") }, { value: '1', label: tr("微辣") }, { value: '2', label: tr("中辣") }, { value: '3', label: tr("特辣") }]} />
        </Card>
        <Card title={tr("喜欢的菜系")} sub={tr("排在前面推荐")}>
          <div className="flex flex-wrap gap-2">{CUISINES.map((c) => <Chip key={c.id} active={d.cuisines.includes(c.id)} onClick={() => tog('cuisines', c.id)} icon={<Art name={c.art} size={18} />}>{c.label}</Chip>)}</div>
        </Card>
        <Card title={tr("过敏原")} sub={tr("限制始终生效：含过敏原的菜不推荐，跟做前强制核对")}>
          <Segmented value={d.allergyMode} onChange={(v) => setD({ ...d, allergyMode: v, allergies: v === 'list' ? d.allergies : [] })} options={[{ value: 'none', label: tr("无已知过敏") }, { value: 'list', label: tr("有过敏") }, { value: 'unset', label: tr("暂不设置") }]} />
          {d.allergyMode === 'list' && (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {ALLERGENS.map(([a, art]) => { const on = d.allergies.includes(a); return (
                <button key={a} onClick={() => tog('allergies', a)} aria-pressed={on} className={cn('press flex flex-col items-center rounded-inner py-2.5', on ? 'bg-bad-soft ring-2 ring-bad' : 'bg-fill/60')}><Art name={art} size={28} /><span className={cn('mt-1 text-caption', on ? 'font-bold text-bad' : 'text-ink-2')}>{tr(a)}</span></button>) })}
            </div>
          )}
          {d.allergyMode === 'unset' && <p className="mt-2 text-caption text-ink-3">{tr("未设置时，含常见过敏原的菜会在详情页显示提示")}</p>}
        </Card>
        <Card title={tr("忌口")} sub={tr("不影响安全，只调整推荐")}>
          <div className="flex flex-wrap gap-2">{d.dislikes.map((x) => <Chip key={x} active onRemove={() => tog('dislikes', x)}>{tr(x)}</Chip>)}</div>
          <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (custom.trim() && !d.dislikes.includes(custom.trim())) { setD({ ...d, dislikes: [...d.dislikes, custom.trim()] }); setCustom('') } }}>
            <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder={tr("添加忌口，如 羊肉")} aria-label={tr("添加忌口")} className="h-11 flex-1 rounded-input border border-line bg-bg px-3 text-callout outline-none focus:border-violet" />
            <Button type="submit" size="icon" variant="secondary" aria-label={tr("添加")}><Plus className="h-5 w-5" /></Button>
          </form>
          <div className="mt-2 flex flex-wrap gap-2">{['香菜', '肥肉', '内脏', '葱', '芹菜'].filter((x) => !d.dislikes.includes(x)).map((x) => <button key={x} onClick={() => tog('dislikes', x)} className="press h-8 rounded-full border border-dashed border-line px-3 text-caption text-ink-3">+ {tr(x)}</button>)}</div>
        </Card>
        <Card title={tr("营养目标")}><div className="flex flex-wrap gap-2">{GOALS.map((g) => <Chip key={g} active={d.goals.includes(g)} onClick={() => tog('goals', g)}>{tr(g)}</Chip>)}</div></Card>
        <Card title={tr("常做的餐次")}><div className="flex flex-wrap gap-2">{MEALS.map((g) => <Chip key={g} active={d.meals.includes(g)} onClick={() => tog('meals', g)}>{tr(g)}</Chip>)}</div></Card>
        <Card title={tr("常用厨具")} sub={tr("用于筛选与准备页设备核对")}><div className="flex flex-wrap gap-2">{TOOLS.map((g) => <Chip key={g} active={d.tools.includes(g)} onClick={() => tog('tools', g)}>{tr(g)}</Chip>)}</div></Card>
        <section className="flex items-center gap-3 rounded-panel bg-card p-4 shadow-card">
          <div className="flex-1"><div className="text-headline text-ink">{tr("个性化推荐")}</div><div className="text-caption text-ink-3">{tr("按偏好和下厨记录排序；关闭后只按节气推荐")}</div></div>
          <Switch checked={d.personalize} onCheckedChange={(v) => setD({ ...d, personalize: v })} aria-label={tr("个性化推荐")} />
        </section>
      </div>
      <ConfirmDialog open={leave} onOpenChange={setLeave} title={tr("有未保存的修改")} description={tr("放弃后将恢复为上次保存的偏好；已应用的地区不受影响。")} cancelText={tr("继续编辑")} confirmText={tr("放弃")} destructive onConfirm={() => { setLeave(false); pop() }} />
    </Page>
  )
}
