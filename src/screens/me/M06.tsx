import { tr, trf } from '@/lib/i18n'
import * as React from 'react'
import { Plus, ChevronRight, Trash2 } from 'lucide-react'
import { Page, NavBar, Empty } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { ConfirmDialog } from '@/components/ui/dialog'
import { Art } from '@/art'
import { useApp, type Observation } from '@/store/app'
import { TERMS } from '@/data/terms'
import { ObservationSheet } from '@/screens/jieqi/J05'
import { mdCN } from '@/lib/stats'
import type { TermId } from '@/lib/solar'

/** M06 节气观察 */
export default function M06({ open: openId }: { open?: string }) {
  const obs = useApp((s) => s.observations)
  const del = useApp((s) => s.deleteObservation)
  const push = useApp((s) => s.push)
  const [filter, setFilter] = React.useState<'all' | 'xiaoxue' | 'lidong'>('all')
  const [editing, setEditing] = React.useState<Observation | null>(obs.find((o) => o.id === openId) ?? null)
  const [adding, setAdding] = React.useState(false)
  const [rm, setRm] = React.useState<Observation | null>(null)
  const list = obs.filter((o) => filter === 'all' || o.term === filter)
  return (
    <Page>
      <NavBar title={tr("节气观察")} right={<button aria-label={tr("新增观察")} onClick={() => setAdding(true)} className="press grid h-11 w-11 place-items-center"><Plus className="h-5 w-5 text-primary" strokeWidth={2.6} /></button>} />
      <div className="px-gutter">
        <Segmented value={filter} onChange={setFilter} options={[{ value: 'all', label: tr("全部") }, { value: 'xiaoxue', label: tr("小雪") }, { value: 'lidong', label: tr("立冬") }]} />
        {list.length ? (
          <div className="mt-3 space-y-2.5">
            {list.map((o) => (
              <article key={o.id} className="rounded-panel bg-card p-4 shadow-card">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-night"><Art name={TERMS[o.term as TermId].icon} size={24} /></span>
                  <button onClick={() => setEditing(o)} className="press-soft min-w-0 flex-1 text-left"><span className="block text-headline text-ink">{TERMS[o.term as TermId].name} · {o.title}</span><span className="text-caption text-ink-3">{mdCN(o.date)}</span><p className="mt-1.5 text-subhead text-ink-2">{o.text}</p></button>
                  <button aria-label={tr("删除")} onClick={() => setRm(o)} className="press-soft grid h-11 w-11 place-items-center"><Trash2 className="h-4 w-4 text-ink-3" /></button>
                </div>
                <button onClick={() => push('J05', { id: o.term })} className="press-soft mt-2 flex h-9 items-center text-footnote font-bold text-primary">{trf("看{0}节气", TERMS[o.term as TermId].name)}<ChevronRight className="h-4 w-4" /></button>
              </article>
            ))}
          </div>
        ) : <Empty art="spiral-calendar" title={tr("还没有观察")}><button onClick={() => push('J05', { id: 'xiaoxue' })} className="press h-10 rounded-full bg-violet-soft px-4 text-footnote font-bold text-primary-700">{tr("去看节气")}</button></Empty>}
      </div>
      <ObservationSheet open={adding} onOpenChange={setAdding} term="xiaoxue" />
      <ObservationSheet open={!!editing} onOpenChange={(o) => !o && setEditing(null)} term={(editing?.term ?? 'xiaoxue') as TermId} existing={editing ?? undefined} />
      <ConfirmDialog open={!!rm} onOpenChange={(o) => !o && setRm(null)} title={tr("删除这条观察？")} description={rm ? `${mdCN(rm.date)} · ${rm.title}` : ''} destructive confirmText={tr("删除")} onConfirm={() => { if (rm) del(rm.id); setRm(null) }} />
    </Page>
  )
}
