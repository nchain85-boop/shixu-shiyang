import { isEn } from './i18n'
/**
 * Solar-term (节气) times from the Sun's apparent ecliptic longitude.
 * Algorithm: Jean Meeus, "Astronomical Algorithms" ch. 25 (low-precision solar coordinates),
 * accurate to ~0.01°, i.e. roughly ±15 minutes for a term's start time. Times are shown in
 * Asia/Shanghai (UTC+8), the convention used for the Chinese calendar.
 */
export const TERM_ORDER = [
  'xiaohan', 'dahan', 'lichun', 'yushui', 'jingzhe', 'chunfen', 'qingming', 'guyu',
  'lixia', 'xiaoman', 'mangzhong', 'xiazhi', 'xiaoshu', 'dashu', 'liqiu', 'chushu',
  'bailu', 'qiufen', 'hanlu', 'shuangjiang', 'lidong', 'xiaoxue', 'daxue', 'dongzhi',
] as const
export type TermId = (typeof TERM_ORDER)[number]

const rad = Math.PI / 180
const norm = (x: number) => ((x % 360) + 360) % 360

function sunLongitude(jd: number) {
  const T = (jd - 2451545.0) / 36525
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M * rad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M * rad) +
    0.000289 * Math.sin(3 * M * rad)
  const omega = 125.04 - 1934.136 * T
  return norm(L0 + C - 0.00569 - 0.00478 * Math.sin(omega * rad))
}
const toJD = (ms: number) => ms / 86400000 + 2440587.5
const fromJD = (jd: number) => (jd - 2440587.5) * 86400000
const DELTA_T_DAYS = 69 / 86400 // TT − UT, ~69 s in the 2020s

/** Start instant of term `index` (0 = 小寒) in Gregorian `year`. */
export function termStart(year: number, index: number): Date {
  const target = (285 + index * 15) % 360
  let jd = toJD(Date.UTC(year, 0, 5)) + index * 15.218
  for (let i = 0; i < 8; i++) {
    let diff = target - sunLongitude(jd + DELTA_T_DAYS)
    diff = ((diff + 540) % 360) - 180
    jd += diff * (365.2422 / 360)
    if (Math.abs(diff) < 1e-6) break
  }
  return new Date(fromJD(jd))
}

export function termsOfYear(year: number) {
  return TERM_ORDER.map((id, i) => ({ id, index: i, start: termStart(year, i) }))
}

/** Which term `now` falls in, with the next one and progress (0–1) through the current term. */
export function currentTerm(now: Date) {
  const y = now.getFullYear()
  const all = [...termsOfYear(y - 1).slice(-1), ...termsOfYear(y), ...termsOfYear(y + 1).slice(0, 1)]
  let k = 0
  for (let i = 0; i < all.length; i++) if (all[i].start <= now) k = i
  const cur = all[k], next = all[k + 1]
  const progress = (now.getTime() - cur.start.getTime()) / (next.start.getTime() - cur.start.getTime())
  const daysLeft = Math.ceil((next.start.getTime() - now.getTime()) / 86400000)
  return { ...cur, next, progress, daysLeft, dayOf: Math.floor((now.getTime() - cur.start.getTime()) / 86400000) + 1 }
}

const TZ = 'Asia/Shanghai'
export const fmtMD = (d: Date) =>
  new Intl.DateTimeFormat(isEn() ? 'en-US' : 'zh-CN', { month: isEn() ? 'short' : 'numeric', day: 'numeric', timeZone: TZ }).format(d)
export const fmtMDshort = (d: Date) => {
  const p = new Intl.DateTimeFormat('en-US', { month: 'numeric', day: 'numeric', timeZone: TZ }).formatToParts(d)
  return `${p.find((x) => x.type === 'month')!.value}/${p.find((x) => x.type === 'day')!.value}`
}
export const fmtTime = (d: Date) =>
  new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ }).format(d)
export const fmtFull = (d: Date) =>
  new Intl.DateTimeFormat(isEn() ? 'en-GB' : 'zh-CN', { year: 'numeric', month: isEn() ? 'short' : 'long', day: 'numeric', timeZone: TZ }).format(d)
export const weekday = (d: Date) => new Intl.DateTimeFormat('zh-CN', { weekday: 'short', timeZone: TZ }).format(d)

const CN_DAY = ['初一','初二','初三','初四','初五','初六','初七','初八','初九','初十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','廿一','廿二','廿三','廿四','廿五','廿六','廿七','廿八','廿九','三十']
/** 农历 via the platform's Chinese calendar (Intl). Returns null if unsupported. */
export function lunar(d: Date): string | null {
  try {
    const parts = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { month: 'long', day: 'numeric', timeZone: TZ }).formatToParts(d)
    const m = parts.find((p) => p.type === 'month')?.value
    const day = Number(parts.find((p) => p.type === 'day')?.value)
    if (!m || !day) return null
    if (isEn()) { const mi = ['正月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','腊月'].indexOf(m.replace('闰', '')); return `Lunar ${m.startsWith('闰') ? 'leap ' : ''}${mi + 1}/${day}` }
    return `${m}${CN_DAY[day - 1] ?? day}`
  } catch {
    return null
  }
}
