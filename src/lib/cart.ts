import { INGREDIENTS } from '@/data/ingredients'
import { RECIPE } from '@/data/recipes'
import { unitLabel, t } from '@/lib/i18n'

export interface CartSource { recipeId: string | null; serves: number; qty: number } // recipeId null = 手动添加
export interface CartLine { key: string; ing: string; unit: string; sources: CartSource[]; plan?: number | null; done: boolean; at: number
  /** v2: id of the order this line was bought in, while it is on its way (配送中). */
  ordered?: string }

export const lineNeed = (l: CartLine) => l.sources.reduce((s, x) => s + x.qty, 0)
export const lineQty = (l: CartLine) => (l.plan ?? null) !== null ? (l.plan as number) : lineNeed(l)
export const fmtQty = (q: number, u: string) => {
  if (u === 'g' && q >= 1000) return `${+(q / 1000).toFixed(2)} kg`
  return `${+q.toFixed(1)} ${unitLabel(u)}`
}
/** Unit price × quantity. Market prices are per 斤 (500 g) or per piece/package. */
export function linePrice(ingId: string, qty: number, unit: string): number {
  const p = INGREDIENTS[ingId]?.price
  if (!p) return 0
  if (p.per === '斤' && unit === 'g') return (qty / 500) * p.v
  if (p.per === unit) return qty * p.v
  if (unit === 'g' || unit === 'ml') return p.v // a package covers recipe amounts
  return qty * p.v
}
export const stepFor = (u: string) => (u === 'g' ? 50 : u === 'ml' ? 50 : 1)
export const keyOf = (ing: string, unit: string) => `${ing}|${unit}`

/** Scale a recipe ingredient to `serves`. Countables are rounded up; null = 适量. */
export function scaleQty(q: number | null, from: number, to: number, unit: string) {
  if (q === null) return null
  const v = (q * to) / from
  if (['枚', '个', '根', '头', '条', '颗', '朵', '把', '片'].includes(unit)) return Math.ceil(v - 1e-9)
  if (unit === 'g' || unit === 'ml') return v < 20 ? Math.max(1, Math.round(v)) : Math.round(v / 5) * 5
  return Math.round(v * 10) / 10
}
/** What the cart should hold for one recipe ingredient (seasonings become one package). */
export function cartUnitFor(ingId: string, q: number | null, unit: string): { qty: number; unit: string } {
  const ing = INGREDIENTS[ingId]
  if (q === null || (ing.group === 'season' && unit !== ing.unit && ['瓶', '包', '袋', '罐'].includes(ing.price?.per ?? ''))) {
    return { qty: 1, unit: ing.price?.per && !['斤'].includes(ing.price.per) ? ing.price.per : ing.unit }
  }
  return { qty: q, unit }
}
export const recipeName = (id: string | null) => (id ? RECIPE[id]?.name ?? t('已失效食谱') : t('手动添加'))
