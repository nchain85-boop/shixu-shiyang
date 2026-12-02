import { tr, trf, joinT } from '@/lib/i18n'
import * as React from 'react'
import { Settings, ChevronRight, Heart, NotebookPen, SlidersHorizontal, HelpCircle, RotateCw, Target, Flame, Check } from 'lucide-react'
import { Page, LargeTitle, Row } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { Progress } from '@/components/ui/progress'
import { ChartCard, CalendarHeat, HBars, BulletBars, Radar, MacroDonut, Legend, Donut, Pictograph, LineChart, MatrixHeat, SERIES } from '@/components/charts'
import { Art, Dish } from '@/art'
import { Illo } from '@/art/illo'
import { useApp } from '@/store/app'
import { stats, rangeOf, calendarDays, macros, cuisineShare, produceCounts, topRecipes, type Period, mdCN } from '@/lib/stats'
import { RECIPE, CUISINE_LABEL } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import { SEASONAL_MATRIX } from '@/data/records'
import { TODAY } from '@/data/misc'
import { cn } from '@/lib/utils'
import { Avatar } from '@/components/brand'
import { recordStats } from '@/screens/me/M09'
import { METHOD_LABEL } from '@/screens/me/M10'
import { maskEmail, maskPhone } from '@/screens/auth/Auth'
import { appNow, ymd } from '@/lib/clock'

export let lastPeriod: Period = 30

/** M01 我的 — a personal dietary dashboard built from saved cooking records. */
export default function M01() {
  const records = useApp((s) => s.records)
  const prefs = useApp((s) => s.prefs)
  const favR = useApp((s) => s.favRecipes.length), favI = useApp((s) => s.favIngs.length)
  const obs = useApp((s) => s.observations.length)
  const push = useApp((s) => s.push)
  const user = useApp((s) => (s.account.status === 'user' ? s.account.user : undefined))
  const rs = React.useMemo(() => recordStats(records, ymd(appNow())), [records])
  const [period, setP] = React.useState<Period>(lastPeriod)
  const [allCharts, setAllCharts] = React.useState(false)
  const setPeriod = (p: Period) => { lastPeriod = p; setP(p) }
  const s = React.useMemo(() => stats(records, period), [records, period])
  const range = rangeOf(period)
  const days = React.useMemo(() => calendarDays(records, period), [records, period])
  const m = macros(s.rs)
  const cuis = cuisineShare(s.rs)
  const produce = produceCounts(s.rs).slice(0, 6)
  const top = topRecipes(s.rs).slice(0, 3)
  const weekly = React.useMemo(() => {
    const out = []
    for (let k = 11; k >= 0; k--) {
      const e = new Date(new Date(TODAY + 'T00:00:00+08:00').getTime() - k * 7 * 864e5), st = new Date(e.getTime() - 6 * 864e5)
      const iso = (d: Date) => new Date(d.getTime() + 8 * 36e5).toISOString().slice(0, 10)
      const rs = records.filter((r) => r.date >= iso(st) && r.date <= iso(e) && r.minutes)
      out.push({ label: `${+iso(e).slice(5, 7)}/${+iso(e).slice(8)}`, value: rs.length ? Math.round(rs.reduce((a, b) => a + b.minutes!, 0) / rs.length) : null })
    }
    return out
  }, [records])
  const thisWeek = records.filter((r) => r.date >= rangeOf(7).start).length
  const last = records[0]
  const goToM08 = (tab: string, extra = {}) => push('M08', { tab, period, ...extra })
  const macroTotal = m.p * 4 + m.f * 9 + m.c * 4 || 1
  const pct = (v: number) => Math.round((v / macroTotal) * 100)
  const radarVals = [Math.min(100, Math.round((m.p / Math.max(1, s.count)) / 25 * 100)), 72, 64, 38, 58, 81]

  return (
    <Page>
      <LargeTitle title={tr("我的")} right={<button aria-label={tr("显示与帮助")} onClick={() => push('M07')} className="press grid h-11 w-11 place-items-center rounded-full"><Settings className="h-[22px] w-[22px]" /></button>} />
      {/* Profile: large avatar left, name and masked account details right */}
      <section className="px-gutter pt-1">
        <div className="flex items-center gap-4">
          <button onClick={() => (user ? push('M10') : useApp.getState().openAuth())} aria-label={user ? tr("编辑个人资料") : tr("登录或注册")} className="press shrink-0 rounded-full">
            <Avatar size={72} />
          </button>
          <div className="min-w-0 flex-1">
            {user ? (<>
              <p className="truncate font-display text-[22px] font-bold leading-7 text-ink">{user.nickname}</p>
              <p className="tnum truncate text-footnote text-ink-3">{user.email ? maskEmail(user.email) : maskPhone(user.dial, user.phone)}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-caption text-ink-3"><span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden />{trf("已登录 · {0}", tr(METHOD_LABEL[user.method]))}</p>
            </>) : (<>
              <p className="font-display text-[22px] font-bold leading-7 text-ink">{tr("游客")}</p>
              <p className="text-footnote text-ink-3">{tr("登录后可保存记录、发布分享、同步收藏")}</p>
            </>)}
          </div>
          {user
            ? <button onClick={() => push('M10')} className="press flex h-11 shrink-0 items-center gap-0.5 text-footnote font-semibold text-primary">{tr("编辑资料")}<ChevronRight className="h-4 w-4" aria-hidden /></button>
            : <button onClick={() => useApp.getState().openAuth()} className="press h-10 shrink-0 rounded-full bg-ink px-4 text-footnote font-bold text-bg">{tr("登录 / 注册")}</button>}
        </div>
        <p className="mt-3 text-footnote text-ink-3">{trf("{0} · 常用 {1} 人 · {2}", tr(prefs.city), prefs.serves, joinT(prefs.tastes))}</p>
      </section>

      {user && (<>
      {/* Meal records & sharing entry */}
      <section className="px-gutter pt-4">
        <button onClick={() => push('M09')} className="press-card block w-full rounded-panel bg-card p-4 text-left">
          <span className="flex items-center justify-between">
            <span className="text-headline text-ink">{tr("查看我的餐食记录与分享")}</span>
            <ChevronRight className="h-5 w-5 text-ink-3" aria-hidden />
          </span>
          <span className="mt-3 grid grid-cols-4 gap-2">
            {[[rs.meals, tr("已完成餐食")], [rs.recipes, tr("尝试过的食谱")], [rs.shares, tr("已发布分享")], [rs.streak, tr("连续记录天数")]].map(([v, l]) => (
              <span key={l as string} className="min-w-0"><span className="tnum block text-[22px] font-bold leading-7 text-ink">{v}</span><span className="block text-micro leading-[14px] text-ink-3">{l}</span></span>
            ))}
          </span>
        </button>
      </section>

      {/* Period */}
      <section className="px-gutter pt-6">
        <div className="flex items-end justify-between"><div><h2 className="font-serif text-title-2 text-ink">{tr("下厨回顾")}</h2><p className="tnum text-footnote text-ink-3">{trf("{0} · 来源：已保存的下厨记录", range.label)}</p></div>
          <button onClick={() => goToM08('activity')} className="press-soft flex h-11 items-center text-subhead font-bold text-primary">{tr("查看明细")}<ChevronRight className="h-4 w-4" /></button></div>
        <Segmented className="mt-2" value={String(period) as any} onChange={(v) => setPeriod(+v as Period)} options={[{ value: '7', label: tr("7 天") }, { value: '30', label: tr("30 天") }, { value: '90', label: tr("90 天") }]} />
      </section>

      {s.count === 0 ? (
        <div className="mx-gutter mt-3 rounded-panel bg-card p-6 text-center"><Art name="cooking" size={48} className="mx-auto" /><p className="mt-2 text-callout text-ink-2">{tr("这段时间还没有做过记录")}</p>
          <button onClick={() => push('M04')} className="press mt-3 h-10 rounded-full bg-violet-soft px-4 text-footnote font-bold text-violet-ink">{tr("查看全部记录")}</button></div>
      ) : (
        <div className="space-y-3 px-gutter pt-3">
          {/* One-sentence summary and three key numbers (the night stats panel moved into this) */}
          <div className="rounded-panel bg-card p-4">
            <p className="font-serif text-title-3 text-ink">{trf("{0} 天里下厨 {1} 次{2}", period, s.count, s.cats[0] ? trf("，{0}最多", tr(s.cats[0].label)) : '')}</p>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3">
              {[[s.count, tr("次"), tr("已保存")], [s.avg ?? '—', tr("分钟"), tr("平均每次")], [`${thisWeek}/3`, tr("次"), tr("本周目标")]].map(([v, u, l]) => (
                <button key={l as string} onClick={() => goToM08(l === tr("平均每次") ? 'duration' : 'activity')} className="press-soft text-left">
                  <span className="flex items-baseline gap-0.5"><span className="tnum font-serif text-[26px] font-bold leading-8 text-ink">{v}</span><span className="text-caption text-ink-3">{u}</span></span>
                  <span className="block text-caption text-ink-3">{l}</span>
                </button>
              ))}
            </div>
          </div>

          <ChartCard title={tr("下厨日历")} sub={tr("每格一天 · 颜色越深次数越多")}
            table={{ head: ['日期', '次数'], rows: days.filter((d) => d.inRange && d.count).map((d) => [mdCN(d.date), d.count]) }} foot={tr("点日期查看当天的记录")}>
            {period === 90 ? <HBars data={Array.from({ length: 13 }, (_, k) => { const w = days.filter((d) => d.inRange).slice(k * 7, k * 7 + 7); return { label: w[0] ? trf("{0}/{1} 周", +w[0].date.slice(5, 7), +w[0].date.slice(8)) : '', value: w.reduce((a, b) => a + b.count, 0) } }).filter((x) => x.label)} highlight={-1} labelW={76} />
              : <CalendarHeat days={days} today={TODAY} onSelect={(d) => goToM08('activity', { date: d })} />}
          </ChartCard>

          <section className="rounded-panel bg-card p-4">
            <h3 className="flex items-center gap-1.5 text-headline font-bold text-ink"><Target className="h-5 w-5 text-ink" />{tr("饮食目标")}</h3>
            <div className="mt-3 space-y-3.5">
              {[{ g: tr("每周下厨 3 次"), v: thisWeek, t: 3, u: tr("次"), note: trf("本周已 {0} 次", thisWeek) }, { g: tr("多吃蔬菜"), v: s.groups[0].value, t: s.classified, u: tr("次"), note: trf("{0}/{1} 次有蔬菜", s.groups[0].value, s.classified) }, { g: tr("控制油盐"), v: s.rs.filter((r) => r.taste !== '偏咸').length, t: s.count, u: '', note: trf("{0} 次口味偏咸", s.rs.filter((r) => r.taste === '偏咸').length) }].map((x) => (
                <div key={x.g}>
                  <div className="flex items-baseline justify-between"><span className="text-callout font-bold text-ink">{x.g}</span><span className="text-footnote text-ink-3">{x.note}</span></div>
                  <Progress aria-label={`${x.g} · ${x.note}`} className="mt-1.5 h-2" value={(x.v / Math.max(1, x.t)) * 100} barClassName={x.v >= x.t ? 'bg-ok' : 'bg-primary'} />
                </div>
              ))}
            </div>
          </section>

          {/* The detailed analyses stay one tap away */}
          <button onClick={() => setAllCharts((v) => !v)} aria-expanded={allCharts} className="press-soft flex h-12 w-full items-center justify-center gap-1 rounded-panel bg-card text-subhead font-semibold text-primary">
            {allCharts ? tr("收起分析") : trf("查看全部分析（{0} 项）", 8)}<ChevronRight className={cn('h-4 w-4 transition-transform', allCharts ? '-rotate-90' : 'rotate-90')} aria-hidden />
          </button>
          {allCharts && (<>
          <ChartCard title={s.cats[0] ? trf("{0}做得最多，{1}/{2} 次", tr(s.cats[0].label), s.cats[0].value, s.count) : tr("常做什么")} sub={tr("按菜品主类别 · 每条记录计一次")}
            table={{ head: ['类别', '次数'], rows: s.cats.map((c) => [c.label, c.value]) }}
            action={<button onClick={() => goToM08('often')} aria-label={tr("常做详情")} className="press-soft grid h-9 w-9 place-items-center"><ChevronRight className="h-5 w-5 text-ink-3" /></button>}>
            <HBars data={s.cats.slice(0, 4)} onSelect={(i) => goToM08('often', { cat: s.cats[i].label })} />
            <button onClick={() => push('M02')} className="press-soft mt-2 flex h-11 w-full items-center justify-between border-t border-line text-footnote text-ink-2"><span>{tr("已设置的口味 ·")} <b className="text-ink">{joinT(prefs.tastes)}</b></span><ChevronRight className="h-4 w-4 text-ink-3" /></button>
          </ChartCard>

          <ChartCard title={tr("蔬菜和蛋白质达标，水果和奶类偏少")} sub={trf("食材组出现次数 · {0}/{1} 次有分类 · 目标 6 次", s.classified, s.count)}
            table={{ head: ['食材组', '次数', `分母`], rows: s.groups.map((g) => [g.label, g.value, s.classified]) }} foot={tr("一条记录可含多个食材组，不能相加为 100%")}
            action={<button onClick={() => goToM08('pairing')} aria-label={tr("搭配详情")} className="press-soft grid h-9 w-9 place-items-center"><ChevronRight className="h-5 w-5 text-ink-3" /></button>}>
            <BulletBars data={s.groups.map((g) => ({ label: g.label.replace('类', ''), value: g.value }))} bands={[3, 8]} target={6} max={Math.max(10, s.classified)} />
          </ChartCard>

          <ChartCard title={tr("营养轮廓：蛋白质充足，维生素 C 偏低")} sub={tr("按配方估算的六项达成率 · 100% = 中国居民膳食指南推荐量")}
            table={{ head: ['维度', '达成率'], rows: ['蛋白质', '膳食纤维', '维生素 C', '钙', '控油', '控盐'].map((a, i) => [a, `${radarVals[i]}%`]) }} foot={tr("依据配方营养估算，非医学建议")}>
            <Radar axes={['蛋白质', '膳食纤维', '维生素 C', '钙', '控油', '控盐']} values={radarVals} />
          </ChartCard>

          <ChartCard title={trf("蛋白质供能 {0}%，碳水略低", pct(m.p * 4))} sub={trf("三大营养素供能比 · 合计约 {0} kcal/次", Math.round(m.kcal / Math.max(1, s.count)))}
            table={{ head: ['营养素', '克', '供能比'], rows: [['蛋白质', Math.round(m.p), `${pct(m.p * 4)}%`], ['脂肪', Math.round(m.f), `${pct(m.f * 9)}%`], ['碳水', Math.round(m.c), `${pct(m.c * 4)}%`]] }} foot={tr("推荐：蛋白质 10–20% · 脂肪 20–30% · 碳水 50–65%")}>
            <div className="flex items-center gap-4">
              <MacroDonut p={m.p} f={m.f} c={m.c} kcal={Math.round(m.kcal / Math.max(1, s.count))} size={128} />
              <div className="flex-1 space-y-2">
                {[[tr('蛋白质'), m.p * 4, SERIES[0], '10–20%'], [tr('脂肪'), m.f * 9, SERIES[1], '20–30%'], [tr('碳水'), m.c * 4, SERIES[2], '50–65%']].map(([l, v, c, rec]) => (
                  <div key={l as string}><div className="flex items-center gap-1.5 text-footnote"><span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: c as string }} /><span className="flex-1 text-ink-2">{l}</span><b className="tnum text-ink">{pct(v as number)}%</b></div>
                    <div className="text-micro text-ink-3">{trf("推荐 {0}", rec)}</div></div>
                ))}
              </div>
            </div>
          </ChartCard>

          {!!produce.length && (
            <ChartCard title={trf("{0}上桌最多，共 {1} 次", INGREDIENTS[produce[0][0]].name, produce[0][1])} sub={tr("果蔬出现次数 · 按记录所含配方统计")}
              table={{ head: ['果蔬', '次数'], rows: produce.map(([id, n]) => [INGREDIENTS[id].name, n]) }} foot={tr("每个图标代表 1 次")}>
              <Pictograph rows={produce.map(([id, n]) => ({ label: INGREDIENTS[id].name, value: n, art: INGREDIENTS[id].art }))} unit={1} unitLabel={tr("1 次")} highlight={0} />
            </ChartCard>
          )}

          <ChartCard title={trf("平均耗时稳定在 {0} 分钟左右", s.avg ?? '—')} sub={tr("近 12 周每周平均烹饪时长（分钟）")}
            table={{ head: ['周（截至）', '平均分钟'], rows: weekly.map((w) => [w.label, w.value ?? tr("无记录")]) }} foot={tr("断开处表示该周没有有效耗时")}
            action={<button onClick={() => goToM08('duration')} aria-label={tr("时长详情")} className="press-soft grid h-9 w-9 place-items-center"><ChevronRight className="h-5 w-5 text-ink-3" /></button>}>
            <LineChart points={weekly} target={s.avg ?? undefined} />
          </ChartCard>

          {!!cuis.length && (
            <ChartCard title={trf("最爱{0}，占 {1}%", CUISINE_LABEL[cuis[0][0]], Math.round((cuis[0][1] / s.count) * 100))} sub={tr("按菜系的下厨次数分布")}
              table={{ head: ['菜系', '次数'], rows: cuis.map(([c, n]) => [CUISINE_LABEL[c], n]) }}>
              <div className="flex items-center gap-4">
                <Donut size={120} thickness={18} label={tr("菜系分布")} data={cuis.slice(0, 4).map(([c, n], i) => ({ label: CUISINE_LABEL[c], value: n, color: SERIES[i] }))} center={<div><div className="tnum text-title-3 text-ink">{cuis.length}</div><div className="text-micro text-ink-3">{tr("种菜系")}</div></div>} />
                <Legend items={cuis.slice(0, 4).map(([c, n], i) => ({ label: CUISINE_LABEL[c], color: SERIES[i], value: trf('{0} 次', n) }))} />
              </div>
            </ChartCard>
          )}

          <ChartCard title={tr("入冬后汤炖明显变多")} sub={tr("2026 年 1–11 月 · 每月各类别下厨次数")} table={{ head: ['类别', ...'1 2 3 4 5 6 7 8 9 10 11'.split(' ').map((x) => x + tr("月"))], rows: SEASONAL_MATRIX.map((r) => [r.cat, ...r.counts]) }} foot={tr("夏季凉拌最多，冬季汤炖最多")}>
            <MatrixHeat rows={SEASONAL_MATRIX.map((r) => ({ label: r.cat, counts: r.counts }))} cols={'1 2 3 4 5 6 7 8 9 10 11'.split(' ')} highlightCol={10} />
          </ChartCard>

          <section className="rounded-panel bg-card p-4">
            <h3 className="flex items-center gap-1.5 text-headline font-bold text-ink"><Flame className="h-5 w-5 text-ink" />{tr("最爱做的菜")}</h3>
            <ol className="mt-2">{top.map(([id, n], i) => (
              <li key={id}><button onClick={() => push('R02', { id })} className="press-soft flex min-h-[56px] w-full items-center gap-3 border-b border-line text-left last:border-0">
                <span className={cn('grid h-7 w-7 place-items-center rounded-full text-caption font-bold', i === 0 ? 'bg-sun text-onlight' : 'bg-violet-soft text-violet-ink')}>{i + 1}</span>
                <Dish art={RECIPE[id].art} bg="soft" className="h-11 w-11" rounded="rounded-thumb" steam={false} /><span className="flex-1 text-callout font-bold text-ink">{RECIPE[id].name}</span><span className="tnum text-footnote font-bold text-ink-2">{trf("{0} 次", n)}</span></button></li>))}
            </ol>
          </section>
          </>)}
        </div>
      )}
      </>)}

      {/* Guest: a preview of what signing in unlocks, instead of sample statistics */}
      {!user && (
        <section className="px-gutter pt-4">
          <div className="overflow-hidden rounded-panel bg-card p-5">
            <div className="flex items-start gap-4">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#FFF7E3]"><Illo name="pot" size={40} /></span>
              <div className="min-w-0 flex-1">
                <h2 className="font-serif text-title-3 text-ink">{tr("登录后开始记录每一顿节气饭")}</h2>
                <p className="mt-1 text-footnote text-ink-3">{tr("你的下厨记录、口味变化和营养回顾会显示在这里。")}</p>
              </div>
            </div>
            <ul className="mt-4 space-y-2 border-t border-line pt-4 text-footnote text-ink-2">
              {[tr("保存餐食照片与心得，私密或公开分享"), tr("下厨日历、常做菜和营养轮廓"), tr("收藏与偏好在设备间同步")].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-primary" aria-hidden />{t}</li>
              ))}
            </ul>
            <button onClick={() => useApp.getState().openAuth(tr("开始记录"))} className="press mt-4 h-11 w-full rounded-full bg-primary text-subhead font-bold text-on-primary shadow-cta">{tr("登录 / 注册")}</button>
          </div>
        </section>
      )}

      {user && (<>
      {/* Recent */}
      <section className="px-gutter pt-6">
        <div className="flex items-end justify-between pb-2"><h2 className="font-serif text-title-2 text-ink">{tr("最近做过")}</h2><button onClick={() => push('M04')} className="press-soft flex h-11 items-center text-subhead font-bold text-primary">{tr("全部记录")}<ChevronRight className="h-4 w-4" /></button></div>
        <div className="rounded-card bg-card px-3">
          {records.slice(0, 2).map((r) => (
            <div key={r.id} className="flex min-h-[72px] items-center gap-3 border-b border-line last:border-0">
              <button onClick={() => push('M05', { id: r.id })} className="press-soft flex flex-1 items-center gap-3 text-left">
                <Dish art={RECIPE[r.recipeId].art} bg="night" className="h-14 w-14 shrink-0" rounded="rounded-thumb" steam={false} />
                <span><span className="block text-callout font-bold text-ink">{r.name}</span><span className="text-caption text-ink-3">{trf("{0} · {1} · {2} 人", mdCN(r.date), r.minutes ? trf("{0} 分钟", r.minutes) : tr("未记录耗时"), r.serves)}</span></span>
              </button>
              <button onClick={() => push('R03', { id: r.recipeId, serves: r.serves })} className="press flex h-9 items-center gap-1 rounded-full bg-violet-soft px-3 text-footnote font-bold text-violet-ink"><RotateCw className="h-3.5 w-3.5" />{tr("再做")}</button>
            </div>
          ))}
        </div>
      </section>
      </>)}

      <section className="px-gutter pt-6">
        <div className="rounded-card bg-card px-3">
          <Row onClick={() => push('M03')} icon={<Heart className="h-5 w-5 text-ink" />} title={tr("我的收藏")} sub={trf("{0} 道菜 / {1} 种食材", favR, favI)} right={<ChevronRight className="h-4 w-4 text-ink-3" />} className="border-b border-line" />
          <Row onClick={() => push('M06')} icon={<NotebookPen className="h-5 w-5 text-ink" />} title={tr("节气观察")} sub={trf("{0} 条", obs)} right={<ChevronRight className="h-4 w-4 text-ink-3" />} />
        </div>
        <div className="mt-3 rounded-card bg-card px-3">
          <Row onClick={() => push('M02')} icon={<SlidersHorizontal className="h-5 w-5 text-ink" />} title={tr("饮食偏好")} sub={trf("{0} · {1}", prefs.allergyMode === 'none' ? tr("无已知过敏") : prefs.allergyMode === 'unset' ? tr("过敏未设置") : trf("过敏：{0}", joinT(prefs.allergies)), joinT(prefs.tools))} right={<ChevronRight className="h-4 w-4 text-ink-3" />} className="border-b border-line" />
          <Row onClick={() => push('M07')} icon={<HelpCircle className="h-5 w-5 text-ink" />} title={tr("显示、语言与帮助")} sub={tr("语言 · 减少动态 · 常见问题")} right={<ChevronRight className="h-4 w-4 text-ink-3" />} />
        </div>
        {user && last && <p className="pt-4 text-center text-caption text-ink-3">{trf("上一条记录 {0} · 统计口径见「显示与帮助」", mdCN(last.date))}</p>}
      </section>
    </Page>
  )
}
