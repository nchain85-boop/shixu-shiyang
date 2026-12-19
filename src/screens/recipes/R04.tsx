import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { X, ListOrdered, Play, Pause, RotateCcw, ChevronLeft, Check, ShieldAlert, Eye, HelpCircle, Hourglass, Plus, Undo2, Lightbulb, Sun, Type, Mic, MicOff } from 'lucide-react'
import { Page } from '@/components/shell'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { ConfirmDialog } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Dish } from '@/art'
import { useApp, type Session } from '@/store/app'
import { RECIPE, TECHNIQUES } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import { Illo } from '@/art/illo'
import { cn } from '@/lib/utils'

const mmss = (s: number) => `${String(Math.floor(Math.max(0, s) / 60)).padStart(2, '0')}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`
import { remainingOf } from '@/lib/timer'
export { remainingOf }
function beep() { try { const a = new AudioContext(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(.2, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .6); o.start(); o.stop(a.currentTime + .6) } catch { /* no audio */ } }

/** R04 步骤跟做 — one step per screen, dark focus shell, thumb-zone actions. */
export default function R04({ sessionId }: { sessionId: string }) {
  const session = useApp((s) => s.sessions.find((x) => x.id === sessionId))
  const update = useApp((s) => s.updateSession)
  const endSession = useApp((s) => s.endSession)
  const push = useApp((s) => s.push)
  const pop = useApp((s) => s.pop)
  const [, tick] = React.useState(0)
  const [exit, setExit] = React.useState(false)
  const [endConfirm, setEndConfirm] = React.useState(false)
  const [overview, setOverview] = React.useState(false)
  const [help, setHelp] = React.useState<null | 'understand' | 'state' | 'problem'>(null)
  const [resetConfirm, setResetConfirm] = React.useState(false)
  const [viewStep, setViewStep] = React.useState<number | null>(null)
  const firedRef = React.useRef(false)
  const settings = useApp((s) => s.settings)
  const hints = useApp((s) => s.hints)
  const large = !!settings.largeType
  // v2 · F06/E8: measure active cooking time while this screen is open
  const stepRef = React.useRef(0)
  React.useEffect(() => {
    if (!sessionId) return
    useApp.getState().clockStart(sessionId)
    return () => useApp.getState().clockStop(sessionId, stepRef.current)
  }, [sessionId])
  // v2 · T5: keep the screen awake while cooking (where the browser supports it)
  React.useEffect(() => {
    if (!settings.keepAwake || !('wakeLock' in navigator)) return
    let lock: any = null, gone = false
    ;(navigator as any).wakeLock.request('screen').then((l: any) => { if (gone) l.release(); else lock = l }).catch(() => {})
    return () => { gone = true; lock?.release?.() }
  }, [settings.keepAwake])
  React.useEffect(() => { const t = setInterval(() => tick((x) => x + 1), 250); return () => clearInterval(t) }, [])
  React.useEffect(() => {
    const tm = session?.timer
    if (session && tm?.running && remainingOf(tm) <= 0) {
      update(session.id, { timer: { ...tm, remaining: 0, running: false, startedAt: null } })
      if (!firedRef.current) { firedRef.current = true; beep() }
    }
  })
  if (!session) return (
    <Page tabBar={false} bg="bg-night">
      <div className="flex min-h-full flex-col items-center px-gutter pt-[calc(var(--safe-top)+88px)] text-center text-white">
        <span className="grid h-28 w-28 place-items-center rounded-full bg-white/[.07]"><Illo name="party" size={72} /></span>
        <h1 className="mt-6 font-serif text-title-1 font-bold leading-8">{tr("这次跟做已经结束")}</h1>
        <p className="mt-2 max-w-[290px] text-callout text-white/70">{tr("完成的菜会保存在「我的 · 餐食记录」里，随时可以补上照片和心得。")}</p>
        <div className="mt-8 flex w-full max-w-[320px] flex-col gap-2.5">
          <Button variant="sun" className="w-full" onClick={() => { const st = useApp.getState(); st.pop(); st.switchTab('me'); st.push('M09') }}>{tr("查看餐食记录")}</Button>
          <Button variant="outline" className="w-full border-white/20 bg-white/10 text-white hover:bg-white/20" onClick={pop}>{tr("返回")}</Button>
        </div>
      </div>
    </Page>
  )

  const r = RECIPE[session.recipeId]
  stepRef.current = session.step
  const idx = viewStep ?? session.step
  const step = r.steps[idx]
  const readOnly = viewStep !== null && viewStep !== session.step
  const last = session.step === r.steps.length - 1
  const t = session.timer && session.step === idx ? session.timer : null
  const remain = t ? remainingOf(t) : step.timer ?? 0
  const finished = !!t && remain <= 0
  const focus = session.guide === 'focus'

  const setTimer = (patch: Partial<NonNullable<Session['timer']>>) => update(session.id, { timer: { total: step.timer!, remaining: step.timer!, running: false, startedAt: null, ...(session.timer ?? {}), ...patch } })
  const startT = () => { firedRef.current = false; setTimer({ running: true, startedAt: Date.now(), remaining: t ? remain : step.timer! }) }
  const pauseT = () => setTimer({ running: false, startedAt: null, remaining: remain })
  const resetT = () => { firedRef.current = false; update(session.id, { timer: { total: step.timer!, remaining: step.timer!, running: false, startedAt: null } }) }
  const goStep = (k: number) => {
    pauseIfRunning()
    // close the clock on the step being left, then keep timing the next one
    const st = useApp.getState(); st.clockStop(session.id, session.step)
    update(session.id, { step: k, done: Array.from(new Set([...session.done, session.step])).filter((x) => x < k), timer: null }); setViewStep(null)
    useApp.getState().clockStart(session.id)
  }
  const pauseIfRunning = () => { if (t?.running) pauseT() }
  const confirmDone = () => {
    if (last) { pauseIfRunning(); useApp.getState().clockStop(session.id, session.step); update(session.id, { done: r.steps.map((_, i) => i), timer: null }); useApp.getState().pop(); push('R06', { sessionId: session.id }); return }
    goStep(session.step + 1)
  }
  const meas = step.measure ? session.measures[`${idx}`] ?? [] : []
  const measTotal = meas.reduce((a, b) => a + b, 0)

  return (
    <Page tabBar={false} bg="bg-night" bottom={
      readOnly ? <Button variant="sun" className="w-full" onClick={() => setViewStep(null)}>{trf("回到当前第 {0} 步", session.step + 1)}</Button> :
      <div className="glass-dark flex gap-2 rounded-[30px] p-1.5">
        <Button variant="outline" className="flex-1 border-white/20 bg-white/10 text-white hover:bg-white/20" disabled={session.step === 0} onClick={() => goStep(session.step - 1)}><ChevronLeft className="h-4 w-4" />{tr("上一步")}</Button>
        <Button variant="sun" className="flex-[1.6]" onClick={confirmDone}><Check className="h-5 w-5" strokeWidth={3} />{last ? tr("完成烹饪") : tr("确认完成")}</Button>
      </div>}>
      <div className="sticky top-0 z-30 bg-night/90 backdrop-blur-xl" style={{ paddingTop: 'var(--safe-top)' }}>
        <div className="flex h-[52px] items-center gap-2 px-3 text-white">
          <button aria-label={tr("退出跟做")} onClick={() => { pauseIfRunning(); setExit(true) }} className="press grid h-11 w-11 place-items-center rounded-full"><span className="grid h-10 w-10 place-items-center rounded-full bg-white/10"><X className="h-5 w-5" /></span></button>
          <div className="flex-1 text-center"><div className="text-headline">{r.name}</div><div className="tnum text-caption text-white/60">{trf("第 {0}/{1} 步{2}", idx + 1, r.steps.length, readOnly && tr(" · 回看（只读）"))}</div></div>
          <button aria-label={tr("步骤总览")} onClick={() => setOverview(true)} className="press grid h-11 w-11 place-items-center rounded-full"><span className="grid h-10 w-10 place-items-center rounded-full bg-white/10"><ListOrdered className="h-5 w-5" /></span></button>
        </div>
        <div className="mx-4 flex gap-1 pb-2">{r.steps.map((_, i) => <span key={i} className={cn('h-1 flex-1 rounded-full', i < session.step ? 'bg-sun' : i === session.step ? 'bg-white' : 'bg-white/15')} />)}</div>
      </div>

      <div className="px-gutter text-white">
        {/* v2 · F08: no repeated dish photo — the instruction and timer sit right under the step number */}
        <CookTools large={large} keepAwake={!!settings.keepAwake} onVoice={(cmd) => { if (cmd === 'next') confirmDone(); else if (cmd === 'back' && session.step > 0) goStep(session.step - 1); else if (cmd === 'timer' && step.timer) startT(); else if (cmd === 'pause' && t?.running) pauseT() }} />
        <div className="mt-3 flex items-end justify-between">
          {/* Large step number, readable from arm's length */}
          <span aria-hidden className="tnum font-serif text-[64px] font-bold leading-none text-sun">{String(idx + 1).padStart(2, '0')}<span className="ml-1 text-title-2 text-white/60">/{r.steps.length}</span></span>
          <span className="mb-1 rounded-full bg-white/10 px-2.5 py-1 text-caption font-bold">{trf("{0} · {1} 分钟", step.phase ?? tr("步骤"), step.min)}</span>
        </div>
        <h1 className={cn('mt-3 font-serif font-bold', large ? 'text-[34px] leading-[44px]' : 'text-title-1 leading-9')}>{step.t}</h1>
        <p className={cn('mt-2 text-white/90', large ? 'text-[26px] leading-[40px]' : focus ? 'text-headline leading-7' : 'text-[19px] leading-[30px]')}>{focus ? step.d.split('，')[0] + tr("。") : step.d}</p>

        {step.timer && !readOnly && (
          <div className={cn('mt-4 rounded-panel p-4', finished ? 'bg-sun text-onlight' : 'bg-white/[.07]')} aria-live="off">
            <div className="flex items-center justify-between">
              <span className={cn('flex items-center gap-1.5 text-footnote font-bold', finished ? 'text-ink' : 'text-white/60')}><Hourglass className="h-4 w-4" />{finished ? tr("时间到 · 请对照本步状态") : t?.running ? tr("计时中") : t ? tr("已暂停") : tr("本步计时")}</span>
              <span className="text-caption opacity-60">{tr("不会自动进入下一步")}</span>
            </div>
            <div className={cn('tnum mt-1 font-display font-bold tracking-tight', large ? 'text-[72px] leading-[80px]' : 'text-[56px] leading-[64px]')}>{mmss(remain)}</div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/15"><div className={cn('h-full rounded-full', finished ? 'bg-ink' : 'bg-sun')} style={{ width: `${Math.min(100, (1 - remain / (session.timer?.total ?? step.timer)) * 100)}%` }} /></div>
            <div className="mt-3 flex gap-2">
              {!t?.running ? <Button variant={finished ? 'dark' : 'sun'} className="flex-1" onClick={finished ? resetT : startT}><Play className="h-4 w-4 fill-current" />{finished ? tr("再计一次") : t ? tr("继续") : tr("开始计时")}</Button>
                : <Button variant="outline" className="flex-1 !border-white/20 !bg-white/10 !text-white" onClick={pauseT}><Pause className="h-4 w-4" />{tr("暂停")}</Button>}
              <Button variant="outline" size="icon" className={cn('h-12 w-12', finished ? 'border-ink/20 bg-transparent' : 'border-white/20 bg-white/10 text-white')} aria-label={tr("重置计时")} disabled={!t} onClick={() => (t?.running ? setResetConfirm(true) : resetT())}><RotateCcw className="h-4 w-4" /></Button>
            </div>
          </div>
        )}

        {step.measure && !readOnly && (
          <div className="mt-3 flex items-center gap-3 rounded-panel bg-white/[.07] p-4">
            <div className="flex-1"><div className="text-footnote text-white/60">{trf("{0} · 可分次添加", INGREDIENTS[step.measure.id].name)}</div>
              <div className="tnum text-title-3">{trf("已加 {0} / {1} {2}", measTotal, step.measure.total, step.measure.u)}</div></div>
            {!!meas.length && <button aria-label={tr("撤销最近一次")} onClick={() => update(session.id, { measures: { ...session.measures, [idx]: meas.slice(0, -1) } })} className="press grid h-11 w-11 place-items-center rounded-full bg-white/10"><Undo2 className="h-4 w-4" /></button>}
            <button onClick={() => update(session.id, { measures: { ...session.measures, [idx]: [...meas, Math.max(1, Math.round(step.measure!.total / 2))] } })} className="press flex h-11 items-center gap-1 rounded-full bg-white px-3.5 text-footnote font-bold text-primary"><Plus className="h-4 w-4" />{tr("记录一次")}</button>
          </div>
        )}

        {step.cue && (
          <div className="mt-3 rounded-panel border border-white/10 p-4">
            <div className="flex items-center gap-1.5 text-footnote font-bold text-sun"><Eye className="h-4 w-4" />{tr("完成参照")}</div>
            <p className="mt-1 text-callout text-white/90">{step.cue}</p>
            {/* v2 · F14: each helper says what it does; a one-time hint explains them */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              <button onClick={() => { pauseIfRunning(); setHelp('state') }} className="press flex h-12 flex-col items-center justify-center rounded-[14px] bg-white/10 text-caption font-bold leading-4 text-white"><Eye className="h-4 w-4" aria-hidden />{tr("对照状态")}</button>
              <button onClick={() => { if (step.timer && !readOnly) { firedRef.current = false; setTimer({ running: true, startedAt: Date.now(), remaining: Math.max(0, remain) + 60, total: (session.timer?.total ?? step.timer) + 60 }) } else { pauseIfRunning(); setHelp('state') } }}
                className="press flex h-12 flex-col items-center justify-center rounded-[14px] bg-white/10 text-caption font-bold leading-4 text-white"><Plus className="h-4 w-4" aria-hidden />{step.timer ? tr("还没好 +1 分钟") : tr("还没好")}</button>
              <button onClick={() => { pauseIfRunning(); setHelp('problem') }} className="press flex h-12 flex-col items-center justify-center rounded-[14px] bg-white/10 text-caption font-bold leading-4 text-white"><HelpCircle className="h-4 w-4" aria-hidden />{tr("遇到问题")}</button>
            </div>
            {!hints.includes('cook-helpers') && (
              <p className="mt-2 flex items-start gap-2 rounded-[12px] bg-white/[.06] px-3 py-2 text-caption text-white/75">
                <span className="flex-1">{tr("拿不准时：「对照状态」看完成样子，「还没好」给计时加 1 分钟，「遇到问题」看火候、味道等处理办法。")}</span>
                <button onClick={() => useApp.getState().markHint('cook-helpers')} className="press-soft -my-1 h-8 shrink-0 font-bold text-sun">{tr("知道了")}</button>
              </p>
            )}
          </div>
        )}
        {step.safety && (
          <div className="mt-3 flex gap-2.5 rounded-panel bg-bad/90 p-4"><ShieldAlert className="h-5 w-5 shrink-0" /><div><div className="text-footnote font-bold">{tr("安全提示")}</div><p className="text-callout">{step.safety}</p></div></div>
        )}
        {step.tech && <button onClick={() => push('R07', { id: step.tech, recipeId: r.id, step: idx + 1 })} className="press-soft mt-3 flex h-11 items-center gap-1.5 text-footnote font-bold text-sun"><Lightbulb className="h-4 w-4" />{trf("技巧：{0}", TECHNIQUES[step.tech].name)}</button>}
        {!step.cue && <button onClick={() => setHelp('understand')} className="press-soft mt-3 flex h-11 items-center gap-1.5 text-footnote font-bold text-white/70"><HelpCircle className="h-4 w-4" />{tr("不确定怎么做？")}</button>}
      </div>

      {/* R05 exit dialog */}
      <ConfirmDialog open={exit} onOpenChange={setExit} title={trf("暂停「{0}」？", r.name)}
        description={trf("当前第 {0}/{1} 步{2}。进度会保存，可从节气首页继续。", session.step + 1, r.steps.length, t ? trf(" · 计时剩余 {0}（已暂停）", mmss(remain)) : '')}
        cancelText={tr("继续当前步")} confirmText={tr("暂停并退出")}
        onConfirm={() => { update(session.id, { pausedAt: Date.now() }); setExit(false); pop() }}
        extraAction={{ label: tr("结束本次跟做"), onClick: () => { setExit(false); setEndConfirm(true) } }} />
      <ConfirmDialog open={endConfirm} onOpenChange={setEndConfirm} title={tr("结束本次跟做？")} description={tr("不会生成做过记录，也不计入下厨统计。首页的继续入口将移除。")} destructive confirmText={tr("结束")}
        onConfirm={() => { endSession(session.id); setEndConfirm(false); pop() }} />
      <ConfirmDialog open={resetConfirm} onOpenChange={setResetConfirm} title={tr("重置正在运行的计时？")} description={trf("剩余 {0} 将恢复为 {1}", mmss(remain), mmss(step.timer ?? 0))} confirmText={tr("重置")} destructive onConfirm={() => { resetT(); setResetConfirm(false) }} />

      <Sheet open={overview} onOpenChange={setOverview}>
        {overview && (
          <SheetContent title={tr("步骤总览")} description={trf("{0} 步已完成", session.done.length)}>
            <ol className="rounded-card bg-card px-3 shadow-card">
              {r.steps.map((s, i) => {
                const st = i < session.step ? tr("已完成") : i === session.step ? tr("当前") : tr("待进行")
                return (
                  <li key={i}><button onClick={() => { setViewStep(i === session.step ? null : i); setOverview(false) }} className="press-soft flex min-h-[56px] w-full items-center gap-3 border-b border-line text-left last:border-0">
                    <span className={cn('tnum grid h-7 w-7 place-items-center rounded-full text-caption font-bold', st === '已完成' ? 'bg-ok text-white' : st === '当前' ? 'bg-action text-on-action' : 'bg-violet-soft text-violet-ink')}>{st === '已完成' ? <Check className="h-4 w-4" /> : i + 1}</span>
                    <span className="flex-1 text-callout text-ink">{s.t}</span><span className={cn('text-caption font-bold', st === '当前' ? 'text-primary' : 'text-ink-3')}>{st === '待进行' ? tr("预览") : st}</span>
                  </button></li>
                )
              })}
            </ol>
          </SheetContent>
        )}
      </Sheet>
      <HelpSheet open={!!help} entry={help} onClose={() => setHelp(null)} stepNo={idx + 1} step={step} recipeId={r.id} onSafeStop={() => { setHelp(null); setEndConfirm(true) }} />
    </Page>
  )
}

const PROBLEMS: Record<string, { fix: string; check: string; risky?: boolean }> = {
  火候: { fix: tr("立即调成中小火，把锅离火 10 秒降温，再继续翻动。"), check: tr("锅底没有焦黑、没有持续冒烟") },
  味道: { fix: tr("先别加盐。偏酸可加 2–3 g 糖，偏淡等收汁后再尝。"), check: tr("尝一口后再决定是否追加调味") },
  缺料: { fix: tr("本步可跳过葱花等点缀；主料缺失请暂停，去购物车补齐。"), check: tr("主料齐全再继续") },
  器具: { fix: tr("没有锅铲可用木勺；不粘锅避免金属铲。"), check: tr("器具可正常翻动食材") },
  状态不明: { fix: tr("若闻到焦糊或食材异味，先关火。不能确认食材安全时请停止。"), check: tr("食材无异味、加热充分"), risky: true },
}
/** R04a 步骤帮助 */
function HelpSheet({ open, entry, onClose, stepNo, step, recipeId, onSafeStop }: { open: boolean; entry: string | null; onClose: () => void; stepNo: number; step: { t: string; d: string; cue?: string; tech?: string }; recipeId: string; onSafeStop: () => void }) {
  const [prob, setProb] = React.useState<string | null>(null)
  const push = useApp((s) => s.push)
  React.useEffect(() => { if (open) setProb(null) }, [open])
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      {open && (
        <SheetContent title={trf("第 {0} 步 · {1}", stepNo, step.t)} description={tr("关闭后回到原步骤，计时保持暂停")} footer={<Button className="w-full" onClick={onClose}>{tr("回当前步")}</Button>}>
          <div className="rounded-card bg-card px-4 shadow-card">
            <Accordion type="single" collapsible defaultValue={entry ?? undefined}>
              <AccordionItem value="understand"><AccordionTrigger>{tr("理解这一步")}</AccordionTrigger>
                <AccordionContent><ol className="list-decimal space-y-1 pl-4">{step.d.split(/[，。；]/).filter(Boolean).map((p) => <li key={p}>{p}</li>)}</ol></AccordionContent></AccordionItem>
              <AccordionItem value="state"><AccordionTrigger>{tr("看完成状态")}</AccordionTrigger>
                <AccordionContent><p className="rounded-thumb bg-ok-soft p-3 text-ok">{step.cue ?? tr("本步没有特别的完成参照，按说明时间完成即可。")}</p>
                  {step.tech && <button onClick={() => { onClose(); push('R07', { id: step.tech, recipeId, step: stepNo }) }} className="mt-2 flex items-center gap-1 text-footnote font-bold text-primary"><Lightbulb className="h-4 w-4" />{trf("看图文技巧：{0}", TECHNIQUES[step.tech].name)}</button>}</AccordionContent></AccordionItem>
              <AccordionItem value="problem"><AccordionTrigger>{tr("处理遇到的问题")}</AccordionTrigger>
                <AccordionContent>
                  <div className="flex flex-wrap gap-2" role="radiogroup">{Object.keys(PROBLEMS).map((k) => <button key={k} role="radio" aria-checked={prob === k} onClick={() => setProb(k)} className={cn('press h-9 rounded-full border px-3.5 text-footnote', prob === k ? 'border-action-pressed bg-violet-soft font-bold text-violet-ink' : 'border-line bg-card text-ink-2')}>{tr(k)}</button>)}</div>
                  {prob && (
                    <div className="mt-3 animate-fade-up space-y-2">
                      <p className="text-subhead text-ink">{PROBLEMS[prob].fix}</p>
                      <p className="rounded-thumb bg-violet-mist px-3 py-2 text-footnote text-violet-ink">{trf("继续前确认：{0}", PROBLEMS[prob].check)}</p>
                      {PROBLEMS[prob].risky && <Button variant="destructive" className="w-full" onClick={onSafeStop}><ShieldAlert className="h-4 w-4" />{tr("安全停止")}</Button>}
                    </div>
                  )}
                </AccordionContent></AccordionItem>
            </Accordion>
          </div>
        </SheetContent>
      )}
    </Sheet>
  )
}

/** v2 · T5: hands-free basics — keep the screen on, large type, and voice commands where the browser supports them. */
function CookTools({ large, keepAwake, onVoice }: { large: boolean; keepAwake: boolean; onVoice: (cmd: 'next' | 'back' | 'timer' | 'pause') => void }) {
  const set = useApp((s) => s.setCookSetting)
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  const [listening, setListening] = React.useState(false)
  const recRef = React.useRef<any>(null)
  const cb = React.useRef(onVoice); cb.current = onVoice
  React.useEffect(() => () => { try { recRef.current?.stop() } catch { /* noop */ } }, [])
  const toggleVoice = () => {
    if (listening) { try { recRef.current?.stop() } catch { /* noop */ } setListening(false); return }
    const rec = new SR(); rec.lang = 'zh-CN'; rec.continuous = true; rec.interimResults = false
    rec.onresult = (e: any) => {
      const text = String(e.results[e.results.length - 1][0].transcript).toLowerCase()
      if (/下一步|完成|next/.test(text)) cb.current('next')
      else if (/上一步|back|previous/.test(text)) cb.current('back')
      else if (/暂停|pause/.test(text)) cb.current('pause')
      else if (/计时|timer|开始/.test(text)) cb.current('timer')
    }
    rec.onend = () => setListening(false)
    rec.onerror = () => { setListening(false); useApp.getState().showToast({ msg: tr("语音识别不可用，请用按钮操作") }) }
    try { rec.start(); recRef.current = rec; setListening(true) } catch { setListening(false) }
  }
  const chip = (on: boolean) => cn('press flex h-9 items-center gap-1 rounded-full px-3 text-caption font-semibold', on ? 'bg-white text-night' : 'bg-white/10 text-white/80')
  return (
    <div className="no-scrollbar -mx-gutter mt-1 flex gap-2 overflow-x-auto px-gutter" role="group" aria-label={tr("厨房模式")}>
      <button onClick={() => set('keepAwake', !keepAwake)} aria-pressed={keepAwake} className={chip(keepAwake)}><Sun className="h-3.5 w-3.5" aria-hidden />{tr("屏幕常亮")}</button>
      <button onClick={() => set('largeType', !large)} aria-pressed={large} className={chip(large)}><Type className="h-3.5 w-3.5" aria-hidden />{tr("大字")}</button>
      {SR && <button onClick={toggleVoice} aria-pressed={listening} className={chip(listening)}>{listening ? <Mic className="h-3.5 w-3.5" aria-hidden /> : <MicOff className="h-3.5 w-3.5" aria-hidden />}{listening ? tr("在听：下一步 / 计时 / 暂停") : tr("语音（实验）")}</button>}
    </div>
  )
}
