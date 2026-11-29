import type { CookRecord, Group5 } from '@/data/records'
import { RECIPE, type Cuisine } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import { TODAY } from '@/data/misc'
import { mdLong } from '@/lib/i18n'

export type Period = 7 | 30 | 90
const DAY = 864e5
const toD = (s: string) => new Date(s + 'T00:00:00+08:00')
export const iso = (d: Date) => new Date(d.getTime() + 8 * 36e5).toISOString().slice(0, 10)
export const md = (s: string) => `${+s.slice(5, 7)}/${+s.slice(8)}`
export const mdCN = (s: string) => mdLong(+s.slice(5, 7), +s.slice(8))

export function rangeOf(p: Period, end = TODAY) {
  const e = toD(end), s = new Date(e.getTime() - (p - 1) * DAY)
  return { start: iso(s), end, label: `${md(iso(s))}–${md(end)}` }
}
export const inRange = (r: CookRecord, p: Period) => { const { start, end } = rangeOf(p); return r.date >= start && r.date <= end }

export function stats(records: CookRecord[], p: Period) {
  const rs = records.filter((r) => inRange(r, p))
  const timed = rs.filter((r) => r.minutes && r.minutes > 0)
  const avg = timed.length ? Math.round(timed.reduce((s, r) => s + r.minutes!, 0) / timed.length) : null
  const catOrder = ['家常炒菜', '汤炖', '主食', '凉拌', '蒸菜', '甜品']
  const cats = catOrder.map((c) => ({ label: c, value: rs.filter((r) => r.cat === c).length })).filter((c) => c.value).sort((a, b) => b.value - a.value || catOrder.indexOf(a.label) - catOrder.indexOf(b.label))
  const classified = rs.filter((r) => r.groups)
  const groups: { label: Group5; value: number }[] = (['蔬菜', '蛋白质类', '主食', '水果', '奶类'] as Group5[]).map((g) => ({ label: g, value: classified.filter((r) => r.groups!.includes(g)).length }))
  const tagOrder = ['鸡蛋', '鸡肉', '番茄', '香菇', '白萝卜', '豆腐', '排骨', '鱼']
  const tags = tagOrder.map((t) => ({ label: t, value: rs.filter((r) => r.tags.includes(t)).length })).filter((t) => t.value)
  return { rs, count: rs.length, timed: timed.length, avg, cats, groups, classified: classified.length, tags }
}

/** Calendar cells from the Monday on/before the range start to the Sunday after the end. */
export function calendarDays(records: CookRecord[], p: Period) {
  const { start, end } = rangeOf(p)
  const s = toD(start), dow = (s.getUTCDay() + 6 + 1) % 7 // Mon=0 in UTC+8
  const first = new Date(s.getTime() - ((new Date(s.getTime() + 8 * 36e5).getUTCDay() + 6) % 7) * DAY)
  const e = toD(end), last = new Date(e.getTime() + (6 - ((new Date(e.getTime() + 8 * 36e5).getUTCDay() + 6) % 7)) * DAY)
  void dow
  const out: { date: string; count: number; inRange: boolean }[] = []
  for (let d = first; d <= last; d = new Date(d.getTime() + DAY)) {
    const k = iso(d)
    out.push({ date: k, count: records.filter((r) => r.date === k).length, inRange: k >= start && k <= end })
  }
  return out
}

/** Duration buckets: 7 days → per day; 30/90 → per 7-day bucket counted back from the end. */
export function durationBuckets(records: CookRecord[], p: Period) {
  const { end } = rangeOf(p)
  const n = p === 7 ? 7 : Math.ceil(p / 7), size = p === 7 ? 1 : 7
  const e = toD(end)
  return Array.from({ length: n }, (_, k) => {
    const bEnd = new Date(e.getTime() - (n - 1 - k) * size * DAY), bStart = new Date(bEnd.getTime() - (size - 1) * DAY)
    const rs = records.filter((r) => r.date >= iso(bStart) && r.date <= iso(bEnd) && r.minutes && inRange(r, p))
    return { label: size === 1 ? md(iso(bEnd)) : md(iso(bStart)), value: rs.length ? Math.round(rs.reduce((s, r) => s + r.minutes!, 0) / rs.length) : null, n: rs.length, start: iso(bStart), end: iso(bEnd) }
  })
}

export function macros(rs: CookRecord[]) {
  const t = { p: 0, f: 0, c: 0, kcal: 0 }
  for (const r of rs) { const n = RECIPE[r.recipeId]?.nutr; if (n) { t.p += n.p; t.f += n.f; t.c += n.c; t.kcal += n.kcal } }
  return t
}
export function cuisineShare(rs: CookRecord[]) {
  const m = new Map<Cuisine, number>()
  rs.forEach((r) => { const c = RECIPE[r.recipeId]?.cuisine; if (c) m.set(c, (m.get(c) ?? 0) + 1) })
  return [...m.entries()].sort((a, b) => b[1] - a[1])
}
export function produceCounts(rs: CookRecord[]) {
  const m = new Map<string, number>()
  rs.forEach((r) => RECIPE[r.recipeId]?.ings.forEach((x) => { const g = INGREDIENTS[x.id].group; if (g === 'veg' || g === 'fruit') m.set(x.id, (m.get(x.id) ?? 0) + 1) }))
  return [...m.entries()].sort((a, b) => b[1] - a[1])
}
export function topRecipes(rs: CookRecord[]) {
  const m = new Map<string, number>()
  rs.forEach((r) => m.set(r.recipeId, (m.get(r.recipeId) ?? 0) + 1))
  return [...m.entries()].sort((a, b) => b[1] - a[1])
}
