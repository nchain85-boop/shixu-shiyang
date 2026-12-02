/** Extra ingredient detail: zh/en pairs. Fields given here only fill gaps in ingredients.ts (never override). */
export type L = [string, string]
export type Nutr = { kcal: number; p: number; f: number; c: number; fiber?: number; vc?: number }
export interface Detail {
  /** In-season months (Hangzhou market). Omitted = available all year. */
  m?: number[]
  pick?: L[]
  store?: [way: '常温' | '冷藏' | '冷冻', zh: string, en: string][]
  eat?: L
  pair?: L
  /** How to prepare it: cleaning, cutting, the one trick that matters. */
  prep: L[]
  /** Nutrition per 100 g edible portion, added where the main table had none. */
  n?: Nutr
  /** true when `n` is an estimate from common reference values rather than the cited table. */
  est?: boolean
}
/** Months from a to b inclusive, wrapping over the new year (r(11, 2) = Nov–Feb). */
export const r = (a: number, b: number) => { const o: number[] = []; for (let m = a; ; m = (m % 12) + 1) { o.push(m); if (m === b) break } return o }
