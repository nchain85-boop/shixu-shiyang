import type { Period } from '@/lib/stats'
/** Last period chosen in 下厨回顾 (shared by the 节气 summary and the full review page). */
export let lastPeriod: Period = 30
export const setLastPeriod = (p: Period) => { lastPeriod = p }
