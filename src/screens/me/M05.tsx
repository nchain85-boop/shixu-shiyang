import * as React from 'react'
import { MoreHorizontal, Pencil, Trash2, RotateCw, BookOpen } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/input'
import { Segmented } from '@/components/ui/segmented'
import { ConfirmDialog } from '@/components/ui/dialog'
import { Dish } from '@/art'
import { useApp } from '@/store/app'
import { RECIPE } from '@/data/recipes'
import { mdCN } from '@/lib/stats'

/** M05 做过记录详情与编辑 */
export default function M05({ id }: { id: string }) {
  const r = useApp((s) => s.records.find((x) => x.id === id))
  const update = useApp((s) => s.updateRecord)
  const del = useApp((s) => s.deleteRecord)
  const restore = useApp((s) => s.restoreRecord)
  const push = useApp((s) => s.push)
  const pop = useApp((s) => s.pop)
  const showToast = useApp((s) => s.showToast)
  const [menu, setMenu] = React.useState(false)
  const [edit, setEdit] = React.useState(false)
  const [confirmDel, setConfirmDel] = React.useState(false)
  const [note, setNote] = React.useState(r?.note ?? '')
  const [taste, setTaste] = React.useState(r?.taste ?? '刚好')
  if (!r) return <Page tabBar={false}><NavBar title="记录" /><p className="pt-10 text-center text-ink-3">记录已删除</p></Page>
  const recipe = RECIPE[r.recipeId]
  return (
    <Page tabBar={false} bottom={<div className="glass rounded-[30px] p-1.5">{edit
      ? <div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={() => { setEdit(false); setNote(r.note ?? '') }}>取消</Button><Button className="flex-[2]" onClick={() => { update(r.id, { note, taste }); setEdit(false); showToast({ msg: '记录已更新' }) }}>保存</Button></div>
      : <Button className="w-full" onClick={() => push('R03', { id: r.recipeId, serves: r.serves })}><RotateCw className="h-4 w-4" />再做一次</Button>}</div>}>
      <NavBar title={r.name} subtitle={mdCN(r.date)} right={<div className="relative">
        <button aria-label="更多" onClick={() => setMenu((m) => !m)} className="press grid h-11 w-11 place-items-center"><MoreHorizontal className="h-5 w-5" /></button>
        {menu && <><button aria-label="关闭菜单" className="fixed inset-0 z-20 cursor-default" onClick={() => setMenu(false)} />
          <div className="absolute right-0 top-11 z-30 w-40 animate-fade-up rounded-card bg-card p-1 shadow-float">
            <button onClick={() => { setMenu(false); setEdit(true) }} className="press-soft flex h-12 w-full items-center gap-2 rounded-[14px] px-3 text-callout"><Pencil className="h-4 w-4" />编辑</button>
            <button onClick={() => { setMenu(false); setConfirmDel(true) }} className="press-soft flex h-12 w-full items-center gap-2 rounded-[14px] px-3 text-callout text-bad"><Trash2 className="h-4 w-4" />删除</button>
          </div></>}
      </div>} />
      <div className="px-gutter">
        <div className="overflow-hidden rounded-panel shadow-float"><Dish art={recipe.art} bg="night" className="h-[220px] w-full" /></div>
        {!r.photo && <p className="mt-1.5 text-caption text-ink-3">这次没有拍照 · 显示食谱示意图</p>}
        <h1 className="mt-4 font-display text-title-1 text-ink">{r.name}</h1>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[[mdCN(r.date), '日期'], [r.minutes ? `${r.minutes} 分钟` : '未记录', '有效耗时'], [`${r.serves} 人`, '份量']].map(([v, l]) => <div key={l} className="rounded-inner bg-card py-3 shadow-card"><div className="tnum text-callout font-bold text-ink">{v}</div><div className="text-micro text-ink-3">{l}</div></div>)}
        </div>
        <section className="mt-4 rounded-panel bg-card p-4 shadow-card">
          <h2 className="text-headline text-ink">心得</h2>
          {edit ? <>
            <Segmented className="mt-2" value={taste} onChange={setTaste} options={[{ value: '偏淡', label: '偏淡' }, { value: '刚好', label: '刚好' }, { value: '偏咸', label: '偏咸' }]} />
            <Textarea className="mt-2" value={note} onChange={(e) => setNote(e.target.value)} maxLength={140} /><p className="text-right text-caption text-ink-3">{note.length}/140 · 编辑不改变统计</p>
          </> : <>
            <p className="mt-1 text-body text-ink-2">{r.note ?? '这次没有写心得。'}</p>
            {r.taste && <p className="mt-2 text-footnote text-ink-3">口味：<b className="text-ink">{r.taste}</b></p>}
          </>}
        </section>
        <button onClick={() => push('R02', { id: r.recipeId })} className="press mt-3 flex h-14 w-full items-center gap-3 rounded-card bg-card px-4 shadow-card"><BookOpen className="h-5 w-5 text-primary" /><span className="flex-1 text-left text-callout font-bold text-ink">查看原食谱</span><span className="text-footnote text-ink-3">{recipe.name}</span></button>
        <p className="mt-3 text-caption text-ink-3">分类：{r.cat} · 食材组：{r.groups?.join('、') ?? '未记录'} · 节气：{r.term ?? '—'}</p>
      </div>
      <ConfirmDialog open={confirmDel} onOpenChange={setConfirmDel} title="删除这条记录？" description={`${mdCN(r.date)} ${r.name}。删除后会从下厨统计中移除，收藏不受影响。`} destructive confirmText="删除"
        onConfirm={() => { const rec = del(r.id); setConfirmDel(false); pop(); if (rec) showToast({ msg: '记录已删除，统计已更新', undo: () => restore(rec) }) }} />
    </Page>
  )
}
