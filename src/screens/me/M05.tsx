import { tr, trf, joinT } from '@/lib/i18n'
import * as React from 'react'
import { useRecordPhoto } from '@/lib/photos'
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
  const [taste, setTaste] = React.useState(r?.taste ?? tr("刚好"))
  const photoSrc = useRecordPhoto(r?.id, r?.photo)
  if (!r) return <Page tabBar={false}><NavBar title={tr("记录")} /><p className="pt-10 text-center text-ink-3">{tr("记录已删除")}</p></Page>
  const recipe = RECIPE[r.recipeId]
  return (
    <Page tabBar={false} bottom={<div className="glass rounded-[30px] p-1.5">{edit
      ? <div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={() => { setEdit(false); setNote(r.note ?? '') }}>{tr("取消")}</Button><Button className="flex-[2]" onClick={() => { update(r.id, { note, taste }); setEdit(false); showToast({ msg: tr("记录已更新") }) }}>{tr("保存")}</Button></div>
      : <Button className="w-full" onClick={() => push('R03', { id: r.recipeId, serves: r.serves })}><RotateCw className="h-4 w-4" />{tr("再做一次")}</Button>}</div>}>
      <NavBar title={r.name} subtitle={mdCN(r.date)} right={<div className="relative">
        <button aria-label={tr("更多")} onClick={() => setMenu((m) => !m)} className="press grid h-11 w-11 place-items-center"><MoreHorizontal className="h-5 w-5" /></button>
        {menu && <><button aria-label={tr("关闭菜单")} className="fixed inset-0 z-20 cursor-default" onClick={() => setMenu(false)} />
          <div className="absolute right-0 top-11 z-30 w-40 animate-fade-up rounded-card bg-card p-1 shadow-float">
            <button onClick={() => { setMenu(false); setEdit(true) }} className="press-soft flex h-12 w-full items-center gap-2 rounded-[14px] px-3 text-callout"><Pencil className="h-4 w-4" />{tr("编辑")}</button>
            <button onClick={() => { setMenu(false); setConfirmDel(true) }} className="press-soft flex h-12 w-full items-center gap-2 rounded-[14px] px-3 text-callout text-bad"><Trash2 className="h-4 w-4" />{tr("删除")}</button>
          </div></>}
      </div>} />
      <div className="px-gutter">
        <div className="overflow-hidden rounded-panel shadow-float">{photoSrc ? <img src={photoSrc} alt={tr("我的成品照片")} className="h-[220px] w-full object-cover" /> : <Dish art={recipe.art} bg="night" className="h-[220px] w-full" />}</div>
        {!r.photo && <p className="mt-1.5 text-caption text-ink-3">{tr("这次没有拍照 · 显示食谱示意图")}</p>}
        <h1 className="mt-4 font-display text-title-1 text-ink">{r.name}</h1>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[[mdCN(r.date), tr('日期')], [r.minutes ? trf("{0} 分钟", r.minutes) : tr("未记录"), tr('有效耗时')], [trf('{0} 人', r.serves), tr('份量')]].map(([v, l]) => <div key={l} className="rounded-inner bg-card py-3 shadow-card"><div className="tnum text-callout font-bold text-ink">{v}</div><div className="text-micro text-ink-3">{l}</div></div>)}
        </div>
        <section className="mt-4 rounded-panel bg-card p-4 shadow-card">
          <h2 className="text-headline text-ink">{tr("心得")}</h2>
          {edit ? <>
            <Segmented className="mt-2" value={taste} onChange={setTaste} options={[{ value: '偏淡', label: tr("偏淡") }, { value: '刚好', label: tr("刚好") }, { value: '偏咸', label: tr("偏咸") }]} />
            <Textarea className="mt-2" value={note} onChange={(e) => setNote(e.target.value)} maxLength={140} /><p className="text-right text-caption text-ink-3">{trf("{0}/140 · 编辑不改变统计", note.length)}</p>
          </> : <>
            <p className="mt-1 text-body text-ink-2">{r.note ?? tr("这次没有写心得。")}</p>
            {r.taste && <p className="mt-2 text-footnote text-ink-3">{tr("口味：")}<b className="text-ink">{tr(r.taste)}</b></p>}
          </>}
        </section>
        <button onClick={() => push('R02', { id: r.recipeId })} className="press mt-3 flex h-14 w-full items-center gap-3 rounded-card bg-card px-4 shadow-card"><BookOpen className="h-5 w-5 text-primary" /><span className="flex-1 text-left text-callout font-bold text-ink">{tr("查看原食谱")}</span><span className="text-footnote text-ink-3">{recipe.name}</span></button>
        <p className="mt-3 text-caption text-ink-3">{trf("分类：{0} · 食材组：{1} · 节气：{2}", tr(r.cat), r.groups ? joinT(r.groups) : tr("未记录"), r.term ? tr(r.term) : '—')}</p>
      </div>
      <ConfirmDialog open={confirmDel} onOpenChange={setConfirmDel} title={tr("删除这条记录？")} description={trf("{0} {1}。删除后会从下厨统计中移除，收藏不受影响。", mdCN(r.date), r.name)} destructive confirmText={tr("删除")}
        onConfirm={() => { const rec = del(r.id); setConfirmDel(false); pop(); if (rec) showToast({ msg: tr("记录已删除，统计已更新"), undo: () => restore(rec) }) }} />
    </Page>
  )
}
