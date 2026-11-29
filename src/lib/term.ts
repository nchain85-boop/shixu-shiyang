import { currentTerm, fmtMD, lunar } from './solar'
import { DEMO_NOW } from '@/data/misc'
import { TERMS } from '@/data/terms'

/** The app runs against the IA's demo context: 2026-11-28, Hangzhou, 小雪. */
export function useNowTerm() {
  const c = currentTerm(DEMO_NOW)
  return { ...c, term: TERMS[c.id], nextTerm: TERMS[c.next.id], today: DEMO_NOW, todayLabel: fmtMD(DEMO_NOW), lunarToday: lunar(DEMO_NOW) }
}
