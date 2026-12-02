import type { Nutr } from './ing-detail-types'

/** Estimated nutrition per 100 g for items the cited table did not cover here (shown as estimates). */
export const NUTR_EXTRA: Record<string, Nutr> = {
  scallion: { kcal: 30, p: 1.7, f: 0.3, c: 6.5, fiber: 1.3, vc: 21 },
  ginger: { kcal: 46, p: 1.3, f: 0.6, c: 10.3, fiber: 2.7, vc: 4 },
  garlic: { kcal: 128, p: 4.5, f: 0.2, c: 27.6, fiber: 1.1, vc: 7 },
  chili: { kcal: 298, p: 15.0, f: 12.0, c: 57.7, fiber: 41.7 },
  pickled: { kcal: 25, p: 2.4, f: 0.2, c: 3.6, fiber: 2.1 },
  'grass-carp': { kcal: 113, p: 16.6, f: 5.2, c: 0 },
  cream: { kcal: 345, p: 2.1, f: 36.0, c: 2.9 },
  cheese: { kcal: 392, p: 35.8, f: 25.8, c: 3.2 },
  spaghetti: { kcal: 350, p: 13.0, f: 1.5, c: 71.0, fiber: 3.0 },
  bread: { kcal: 246, p: 8.5, f: 3.4, c: 47.0, fiber: 6.0 },
  flour: { kcal: 362, p: 11.2, f: 1.5, c: 73.6, fiber: 2.1 },
  'soy-sauce': { kcal: 63, p: 5.6, f: 0.1, c: 10.1 },
  'oyster-sauce': { kcal: 114, p: 2.0, f: 0.3, c: 26.0 },
  peanut: { kcal: 574, p: 24.8, f: 44.3, c: 21.7, fiber: 5.5 },
  mascarpone: { kcal: 429, p: 4.8, f: 44.0, c: 3.5 },
  ladyfinger: { kcal: 365, p: 8.5, f: 4.5, c: 72.0 },
  croutons: { kcal: 407, p: 11.9, f: 6.6, c: 73.5 },
  'tofu-skin': { kcal: 409, p: 44.6, f: 17.4, c: 18.8 },
}
