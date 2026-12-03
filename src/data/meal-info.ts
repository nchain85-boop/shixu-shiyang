/**
 * Meal facts for the home page cards (节气套餐 · 新上架 · 今日主推菜品), kept in one place.
 *
 * Data status — what is real and what is an estimate:
 * - prep / cook minutes, difficulty and servings come from the recipe data (recipes.ts).
 * - cost is CALCULATED from the shopping price list (lib/cart) for the chosen servings, shown as a range
 *   (−10% / +15%) because market prices vary. It is an estimate, not a quote.
 * - the recommendation index is a SYSTEM ESTIMATE from season fit, time, difficulty and the user's own
 *   preferences. It is NOT a user rating and must never be presented as one. Replace `recommendScore`
 *   when real aggregated ratings exist.
 */
import { RECIPE, totalTime, type Recipe } from './recipes'
import { cartUnitFor, linePrice, scaleQty } from '@/lib/cart'
import type { Prefs } from '@/store/app'

export const DATA_STATUS = { time: 'recipe', serves: 'recipe', cost: 'estimate', score: 'estimate' } as const

/** Transparent, background-removed dish images (same square canvas, same subject size). */
export const CUTOUTS: Record<string, string> = {
  'shiitake-chicken': 'photos/cutouts/shiitake-chicken.png',
  'oyster-lettuce': 'photos/cutouts/oyster-lettuce.png',
  'bamboo-chicken': 'photos/cutouts/bamboo-chicken.png',
  'millet-pumpkin': 'photos/cutouts/millet-pumpkin.png',
  'pickled-bamboo': 'photos/cutouts/pickled-bamboo.png',
  'set:winter-warm': 'photos/cutouts/set-meal.png',
}
export const cutout = (key: string) => (CUTOUTS[key] ? import.meta.env.BASE_URL + CUTOUTS[key] : undefined)

/** The seasonal set meal: a soup, a stir-fry, a vegetable and a congee. */
/** For 3–4 people: four dishes. Costs are estimated for 4 servings. */
export const SET_MEAL = { key: 'set:winter-warm', recipes: ['shiitake-chicken', 'bamboo-chicken', 'oyster-lettuce', 'millet-pumpkin'], serves: '3-4', servesFor: 4 }
/** Newest seasonal recipe on the shelf. */
export const NEW_IN = 'pickled-bamboo'
/** Candidates for 今日主推菜品, in order; the first one in season and not already shown above is used. */
export const TODAY_PICK_ORDER = ['yanduxian', 'shiitake-chicken', 'lotus-rib-soup', 'daikon-chicken', 'tomato-egg']

/** Ingredient budget for a recipe at `serves` (seasonal pantry items excluded), as on the recipe page. */
export const budgetOf = (r: Recipe, serves: number) =>
  Math.round(r.ings.reduce((sum, x) => { const c = cartUnitFor(x.id, scaleQty(x.q, r.serves, serves, x.u), x.u); return sum + (x.season ? 0 : linePrice(x.id, c.qty, c.unit)) }, 0))
/** Shown as a range: market prices move, so a single figure would look more precise than it is. */
export const costRange = (budget: number): [number, number] => [Math.max(1, Math.floor(budget * 0.9)), Math.ceil(budget * 1.15)]

/** System recommendation index (0–5, one decimal). An estimate, not a rating. */
export function recommendScore(rs: Recipe[], termId: string, prefs: Pick<Prefs, 'cuisines' | 'tools'>): number {
  const each = rs.map((r) => {
    let s = 3.6
    if (r.terms.includes(termId as any)) s += 0.6
    const t = totalTime(r); s += t <= 20 ? 0.3 : t <= 40 ? 0.2 : 0
    s += r.diff <= 1 ? 0.2 : r.diff <= 2 ? 0.1 : 0
    if (prefs.cuisines.includes(r.cuisine)) s += 0.2
    if (r.tools.every((x) => prefs.tools.includes(x))) s += 0.1
    return Math.min(5, s)
  })
  return Math.round((each.reduce((a, b) => a + b, 0) / each.length) * 10) / 10
}

export interface MealFacts { prep: number; cook: number; serves: number; cost: [number, number]; score: number }
/** Facts for one dish or a set. For a set, prep adds up (one person preps everything) and cooking runs in parallel. */
export function mealFacts(ids: string[], termId: string, prefs: Pick<Prefs, 'cuisines' | 'tools' | 'serves'>): MealFacts {
  const rs = ids.map((id) => RECIPE[id]).filter(Boolean)
  const budget = rs.reduce((sum, r) => sum + budgetOf(r, prefs.serves), 0)
  return {
    prep: rs.reduce((a, r) => a + r.prep, 0),
    cook: Math.max(...rs.map((r) => r.cook)),
    serves: prefs.serves,
    cost: costRange(budget),
    score: recommendScore(rs, termId, prefs),
  }
}
