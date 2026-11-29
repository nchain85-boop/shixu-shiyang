import { DEMO_NOW } from '@/data/misc'

/** One source of "now" for the whole app: the demo scenario's moment (2026-11-28 18:40, Hangzhou),
 *  advancing in real time while the app is open. Swap this for `new Date()` to run on the real calendar. */
const t0 = Date.now()
export const appNow = () => new Date(DEMO_NOW.getTime() + (Date.now() - t0))

/** YYYY-MM-DD in China time. */
export const ymd = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
