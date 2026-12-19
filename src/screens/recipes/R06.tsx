import { tr, trf, mdLong } from '@/lib/i18n'
import { TERMS } from '@/data/terms'
import * as React from 'react'
import { Camera, X, CheckCircle2, Share2, Download } from 'lucide-react'
import { Page, NavBar } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { Textarea } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Dish, Art } from '@/art'
import { useApp } from '@/store/app'
import { RECIPE, CAT_LABEL, type Recipe } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import type { Group5 } from '@/data/records'
import { appNow, ymd } from '@/lib/clock'
import { shrinkImage, savePhoto } from '@/lib/photos'
import { renderPoster, saveBlob } from '@/lib/poster'
import { currentTerm } from '@/lib/solar'
import { termNameZh } from '@/i18n/content'
import { ConfirmDialog } from '@/components/ui/dialog'

const CAT_TO_RECORD: Record<string, string> = { stirfry: '家常炒菜', soup: '汤炖', braise: '汤炖', main: '主食', salad: '凉拌', steam: '蒸菜', light: '主食', dessert: '甜品' }

/** Today's month/day in the current language, from the app clock. */
const todayLabel = () => { const d = ymd(appNow()); return mdLong(+d.slice(5, 7), +d.slice(8)) }

const DAIRY = new Set(['milk', 'cream', 'cheese', 'mascarpone', 'yogurt'])
/** Food groups a recipe contributes, from its ingredients (pantry seasonings don't count). */
function groupsOf(r: Recipe): Group5[] {
  const g = new Set<Group5>()
  for (const x of r.ings) {
    const i = INGREDIENTS[x.id]; if (!i) continue
    if (DAIRY.has(i.id)) g.add('奶类')
    else if (i.group === 'veg') g.add('蔬菜')
    else if (i.group === 'protein' || i.group === 'soy') g.add('蛋白质类')
    else if (i.group === 'staple') g.add('主食')
    else if (i.group === 'fruit') g.add('水果')
  }
  return (['蔬菜', '蛋白质类', '主食', '水果', '奶类'] as Group5[]).filter((x) => g.has(x))
}

/** R06 烹饪完成与记录 */
export default function R06({ sessionId }: { sessionId: string }) {
  const s = useApp((st) => st.sessions.find((x) => x.id === sessionId))
  const [snap] = React.useState(() => s)
  const addRecord = useApp((st) => st.addRecord)
  const endSession = useApp((st) => st.endSession)
  const pop = useApp((st) => st.pop)
  const showToast = useApp((st) => st.showToast)
  const [photo, setPhoto] = React.useState<string | null>(null)
  const [note, setNote] = React.useState('')
  const [taste, setTaste] = React.useState<'淡' | '好' | '咸'>('好')
  const [state, setState] = React.useState<'edit' | 'saving' | 'saved'>('edit')
  const [poster, setPoster] = React.useState(false)
  const [leave, setLeave] = React.useState(false)
  const fileRef = React.useRef<HTMLInputElement>(null)
  if (!snap) return (
    // Session already finished (e.g. the app was reopened after saving): never leave the user on a blank screen.
    <Page tabBar={false} bottom={<div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={() => { pop(); useApp.getState().popToRoot('jieqi') }}>{tr("回节气")}</Button>
      <Button className="flex-[1.4]" onClick={() => { pop(); const st = useApp.getState(); st.switchTab('me'); st.popToRoot('me'); st.push('M04') }}>{tr("查看做过记录")}</Button></div>}>
      <NavBar title={tr("烹饪完成")} />
      <div className="flex flex-col items-center px-gutter pt-12 text-center">
        <CheckCircle2 className="h-14 w-14 text-ok" />
        <p className="mt-4 text-title-3 text-ink">{tr("这次跟做已经结束")}</p>
        <p className="mt-1 text-callout text-ink-2">{tr("如果已经保存，记录在「我的 · 做过记录」里。")}</p>
      </div>
    </Page>
  )
  const r = RECIPE[snap.recipeId]
  // v2 · F06/E8: the time shown is measured on the cooking screen; the recipe's figure is labelled as an estimate
  const estMinutes = r.steps.reduce((a, b) => a + b.min, 0)
  const measured = (snap.activeMs ?? 0) > 0
  const minutes = measured ? Math.max(1, Math.round((snap.activeMs ?? 0) / 60000)) : estMinutes
  const recId = 'R-' + snap.id

  const save = () => {
    if (!useApp.getState().requireAccount(tr("保存这次的下厨记录"))) return
    setState('saving')
    setTimeout(() => {
      const now = appNow()
      addRecord({ id: recId, date: ymd(now), recipeId: r.id, name: r.name, cat: CAT_TO_RECORD[r.cat], minutes, measured, estMinutes, groups: groupsOf(r), tags: [], serves: snap.serves, note, taste: { 淡: '偏淡', 好: '刚好', 咸: '偏咸' }[taste], photo: !!photo, term: termNameZh(currentTerm(now).id as any) })
      if (photo) savePhoto(recId, photo)
      endSession(snap.id); setState('saved')
    }, 700)
  }
  if (state === 'saved') return (
    <Page tabBar={false} bottom={<div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={() => { pop(); useApp.getState().popToRoot('jieqi') }}>{tr("回节气")}</Button>
      <Button className="flex-[1.4]" onClick={() => { pop(); const st = useApp.getState(); st.switchTab('me'); st.popToRoot('me'); st.push('M05', { id: recId }) }}>{tr("查看记录")}</Button></div>}>
      <div className="flex flex-col items-center px-gutter text-center" style={{ paddingTop: 'calc(var(--safe-top) + 40px)' }}>
        <div className="relative"><Dish art={r.art} bg="night" className="h-44 w-44" rounded="rounded-full" /><CheckCircle2 className="absolute -bottom-1 -right-1 h-12 w-12 rounded-full bg-white fill-ok text-white" /></div>
        <Art name="party-popper" size={40} className="mt-5" />
        <h1 className="mt-2 font-display text-title-1 text-ink">{tr("记录已保存")}</h1>
        <p className="mt-1 text-callout text-ink-2">{trf("{0} · {1} · {2} 分钟 · {3} 人份", r.name, todayLabel(), minutes, snap.serves)}</p>
        <p className="mt-1 text-footnote text-ink-3">{tr("已计入「我的 · 下厨回顾」近 30 天统计")}</p>
        <Button variant="secondary" className="mt-5" onClick={() => setPoster(true)}><Share2 className="h-4 w-4" />{tr("生成分享海报")}</Button>
      </div>
      <PosterSheet open={poster} onOpenChange={setPoster} name={r.name} note={note} art={r.art} photo={photo} recipeId={r.id} />
    </Page>
  )
  return (
    <Page tabBar={false} bottom={<div className="glass rounded-[30px] p-1.5"><Button className="w-full" disabled={state === 'saving'} onClick={save}>{state === 'saving' ? tr("正在保存…") : tr("保存记录")}</Button></div>}>
      <NavBar title={tr("本次完成")} onBack={() => setLeave(true)} />
      <div className="px-gutter">
        <div className="rounded-panel bg-night p-4 text-white shadow-float">
          <div className="text-micro font-bold tracking-[0.16em] text-sun">{tr("本次完成")}</div>
          <div className="mt-1 text-title-2">{r.name}</div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[[tr('{0} 人').replace('{0}', String(snap.serves)), tr('份量')], [tr('{0} 分钟').replace('{0}', String(minutes)), measured ? tr('实际用时') : tr('预计用时')], [`${r.steps.length}/${r.steps.length}`, tr('已确认步骤')]].map(([v, l]) => <div key={l} className="rounded-inner bg-white/10 py-2.5"><div className="tnum text-headline">{v}</div><div className="text-micro text-white/60">{l}</div></div>)}
          </div>
          {measured && <p className="mt-2 text-caption text-white/60">{trf("按跟做页实际计时 · 菜谱预计 {0} 分钟", estMinutes)}</p>}
        </div>
        <h2 className="mt-5 text-headline text-ink">{tr("成品照片")} <span className="text-caption font-normal text-ink-3">{tr("选填")}</span></h2>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) shrinkImage(f).then(setPhoto).catch(() => showToast({ msg: tr("这张照片无法读取，换一张试试") })) }} />
        {photo ? (
          <div className="relative mt-2 h-44 overflow-hidden rounded-panel"><img src={photo} alt={tr("成品照片预览")} className="h-full w-full object-cover" />
            <button aria-label={tr("移除照片")} onClick={() => setPhoto(null)} className="glass-chip press absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-full"><X className="h-4 w-4" /></button></div>
        ) : (
          <button onClick={() => fileRef.current?.click()} className="press mt-2 flex h-32 w-full flex-col items-center justify-center gap-1.5 rounded-panel border-2 border-dashed border-muted bg-card text-ink-3">
            <Camera className="h-7 w-7 text-primary" /><span className="text-footnote font-bold">{tr("拍照或从相册选择")}</span>
          </button>
        )}
        <h2 className="mt-5 text-headline text-ink">{tr("口味")}</h2>
        <Segmented className="mt-2" value={taste} onChange={setTaste} options={[{ value: '淡', label: tr("偏淡") }, { value: '好', label: tr("刚好") }, { value: '咸', label: tr("偏咸") }]} />
        <h2 className="mt-5 text-headline text-ink">{tr("心得")}</h2>
        <Textarea className="mt-2" value={note} onChange={(e) => setNote(e.target.value)} maxLength={140} placeholder={tr("下次想改进的地方，比如：番茄再多炒一会儿")} aria-describedby="note-count" />
        <p id="note-count" className="mt-1 text-right text-caption text-ink-3">{note.length}/140</p>
        <p className="text-caption text-ink-3">{trf("分类：{0} · 保存后才会计入统计", CAT_LABEL[r.cat])}</p>
      </div>
      <ConfirmDialog open={leave} onOpenChange={setLeave} title={tr("放弃这次记录？")} description={tr("未保存的照片和心得会丢失，也不会计入统计。")} cancelText={tr("继续编辑")} confirmText={tr("放弃")} destructive onConfirm={() => { setLeave(false); endSession(snap.id); pop() }} />
    </Page>
  )
}

export function PosterSheet({ open, onOpenChange, name, note, art, photo, recipeId, onShared }: { open: boolean; onOpenChange: (o: boolean) => void; name: string; note: string; art: any; photo: string | null; recipeId: string; onShared?: () => void }) {
  const [withNote, setWithNote] = React.useState(true)
  const [withPhoto, setWithPhoto] = React.useState(!!photo)
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator
  const [saving, setSaving] = React.useState(false)
  const showToast = useApp((s) => s.showToast)
  const savePoster = async () => {
    setSaving(true)
    try {
      const blob = await renderPoster({ image: withPhoto && photo ? photo : art?.photo, label: `${TERMS[currentTerm(appNow()).id].name} · ${todayLabel()}`, name, note: withNote ? note : undefined, brand: tr("时序食养 · 跟着节气吃") })
      await saveBlob(blob, `seasonal-table-${recipeId}.png`)
      onShared?.()
      showToast({ msg: tr("海报已生成") })
    } catch { showToast({ msg: tr("海报生成失败，请稍后再试") }) }
    setSaving(false)
  }
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {open && (
        <SheetContent title={tr("分享海报")} footer={<div className="flex gap-2"><Button variant="outline" className="flex-1" disabled={saving} onClick={savePoster}><Download className="h-4 w-4" />{saving ? tr("正在生成…") : tr("保存图片")}</Button>
          {canShare && <Button className="flex-1" onClick={() => navigator.share?.({ title: name, text: trf("我在时序食养做了{0}", name) }).then(() => onShared?.()).catch(() => {})}><Share2 className="h-4 w-4" />{tr("分享")}</Button>}</div>}>
          <div className="mx-auto w-[240px] overflow-hidden rounded-panel bg-night text-white shadow-float">
            {withPhoto && photo ? <img src={photo} alt="" className="h-[200px] w-full object-cover" /> : <Dish art={art} bg="night" className="h-[200px] w-full" />}
            <div className="p-4"><div className="text-micro font-bold text-sun">{`${TERMS[currentTerm(appNow()).id].name} · ${todayLabel()}`}</div><div className="font-serif text-title-2">{name}</div>
              {withNote && note && <p className="mt-1 text-caption text-white/70">“{note}”</p>}<div className="mt-3 text-micro text-white/50">{tr("时序食养 · 跟着节气吃")}</div></div>
          </div>
          <div className="mt-4 rounded-card bg-card px-4 shadow-card">
            <label className="flex h-[52px] items-center justify-between border-b border-line"><span className="text-callout">{tr("显示心得")}</span><Switch checked={withNote} onCheckedChange={setWithNote} /></label>
            <label className="flex h-[52px] items-center justify-between"><span className="text-callout">{tr("使用我的照片")}</span><Switch checked={withPhoto} disabled={!photo} onCheckedChange={setWithPhoto} /></label>
          </div>
        </SheetContent>
      )}
    </Sheet>
  )
}
