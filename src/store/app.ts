import type { Season } from '@/data/terms'
import { create } from 'zustand'
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware'
import { RECORDS, type CookRecord } from '@/data/records'
import { RECIPE } from '@/data/recipes'
import { type CartLine, type CartSource, keyOf } from '@/lib/cart'
import { uid } from '@/lib/utils'
import { setLangValue, type Lang } from '@/lib/i18n'
import { applyContentLang, localizeRecords, localizeObservations } from '@/i18n/content'

export function applyLanguage(l: Lang) { setLangValue(l); applyContentLang(l) }

export type Tab = 'jieqi' | 'recipes' | 'cart' | 'me'
export interface Route { key: string; name: string; params?: Record<string, any> }
export interface Session {
  id: string; recipeId: string; serves: number; step: number; done: number[]
  timer: { total: number; remaining: number; running: boolean; startedAt: number | null } | null
  guide: 'detail' | 'focus'; startedAt: number; pausedAt: number | null; measures: Record<string, number[]>
}
export interface Observation { id: string; date: string; term: string; title: string; text: string }
export interface Prefs {
  city: string; serves: number; tastes: string[]; dislikes: string[]
  allergyMode: 'none' | 'unset' | 'list'; allergies: string[]; tools: string[]
  cuisines: string[]; goals: string[]; meals: string[]; spice: number; personalize: boolean
}
type Sheet = { name: 'c02'; params: { mode: 'manual' | 'ingredient' | 'recipe' | 'edit'; ing?: string; recipeId?: string; serves?: number; preselect?: string[]; lineKey?: string } } | { name: 'j03'; params?: { from?: string } } | null
interface Toast { id: string; msg: string; undo?: () => void; action?: { label: string; run: () => void } }

interface State {
  tab: Tab
  stacks: Record<Tab, Route[]>
  push: (name: string, params?: Record<string, any>) => void
  pop: () => void
  switchTab: (t: Tab) => void
  popToRoot: (t?: Tab) => void

  settings: { reduceMotion: boolean; reduceTransparency: boolean; lang: Lang; seasonTheme?: 'auto' | Season }
  setSeasonTheme: (v: 'auto' | Season) => void
  setLang: (l: Lang) => void
  setSetting: (k: 'reduceMotion' | 'reduceTransparency', v: boolean) => void
  prefs: Prefs
  savePrefs: (p: Partial<Prefs>) => void

  favRecipes: string[]; favIngs: string[]
  toggleFavRecipe: (id: string) => void
  toggleFavIng: (id: string) => void
  recent: string[]
  viewRecipe: (id: string) => void
  searchHistory: string[]
  setSearchHistory: (h: string[]) => void

  cart: CartLine[]
  upsertSources: (items: { ing: string; unit: string; qty: number; recipeId: string | null; serves: number }[]) => void
  setPlan: (key: string, plan: number | null) => void
  setDone: (keys: string[], done: boolean) => void
  removeSource: (key: string, recipeId: string | null) => void
  removeLine: (key: string) => void
  setCart: (c: CartLine[]) => void

  sessions: Session[]
  startSession: (recipeId: string, serves: number, guide: 'detail' | 'focus') => string
  updateSession: (id: string, patch: Partial<Session>) => void
  endSession: (id: string) => void

  records: CookRecord[]
  addRecord: (r: CookRecord) => void
  updateRecord: (id: string, patch: Partial<CookRecord>) => void
  deleteRecord: (id: string) => CookRecord | undefined
  restoreRecord: (r: CookRecord) => void

  observations: Observation[]
  saveObservation: (o: Observation) => void
  deleteObservation: (id: string) => void

  sheet: Sheet
  openSheet: (s: Sheet) => void
  toast: Toast | null
  showToast: (t: Omit<Toast, 'id'>) => void
  clearToast: () => void
}

const SEED_OBS: Observation[] = [
        { id: 'o1', date: '2026-11-23', term: 'xiaoxue', title: '一碗热汤', text: '小雪第二天，杭州降温到 6℃。晚上炖了香菇鸡汤，窗户上全是雾气。菜场的白萝卜明显多了，2 块钱一斤。' },
        { id: 'o2', date: '2026-11-08', term: 'lidong', title: '第一次炖萝卜', text: '立冬，第一次自己炖萝卜。萝卜要切大块，不然会炖化。邻居阿姨送了一串自家晒的酱鸭。' },
      ]

const root = (name: string): Route => ({ key: name, name })
const now = Date.now()
const src = (recipeId: string | null, qty: number, serves = 2): CartSource => ({ recipeId, qty, serves })

const initialCart: CartLine[] = [
  { key: keyOf('tomato', 'g'), ing: 'tomato', unit: 'g', sources: [src('tomato-egg', 300), src('tomato-tofu-soup', 200)], done: false, at: now - 5e5 },
  { key: keyOf('egg', '枚'), ing: 'egg', unit: '枚', sources: [src('tomato-egg', 2)], done: false, at: now - 4e5 },
  { key: keyOf('tofu', 'g'), ing: 'tofu', unit: 'g', sources: [src('tomato-tofu-soup', 200)], done: false, at: now - 3e5 },
  { key: keyOf('oil', '瓶'), ing: 'oil', unit: '瓶', sources: [src('tomato-egg', 1)], done: true, at: now - 2e5 },
  { key: keyOf('salt', '包'), ing: 'salt', unit: '包', sources: [src('tomato-tofu-soup', 1)], done: true, at: now - 1e5 },
]
const paused = new Date('2026-11-27T20:16:00+08:00').getTime()
const initialSessions: Session[] = [
  { id: 's-shiitake', recipeId: 'shiitake-chicken', serves: 2, step: 2, done: [0, 1], guide: 'detail', startedAt: paused - 14 * 60e3, pausedAt: paused,
    timer: { total: 180, remaining: 102, running: false, startedAt: null }, measures: {} },
]

const safeStorage: StateStorage = {
  getItem: (k) => { try { return localStorage.getItem(k) } catch { return null } },
  setItem: (k, v) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } },
  removeItem: (k) => { try { localStorage.removeItem(k) } catch { /* noop */ } },
}

/** Keep only well-formed routes that exist in the registry, so a stale or corrupted saved stack can't crash the app.
 *  Each tab keeps its own root; screens that only make sense mid-flow (finish/record) are not restored. */
const ROOTS: Record<Tab, string> = { jieqi: 'J01', recipes: 'R01', cart: 'C01', me: 'M01' }
const NOT_RESTORED = new Set(['R06'])
function sanitizeStacks(saved: unknown, fallback: Record<Tab, Route[]>): Record<Tab, Route[]> {
  const out = { ...fallback }
  if (!saved || typeof saved !== 'object') return out
  for (const t of Object.keys(ROOTS) as Tab[]) {
    const list = (saved as any)[t]
    if (!Array.isArray(list) || !list.length) continue
    const ok = list.filter((r: any, i: number) => r && typeof r.key === 'string' && typeof r.name === 'string' && (i > 0 || r.name === ROOTS[t]) && !NOT_RESTORED.has(r.name) && (r.params === undefined || (typeof r.params === 'object' && r.params !== null)))
    out[t] = ok.length && ok[0].name === ROOTS[t] ? ok : fallback[t]
  }
  return out
}

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      tab: 'jieqi',
      stacks: { jieqi: [root('J01')], recipes: [root('R01')], cart: [root('C01')], me: [root('M01')] },
      push: (name, params) => set((s) => ({ stacks: { ...s.stacks, [s.tab]: [...s.stacks[s.tab], { key: name + uid(), name, params }] } })),
      pop: () => set((s) => (s.stacks[s.tab].length > 1 ? { stacks: { ...s.stacks, [s.tab]: s.stacks[s.tab].slice(0, -1) } } : s)),
      switchTab: (t) => set((s) => (s.tab === t ? { stacks: { ...s.stacks, [t]: s.stacks[t].slice(0, 1) } } : { tab: t })),
      popToRoot: (t) => set((s) => { const k = t ?? s.tab; return { tab: k, stacks: { ...s.stacks, [k]: s.stacks[k].slice(0, 1) } } }),

      settings: { reduceMotion: false, reduceTransparency: false, lang: 'zh', seasonTheme: 'auto' },
      // Screens in other tabs carry titles built in the old language; return those tabs to their roots.
      setLang: (l) => { applyLanguage(l); set((s) => ({ settings: { ...s.settings, lang: l }, records: localizeRecords(s.records, l), observations: localizeObservations(s.observations, l, SEED_OBS),
        stacks: Object.fromEntries((Object.keys(s.stacks) as Tab[]).map((t) => [t, t === s.tab ? s.stacks[t] : s.stacks[t].slice(0, 1)])) as Record<Tab, Route[]> })) },
      setSetting: (k, v) => set((s) => ({ settings: { ...s.settings, [k]: v } })),
      setSeasonTheme: (v) => set((s) => ({ settings: { ...s.settings, seasonTheme: v } })),
      prefs: { city: '杭州', serves: 2, tastes: ['清淡', '鲜香'], dislikes: ['香菜', '肥肉'], allergyMode: 'none', allergies: [], tools: ['炒锅', '汤锅', '蒸锅'],
        cuisines: ['zhe', 'yue', 'home'], goals: ['多吃蔬菜', '控制油盐', '每周下厨 3 次'], meals: ['午餐', '晚餐'], spice: 1, personalize: true },
      savePrefs: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),

      favRecipes: ['tomato-egg', 'daikon-chicken', 'yanduxian', 'steamed-bass'],
      favIngs: ['daikon', 'bamboo', 'tangerine'],
      toggleFavRecipe: (id) => set((s) => ({ favRecipes: s.favRecipes.includes(id) ? s.favRecipes.filter((x) => x !== id) : [id, ...s.favRecipes] })),
      toggleFavIng: (id) => set((s) => ({ favIngs: s.favIngs.includes(id) ? s.favIngs.filter((x) => x !== id) : [id, ...s.favIngs] })),
      recent: ['daikon-chicken', 'tomato-tofu-soup', 'pianerchuan', 'yanduxian'],
      viewRecipe: (id) => set((s) => ({ recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 8) })),
      searchHistory: ['白萝卜', '番茄', '冬笋鸡丁', '20 分钟'],
      setSearchHistory: (h) => set({ searchHistory: h }),

      cart: initialCart,
      upsertSources: (items) => set((s) => {
        const cart = s.cart.map((l) => ({ ...l, sources: [...l.sources] }))
        for (const it of items) {
          const k = keyOf(it.ing, it.unit)
          let line = cart.find((l) => l.key === k)
          if (!line) { line = { key: k, ing: it.ing, unit: it.unit, sources: [], done: false, at: Date.now() }; cart.push(line) }
          const ex = line.sources.find((x) => x.recipeId === it.recipeId)
          const before = line.sources.reduce((a, b) => a + b.qty, 0)
          if (ex) { ex.qty = it.recipeId ? it.qty : ex.qty + it.qty; ex.serves = it.serves } else line.sources.push({ recipeId: it.recipeId, qty: it.qty, serves: it.serves })
          const after = line.sources.reduce((a, b) => a + b.qty, 0)
          if (line.done && after > before) line.done = false // 已备齐的量不再满足新需求 → 恢复待买
          line.at = Date.now()
        }
        return { cart }
      }),
      setPlan: (key, plan) => set((s) => ({ cart: s.cart.map((l) => (l.key === key ? { ...l, plan } : l)) })),
      setDone: (keys, done) => set((s) => ({ cart: s.cart.map((l) => (keys.includes(l.key) ? { ...l, done, at: Date.now() } : l)) })),
      removeSource: (key, recipeId) => set((s) => ({ cart: s.cart.map((l) => (l.key === key ? { ...l, sources: l.sources.filter((x) => x.recipeId !== recipeId) } : l)).filter((l) => l.sources.length) })),
      removeLine: (key) => set((s) => ({ cart: s.cart.filter((l) => l.key !== key) })),
      setCart: (c) => set({ cart: c }),

      sessions: initialSessions,
      startSession: (recipeId, serves, guide) => {
        const existing = get().sessions.find((x) => x.recipeId === recipeId)
        if (existing) {
          // Keep progress, but honour the servings and guide mode chosen this time.
          if (existing.serves !== serves || existing.guide !== guide) set((s) => ({ sessions: s.sessions.map((x) => (x.id === existing.id ? { ...x, serves, guide } : x)) }))
          return existing.id
        }
        const id = 's-' + uid()
        set((s) => ({ sessions: [...s.sessions, { id, recipeId, serves, step: 0, done: [], timer: null, guide, startedAt: Date.now(), pausedAt: null, measures: {} }] }))
        return id
      },
      updateSession: (id, patch) => set((s) => ({ sessions: s.sessions.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      endSession: (id) => set((s) => ({ sessions: s.sessions.filter((x) => x.id !== id) })),

      records: RECORDS,
      addRecord: (r) => set((s) => (s.records.some((x) => x.id === r.id) ? s : { records: [r, ...s.records] })),
      updateRecord: (id, patch) => set((s) => ({ records: s.records.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      deleteRecord: (id) => { const r = get().records.find((x) => x.id === id); set((s) => ({ records: s.records.filter((x) => x.id !== id) })); return r },
      restoreRecord: (r) => set((s) => ({ records: [...s.records, r].sort((a, b) => (a.date < b.date ? 1 : -1)) })),

      observations: SEED_OBS,
      saveObservation: (o) => set((s) => ({ observations: [o, ...s.observations.filter((x) => x.id !== o.id)].sort((a, b) => (a.date < b.date ? 1 : -1)) })),
      deleteObservation: (id) => set((s) => ({ observations: s.observations.filter((x) => x.id !== id) })),

      sheet: null,
      openSheet: (sheet) => set({ sheet }),
      toast: null,
      showToast: (t) => set({ toast: { ...t, id: uid() } }),
      clearToast: () => set({ toast: null }),
    }),
    {
      name: 'shixu-shiyang-v1',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      migrate: (persisted) => persisted as any, // v0 → v1: same shape; restored navigation is sanitised in merge
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>
        const merged = { ...current, ...p, settings: { ...current.settings, ...(p.settings ?? {}) }, prefs: { ...current.prefs, ...(p.prefs ?? {}) } } as State
        merged.stacks = sanitizeStacks(p.stacks, current.stacks)
        if (!(['jieqi', 'recipes', 'cart', 'me'] as Tab[]).includes(merged.tab)) merged.tab = 'jieqi'
        return merged
      },
      partialize: (s) => {
        const { toast, sheet, ...rest } = s
        return Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== 'function')) as any
      },
    },
  ),
)

export const nav = () => useApp.getState()
export const recipeOf = (id: string) => RECIPE[id]
