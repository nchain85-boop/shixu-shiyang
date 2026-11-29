import * as React from 'react'

type Meta = { hideTabBar?: boolean; lightStatus?: boolean }
const lazy = (f: () => Promise<{ default: React.ComponentType<any> }>) => React.lazy(f)

/** Screen IDs follow the IA (J = 节气, R = 食谱, C = 购物车, M = 我的). */
export const SCREENS: Record<string, { C: React.ComponentType<any>; meta?: Meta }> = {
  J01: { C: lazy(() => import('@/screens/jieqi/J01')), meta: { lightStatus: true } },
  J02: { C: lazy(() => import('@/screens/jieqi/J02')), meta: { hideTabBar: true } },
  J04: { C: lazy(() => import('@/screens/jieqi/J04')) },
  J05: { C: lazy(() => import('@/screens/jieqi/J05')), meta: { lightStatus: true } },
  J06: { C: lazy(() => import('@/screens/jieqi/J06')) },
  J07: { C: lazy(() => import('@/screens/jieqi/J07')), meta: { hideTabBar: true } },
  J08: { C: lazy(() => import('@/screens/jieqi/J08')), meta: { hideTabBar: true } },
  R01: { C: lazy(() => import('@/screens/recipes/R01')) },
  R02: { C: lazy(() => import('@/screens/recipes/R02')), meta: { hideTabBar: true } },
  R03: { C: lazy(() => import('@/screens/recipes/R03')), meta: { hideTabBar: true } },
  R04: { C: lazy(() => import('@/screens/recipes/R04')), meta: { hideTabBar: true, lightStatus: true } },
  R05: { C: lazy(() => import('@/screens/recipes/R05')), meta: { hideTabBar: true } },
  R06: { C: lazy(() => import('@/screens/recipes/R06')), meta: { hideTabBar: true } },
  R07: { C: lazy(() => import('@/screens/recipes/R07')), meta: { hideTabBar: true } },
  C01: { C: lazy(() => import('@/screens/cart/C01')) },
  C03: { C: lazy(() => import('@/screens/cart/C03')), meta: { hideTabBar: true } },
  C05: { C: lazy(() => import('@/screens/cart/C05')), meta: { hideTabBar: true } },
  M01: { C: lazy(() => import('@/screens/me/M01')) },
  M02: { C: lazy(() => import('@/screens/me/M02')), meta: { hideTabBar: true } },
  M03: { C: lazy(() => import('@/screens/me/M03')) },
  M04: { C: lazy(() => import('@/screens/me/M04')) },
  M05: { C: lazy(() => import('@/screens/me/M05')), meta: { hideTabBar: true } },
  M06: { C: lazy(() => import('@/screens/me/M06')) },
  M07: { C: lazy(() => import('@/screens/me/M07')) },
  M08: { C: lazy(() => import('@/screens/me/M08')) },
}
