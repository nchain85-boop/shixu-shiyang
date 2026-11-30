import { tr, trf, joinT } from '@/lib/i18n'
import * as React from 'react'
import { useRecordPhoto } from '@/lib/photos'
import { MoreHorizontal, Pencil, Trash2, RotateCw, BookOpen, Camera, Share2, Globe2, Lock } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { shrinkImage, savePhoto } from '@/lib/photos'
import { PosterSheet } from '@/screens/recipes/R06'
import { appNow, ymd } from '@/lib/clock'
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
  const [poster, setPoster] = React.useState(false)
  const photoSrc = useRecordPhoto(r?.id, r?.photo)
  // A photo uploaded on this screen shows immediately; the stored copy is read on the next visit.
  const [fresh, setFresh] = React.useState<string | null>(null)
  const fileRef = React.useRef<HTMLInputElement>(null)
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
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) shrinkImage(f).then(async (data) => { await savePhoto(r.id, data); setFresh(data); update(r.id, { photo: true }); showToast({ msg: tr("照片已上传") }) }).catch(() => showToast({ msg: tr("这张照片无法读取，换一张试试") })) }} />
        <div className="relative overflow-hidden rounded-panel">
          {(fresh ?? photoSrc) ? <img src={fresh ?? photoSrc} alt={tr("我的成品照片")} className="h-[240px] w-full object-cover" /> : <Dish art={recipe.art} bg="night" className="h-[240px] w-full" />}
          <button onClick={() => fileRef.current?.click()} className="press absolute bottom-3 right-3 flex h-10 items-center gap-1.5 rounded-full bg-black/45 px-3.5 text-footnote font-semibold text-white backdrop-blur-md"><Camera className="h-4 w-4" aria-hidden />{(fresh ?? photoSrc) ? tr("更换照片") : tr("上传实拍照片")}</button>
        </div>
        {!(fresh ?? photoSrc) && <p className="mt-1.5 text-caption text-ink-3">{tr("还没有实拍照片 · 显示食谱示意图")}</p>}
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
        <section className="mt-3 rounded-panel bg-card px-4">
          <label className="flex min-h-[56px] items-center gap-3 border-b border-line">
            {r.visibility === 'public' ? <Globe2 className="h-5 w-5 text-ink" aria-hidden /> : <Lock className="h-5 w-5 text-ink" aria-hidden />}
            <span className="flex-1"><span className="block text-callout text-ink">{tr("公开这条记录")}</span><span className="block text-caption text-ink-3">{r.visibility === 'public' ? tr("分享后其他人可以看到照片和心得") : tr("仅自己可见")}</span></span>
            <Switch checked={r.visibility === 'public'} onCheckedChange={(v) => { if (!v || useApp.getState().requireAccount(tr("公开你的餐食记录"))) update(r.id, { visibility: v ? 'public' : 'private' }) }} aria-label={tr("公开这条记录")} />
          </label>
          <button onClick={() => { if (useApp.getState().requireAccount(tr("发布餐食分享"))) setPoster(true) }} className="press-soft flex min-h-[56px] w-full items-center gap-3 text-left">
            <Share2 className="h-5 w-5 text-ink" aria-hidden />
            <span className="flex-1"><span className="block text-callout text-ink">{r.sharedAt ? tr("再次分享") : tr("分享这顿饭")}</span><span className="block text-caption text-ink-3">{r.sharedAt ? trf("已于 {0} 分享", mdCN(r.sharedAt)) : tr("生成海报，或发送到微信等应用")}</span></span>
          </button>
        </section>
        <button onClick={() => push('R02', { id: r.recipeId })} className="press mt-3 flex h-14 w-full items-center gap-3 rounded-card bg-card px-4 shadow-card"><BookOpen className="h-5 w-5 text-primary" /><span className="flex-1 text-left text-callout font-bold text-ink">{tr("查看原食谱")}</span><span className="text-footnote text-ink-3">{recipe.name}</span></button>
        <p className="mt-3 text-caption text-ink-3">{trf("分类：{0} · 食材组：{1} · 节气：{2}", tr(r.cat), r.groups ? joinT(r.groups) : tr("未记录"), r.term ? tr(r.term) : '—')}</p>
      </div>
      <PosterSheet open={poster} onOpenChange={setPoster} name={r.name} note={r.note ?? ''} art={recipe.art} photo={fresh ?? photoSrc ?? null} recipeId={r.recipeId}
        onShared={() => update(r.id, { sharedAt: ymd(appNow()) })} />
      <ConfirmDialog open={confirmDel} onOpenChange={setConfirmDel} title={tr("删除这条记录？")} description={trf("{0} {1}。删除后会从下厨统计中移除，收藏不受影响。", mdCN(r.date), r.name)} destructive confirmText={tr("删除")}
        onConfirm={() => { const rec = del(r.id); setConfirmDel(false); pop(); if (rec) showToast({ msg: tr("记录已删除，统计已更新"), undo: () => restore(rec) }) }} />
    </Page>
  )
}
