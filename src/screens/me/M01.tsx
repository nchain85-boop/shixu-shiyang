import { tr, trf, joinT } from '@/lib/i18n'
import * as React from 'react'
import { Settings, ChevronRight, Heart, NotebookPen, SlidersHorizontal, HelpCircle, Target, Flame, Check, Footprints, Trophy, Flag, ShoppingBasket, History, ChartPie, MapPin } from 'lucide-react'
import { ServiceIcon } from '@/art/service-icons'
import { useShopCounts } from '@/screens/cart/shop'
import { Page, LargeTitle, Row, PillLink } from '@/components/shell'
import { Segmented } from '@/components/ui/segmented'
import { Progress } from '@/components/ui/progress'
import { ChartCard, CalendarHeat, HBars, BulletBars, Radar, MacroDonut, Legend, Donut, Pictograph, LineChart, MatrixHeat, SERIES } from '@/components/charts'
import { Art, Dish } from '@/art'
import { Illo } from '@/art/illo'
import { ACTIVITIES } from '@/data/orders'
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
import { DemoNotice, SampleAccountButton } from '@/components/v2'
import { Users, CalendarRange } from 'lucide-react'

import { lastPeriod, setLastPeriod } from '@/lib/review-period'
export { lastPeriod }

/** M01 我的 — a personal dietary dashboard built from saved cooking records. */
export default function M01() {
  const records = useApp((s) => s.records)
  const prefs = useApp((s) => s.prefs)
  const favR = useApp((s) => s.favRecipes.length), favI = useApp((s) => s.favIngs.length)
  const obs = useApp((s) => s.observations.length)
  const push = useApp((s) => s.push)
  const acts = useApp((s) => s.activities)
  const counts = useShopCounts()
  const cartN = useApp((s) => s.cart.filter((l) => !l.done).length)
  const addrN = useApp((s) => s.addresses.length)
  const actSub = trf("进行中 {0} · 已完成 {1}", ACTIVITIES.filter((a) => acts[a.id]?.joined && acts[a.id].checkins.length < a.target).length, ACTIVITIES.filter((a) => (acts[a.id]?.checkins.length ?? 0) >= a.target).length)
  const user = useApp((s) => (s.account.status === 'user' ? s.account.user : undefined))
  const rs = React.useMemo(() => recordStats(records, ymd(appNow())), [records])
  const [period, setP] = React.useState<Period>(lastPeriod)
  const [allCharts, setAllCharts] = React.useState(false)
  const setPeriod = (p: Period) => { setLastPeriod(p); setP(p) }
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
  const openOrders = counts.ship + counts.receive
  const orderSub = openOrders ? trf("{0} 个订单进行中 · 地址、客服、售后", openOrders) : tr("订单、地址、客服、售后、活动")
  const last = records[0]
  const goToM08 = (tab: string, extra = {}) => push('M08', { tab, period, ...extra })
  const macroTotal = m.p * 4 + m.f * 9 + m.c * 4 || 1
  const pct = (v: number) => Math.round((v / macroTotal) * 100)
  const radarVals = [Math.min(100, Math.round((m.p / Math.max(1, s.count)) / 25 * 100)), 72, 64, 38, 58, 81]

  return (
    <Page>
      <LargeTitle title={tr("我的")} right={<button aria-label={tr("显示与帮助")} onClick={() => push('M07')} className="press grid h-11 w-11 place-items-center rounded-full"><Settings className="h-[22px] w-[22px]" /></button>} />
      <div className="px-gutter pb-3 empty:hidden"><DemoNotice /></div>
      {/* Profile: large avatar left, name and masked account details right */}
      <section className="px-gutter pt-1">
        <div className="flex items-center gap-4">
          <button onClick={() => (user ? push('M10') : useApp.getState().openAuth())} aria-label={user ? tr("编辑个人资料") : tr("登录或注册")} className="press shrink-0 rounded-full">
            <Avatar size={72} />
          </button>
          <div className="min-w-0 flex-1">
            {user ? (<>
              <p className="truncate font-display text-title-2 font-bold leading-7 text-ink">{user.nickname}</p>
              <p className="tnum truncate text-footnote text-ink-3">{user.email ? maskEmail(user.email) : maskPhone(user.dial, user.phone)}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-caption text-ink-3"><span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden />{trf("已登录 · {0}", tr(METHOD_LABEL[user.method]))}</p>
            </>) : (<>
              <p className="font-display text-title-2 font-bold leading-7 text-ink">{tr("游客")}</p>
              <p className="text-footnote text-ink-3">{tr("登录后可保存记录、发布分享、同步收藏")}</p>
            </>)}
          </div>
          {user
            ? <PillLink onClick={() => push('M10')}>{tr("编辑资料")}</PillLink>
            : <button onClick={() => useApp.getState().openAuth()} className="press h-10 shrink-0 rounded-full bg-ink px-4 text-footnote font-bold text-bg">{tr("登录 / 注册")}</button>}
        </div>
        <p className="mt-3 text-footnote text-ink-3">{[tr(prefs.city), trf("常用 {0} 人", prefs.serves), joinT(prefs.tastes)].filter(Boolean).join(" · ")}</p>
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
              <span key={l as string} className="min-w-0"><span className="tnum block text-title-2 font-bold leading-7 text-ink">{v}</span><span className="block text-micro leading-[14px] text-ink-3">{l}</span></span>
            ))}
          </span>
        </button>
      </section>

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
            <button onClick={() => useApp.getState().openAuth(tr("开始记录"))} className="press mt-4 h-11 w-full rounded-full bg-action text-subhead font-bold text-on-action shadow-cta">{tr("登录 / 注册")}</button>
            <SampleAccountButton className="mt-2 w-full" label={tr("先看看示例账户的样子")} />
          </div>
        </section>
      )}

      {/* v2 · F11: cooking first — history, favourites, household; commerce grouped into one row below */}
      <section className="px-gutter pt-5" aria-labelledby="my-cooking">
        <h2 id="my-cooking" className="pb-2 font-serif text-title-3 text-ink">{tr("我的下厨")}</h2>
        <div className="rounded-card bg-card px-3">
          <Row onClick={() => push('M04')} icon={<History className="h-5 w-5 text-ink" />} title={tr("下厨历史")} sub={trf("{0} 次 · 本周 {1} 次", records.length, thisWeek)} right={<ChevronRight className="h-4 w-4 text-ink-3" />} className="border-b border-line" />
          <Row onClick={() => push('M03')} icon={<Heart className="h-5 w-5 text-ink" />} title={tr("我的收藏")} sub={trf("{0} 道菜 / {1} 种食材", favR, favI)} right={<ChevronRight className="h-4 w-4 text-ink-3" />} className="border-b border-line" />
          <Row onClick={() => push('M18')} icon={<Users className="h-5 w-5 text-ink" />} title={tr("家庭档案")} sub={trf("{0} 人 · {1}", prefs.serves, prefs.allergyMode === 'none' ? tr("无已知过敏") : prefs.allergyMode === 'unset' ? tr("过敏未设置") : trf("过敏：{0}", joinT(prefs.allergies)))} right={<ChevronRight className="h-4 w-4 text-ink-3" />} className="border-b border-line" />
          <Row onClick={() => push('K04')} icon={<CalendarRange className="h-5 w-5 text-ink" />} title={tr("这周吃什么")} sub={tr("未来 7 天的晚饭计划")} right={<ChevronRight className="h-4 w-4 text-ink-3" />} className="border-b border-line" />
          <Row onClick={() => push('M14')} icon={<ChartPie className="h-5 w-5 text-ink" />} title={tr("下厨报告")} sub={tr("日历、常做菜和营养轮廓")} right={<ChevronRight className="h-4 w-4 text-ink-3" />} className="border-b border-line" />
          <Row onClick={() => push('M06')} icon={<NotebookPen className="h-5 w-5 text-ink" />} title={tr("节气观察")} sub={trf("{0} 条", obs)} right={<ChevronRight className="h-4 w-4 text-ink-3" />} className="border-b border-line" />
          <Row onClick={() => push('M15')} icon={<Footprints className="h-5 w-5 text-ink" />} title={tr("做饭足迹")} sub={trf("{0} 次下厨的时间线", records.length)} right={<ChevronRight className="h-4 w-4 text-ink-3" />} />
        </div>
        <div className="mt-3 rounded-card bg-card px-3">
          <Row onClick={() => push('M19')} icon={<ShoppingBasket className="h-5 w-5 text-ink" />} title={tr("订单与服务")} sub={orderSub} right={<ChevronRight className="h-4 w-4 text-ink-3" />} />
        </div>
        <div className="mt-3 rounded-card bg-card px-3">
          <Row onClick={() => push('M02')} icon={<SlidersHorizontal className="h-5 w-5 text-ink" />} title={tr("饮食偏好")} sub={trf("{0} · {1}", prefs.tastes.length ? joinT(prefs.tastes) : tr("口味未设置"), joinT(prefs.tools))} right={<ChevronRight className="h-4 w-4 text-ink-3" />} className="border-b border-line" />
          <Row onClick={() => push('M07')} icon={<HelpCircle className="h-5 w-5 text-ink" />} title={tr("显示、语言与帮助")} sub={tr("语言 · 减少动态 · 常见问题")} right={<ChevronRight className="h-4 w-4 text-ink-3" />} />
        </div>
        {user && last && <p className="pt-4 text-center text-caption text-ink-3">{trf("上一条记录 {0} · 统计口径见「显示与帮助」", mdCN(last.date))}</p>}
      </section>
    </Page>
  )
}
