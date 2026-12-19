import * as React from 'react'

import { RECIPE, TECHNIQUES } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import { TERMS } from '@/data/terms'
import { RESTAURANT } from '@/data/restaurants'

type Meta = { hideTabBar?: boolean; lightStatus?: boolean }
type Params = Record<string, any>
/** Route guard: a screen whose required data is missing renders a "not found" page instead of crashing. */
type Valid = (p: Params) => boolean
const recipe: Valid = (p) => !!RECIPE[p.id]
const lazy = (f: () => Promise<{ default: React.ComponentType<any> }>) => React.lazy(f)

/** Screen IDs follow the IA (J = 节气, R = 食谱, K = 开始做, C = 购物车, M = 我的). */
export const SCREENS: Record<string, { C: React.ComponentType<any>; meta?: Meta; valid?: Valid }> = {
  J01: { C: lazy(() => import('@/screens/jieqi/J01')), meta: { lightStatus: true } },
  J02: { C: lazy(() => import('@/screens/jieqi/J02')), meta: { hideTabBar: true } },
  J04: { C: lazy(() => import('@/screens/jieqi/J04')) },
  J05: { C: lazy(() => import('@/screens/jieqi/J05')), meta: { lightStatus: true }, valid: (p) => !!(TERMS as any)[p.id] },
  J06: { C: lazy(() => import('@/screens/jieqi/J06')), valid: (p) => !p.term || !!(TERMS as any)[p.term] },
  J07: { C: lazy(() => import('@/screens/jieqi/J07')), meta: { hideTabBar: true, lightStatus: true }, valid: (p) => !!INGREDIENTS[p.id] },
  J08: { C: lazy(() => import('@/screens/jieqi/J08')), meta: { hideTabBar: true } },
  J09: { C: lazy(() => import('@/screens/jieqi/J09')), meta: { hideTabBar: true }, valid: (p) => !!RESTAURANT[p.id] },
  J10: { C: lazy(() => import('@/screens/jieqi/J10')), meta: { hideTabBar: true } },
  R01: { C: lazy(() => import('@/screens/recipes/R01')) },
  R02: { C: lazy(() => import('@/screens/recipes/R02')), meta: { hideTabBar: true, lightStatus: true }, valid: recipe },
  R03: { C: lazy(() => import('@/screens/recipes/R03')), meta: { hideTabBar: true }, valid: recipe },
  R04: { C: lazy(() => import('@/screens/recipes/R04')), meta: { hideTabBar: true, lightStatus: true } },
  R05: { C: lazy(() => import('@/screens/recipes/R05')), meta: { hideTabBar: true } },
  R06: { C: lazy(() => import('@/screens/recipes/R06')), meta: { hideTabBar: true } },
  R07: { C: lazy(() => import('@/screens/recipes/R07')), meta: { hideTabBar: true }, valid: (p) => !!TECHNIQUES[p.id] && (!p.recipeId || !!RECIPE[p.recipeId]) },
  K01: { C: lazy(() => import('@/screens/cook/K01')) },
  K02: { C: lazy(() => import('@/screens/cook/K02')), meta: { hideTabBar: true } },
  K04: { C: lazy(() => import('@/screens/cook/K04')), meta: { hideTabBar: true } },
  M19: { C: lazy(() => import('@/screens/me/M19')), meta: { hideTabBar: true } },
  M18: { C: lazy(() => import('@/screens/me/M18')), meta: { hideTabBar: true } },
  K03: { C: lazy(() => import('@/screens/cook/K03')), meta: { hideTabBar: true }, valid: (p) => typeof p.date === 'string' },
  C01: { C: lazy(() => import('@/screens/cart/C01')) },
  C03: { C: lazy(() => import('@/screens/cart/C03')), meta: { hideTabBar: true } },
  C05: { C: lazy(() => import('@/screens/cart/C05')), meta: { hideTabBar: true }, valid: (p) => !!RECIPE[p.recipeId] },
  C06: { C: lazy(() => import('@/screens/cart/C06')), meta: { hideTabBar: true } },
  C08: { C: lazy(() => import('@/screens/cart/C08')), meta: { hideTabBar: true } },
  C09: { C: lazy(() => import('@/screens/cart/C09')), meta: { hideTabBar: true }, valid: (p) => typeof p.id === 'string' },
  C10: { C: lazy(() => import('@/screens/cart/C10')), meta: { hideTabBar: true } },
  C11: { C: lazy(() => import('@/screens/cart/C11')), meta: { hideTabBar: true } },
  M01: { C: lazy(() => import('@/screens/me/M01')) },
  M02: { C: lazy(() => import('@/screens/me/M02')), meta: { hideTabBar: true } },
  M03: { C: lazy(() => import('@/screens/me/M03')) },
  M04: { C: lazy(() => import('@/screens/me/M04')) },
  M05: { C: lazy(() => import('@/screens/me/M05')), meta: { hideTabBar: true } },
  M06: { C: lazy(() => import('@/screens/me/M06')) },
  M07: { C: lazy(() => import('@/screens/me/M07')) },
  M08: { C: lazy(() => import('@/screens/me/M08')) },
  M09: { C: lazy(() => import('@/screens/me/M09')) },
  M14: { C: lazy(() => import('@/screens/me/M14')) },
  M15: { C: lazy(() => import('@/screens/me/M15')), meta: { hideTabBar: true } },
  M16: { C: lazy(() => import('@/screens/me/M16')), meta: { hideTabBar: true } },
  M17: { C: lazy(() => import('@/screens/me/M17')), meta: { hideTabBar: true } },
  M10: { C: lazy(() => import('@/screens/me/M10')), meta: { hideTabBar: true } },
}
