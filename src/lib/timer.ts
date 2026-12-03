import type { Session } from '@/store/app'
/** Seconds left on a cooking-step timer (shared by cooking mode and the floating task on 节气). */
export const remainingOf = (t: NonNullable<Session['timer']>) => (t.running && t.startedAt ? t.remaining - (Date.now() - t.startedAt) / 1000 : t.remaining)
