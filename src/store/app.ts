import type { Season } from '@/data/terms'
import { create } from 'zustand'
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware'
import { RECORDS, type CookRecord } from '@/data/records'
import { RECIPE } from '@/data/recipes'
import { type CartLine, type CartSource, keyOf } from '@/lib/cart'
import { uid } from '@/lib/utils'
import { appNow } from '@/lib/clock'
import { setLangValue, t, type Lang } from '@/lib/i18n'
import { applyContentLang, localizeRecords, localizeObservations } from '@/i18n/content'
import { SEED_ORDERS, SEED_AFTERSALES, SEED_ADDRESSES, SEED_CHAT, SEED_ACTIVITY_STATE, SEED_COMPLAINTS, CS_REPLIES, CS_FALLBACK, type Order, type AfterSale, type Address, type ChatMsg, type ActivityState, type Complaint, type Review } from '@/data/orders'

export function applyLanguage(l: Lang) { setLangValue(l); applyContentLang(l) }

export type Tab = 'jieqi' | 'recipes' | 'cook' | 'cart' | 'me'
export interface Route { key: string; name: string; params?: Record<string, any> }
export interface Session {
  id: string; recipeId: string; serves: number; step: number; done: number[]
  timer: { total: number; remaining: number; running: boolean; startedAt: number | null } | null
  guide: 'detail' | 'focus'; startedAt: number; pausedAt: number | null; measures: Record<string, number[]>
  /** v2: measured active cooking time. `runSince` is set while the cooking screen is open. */
  activeMs?: number; runSince?: number | null
  /** v2: active milliseconds spent on each step (index → ms), for personal timing. */
  stepMs?: Record<string, number>
}
/** v2: everything that belongs to one person's use of the app; swapped out while the sample account is shown. */
export const OWN_KEYS = ['cart', 'sessions', 'records', 'favRecipes', 'favIngs', 'recent', 'searchHistory', 'observations', 'orders', 'afterSales', 'addresses', 'currentAddressId', 'chat', 'activities', 'complaints', 'plan', 'pantry', 'hiddenTasks'] as const
export type OwnKey = (typeof OWN_KEYS)[number]
export interface Observation { id: string; date: string; term: string; title: string; text: string }
export interface Prefs {
  city: string; serves: number; tastes: string[]; dislikes: string[]
  allergyMode: 'none' | 'unset' | 'list'; allergies: string[]; tools: string[]
  cuisines: string[]; goals: string[]; meals: string[]; spice: number; personalize: boolean
}
type Sheet = { name: 'c02'; params: { mode: 'manual' | 'ingredient' | 'recipe' | 'edit'; ing?: string; recipeId?: string; serves?: number; preselect?: string[]; lineKey?: string } } | { name: 'j03'; params?: { from?: string } } | null
/** Sign-in method shown on the profile. WeChat is listed for completeness but needs platform keys before it can be used. */
export type AuthMethod = 'phone' | 'email' | 'wechat' | 'whatsapp'
export interface User {
  id: string; nickname: string; method: AuthMethod
  phone?: string; dial?: string; email?: string
  avatarKey?: string        // IndexedDB key of the uploaded avatar
  profileDone: boolean      // finished the first-run profile step
  since: string
}
/** Local demo accounts (email + password). No server yet: hashes stay on this device. */
export interface LocalAccount { email: string; pwHash: string; userId: string }
/** 'new' = first launch, sign-in page shows; 'guest' = browsing without an account; 'user' = signed in. */
export interface Account { status: 'new' | 'guest' | 'user'; user?: User; known: Record<string, User> }
interface Toast { id: string; msg: string; undo?: () => void; action?: { label: string; run: () => void } }

interface State {
  tab: Tab
  stacks: Record<Tab, Route[]>
  push: (name: string, params?: Record<string, any>) => void
  pop: () => void
  switchTab: (t: Tab) => void
  popToRoot: (t?: Tab) => void

  settings: { reduceMotion: boolean; reduceTransparency: boolean; lang: Lang; seasonTheme?: 'auto' | Season; seasonManual?: Season; appearance?: 'system' | 'light' | 'dark'
    /** v2: on wide screens, 'auto' uses the desktop layout; 'phone' keeps the phone preview frame. */
    desktop?: 'auto' | 'phone'; largeType?: boolean; keepAwake?: boolean }
  setDesktop: (v: 'auto' | 'phone') => void
  setCookSetting: (k: 'largeType' | 'keepAwake', v: boolean) => void

  // ---- v2 ----
  /** Sample account: when on, the person's own data is kept in `demoBackup` and restored on exit. */
  demo: boolean
  demoBackup: Partial<Record<OwnKey, unknown>> | null
  enterDemo: () => void
  exitDemo: () => void
  /** Home welcome card dismissed. */
  welcomeSeen: boolean
  dismissWelcome: () => void
  /** One-time hints already shown (e.g. cooking helper buttons). */
  hints: string[]
  markHint: (k: string) => void
  /** Pantry memory: ingredient id → when it was last confirmed at hand or bought. */
  pantry: Record<string, number>
  confirmPantry: (ids: string[]) => void
  forgetPantry: (id?: string) => void
  /** Weekly plan (这周吃什么): date (YYYY-MM-DD) → recipe id. */
  plan: Record<string, string>
  setPlanDay: (date: string, recipeId: string | null) => void
  setPlanAll: (p: Record<string, string>) => void
  /** Cooking clock for measured time. */
  clockStart: (id: string) => void
  clockStop: (id: string, step?: number) => void
  /** Mark ordered lines as arrived. */
  arrive: (keys: string[]) => void
  setAppearance: (v: 'system' | 'light' | 'dark') => void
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

  account: Account
  localAccounts: LocalAccount[]
  /** Open sign-in page; `reason` explains why (e.g. saving a record as a guest). Not persisted. */
  auth: { reason?: string } | null
  openAuth: (reason?: string) => void
  closeAuth: () => void
  signIn: (u: User) => void
  continueAsGuest: () => void
  signOut: () => void
  updateUser: (patch: Partial<User>) => void
  addLocalAccount: (a: LocalAccount) => void
  setLocalPassword: (email: string, pwHash: string) => void
  /** True when signed in; otherwise opens the sign-in page with the reason and returns false. */
  requireAccount: (reason: string) => boolean

  /** Home hero scrolled out of view (status bar switches to dark text over a frosted bar). Not persisted. */
  heroScrolled: boolean
  /** 今日交节 cards already dismissed, by term id + year (one-time per term). */
  seenJiaojie: string[]
  markJiaojie: (key: string) => void
  setHeroScrolled: (v: boolean) => void

  /** Cooking sessions whose floating 继续 bar on the home page was closed (the session itself is kept). */
  hiddenTasks: string[]
  hideTask: (id: string) => void

  // ---- V2 shopping account (demo data, local only; see data/orders.ts) ----
  orders: Order[]
  /** Checkout: turns the given cart lines into a new 待发货 order at the current address; returns the order id. */
  placeOrder: (items: { key: string; ing: string; qty: number; unit: string; price: number }[]) => string
  afterSales: AfterSale[]
  addresses: Address[]
  currentAddressId: string
  chat: ChatMsg[]
  activities: Record<string, ActivityState>
  complaints: Complaint[]
  setOrder: (id: string, patch: Partial<Order>) => void
  confirmReceipt: (id: string) => void
  submitReview: (id: string, r: Review) => void
  cancelOrder: (id: string) => void
  remindShip: (id: string) => void
  applyAfterSale: (a: Omit<AfterSale, 'id' | 'status' | 'createdAt' | 'steps'>) => string
  saveAddress: (a: Address) => void
  deleteAddress: (id: string) => void
  setDefaultAddress: (id: string) => void
  selectAddress: (id: string) => void
  sendChat: (text: string, orderId?: string) => void
  joinActivity: (id: string) => void
  checkIn: (id: string, day: string) => void
  addComplaint: (c: Omit<Complaint, 'id' | 'at' | 'status'>) => void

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
/** Timestamp in the demo clock's format (YYYY-MM-DD HH:mm, Beijing time). */
const stamp = () => { const d = new Date(appNow().getTime() + 8 * 36e5); return d.toISOString().slice(0, 16).replace('T', ' ') }
const now = Date.now()
const src = (recipeId: string | null, qty: number, serves = 2): CartSource => ({ recipeId, qty, serves })

const demoCart: CartLine[] = [
  { key: keyOf('tomato', 'g'), ing: 'tomato', unit: 'g', sources: [src('tomato-egg', 300), src('tomato-tofu-soup', 200)], done: false, at: now - 5e5 },
  { key: keyOf('egg', '枚'), ing: 'egg', unit: '枚', sources: [src('tomato-egg', 2)], done: false, at: now - 4e5 },
  { key: keyOf('tofu', 'g'), ing: 'tofu', unit: 'g', sources: [src('tomato-tofu-soup', 200)], done: false, at: now - 3e5 },
  { key: keyOf('oil', '瓶'), ing: 'oil', unit: '瓶', sources: [src('tomato-egg', 1)], done: true, at: now - 2e5 },
  { key: keyOf('salt', '包'), ing: 'salt', unit: '包', sources: [src('tomato-tofu-soup', 1)], done: true, at: now - 1e5 },
]
const paused = new Date('2026-11-27T20:16:00+08:00').getTime()
const demoSessions: Session[] = [
  { id: 's-shiitake', recipeId: 'shiitake-chicken', serves: 2, step: 2, done: [0, 1], guide: 'detail', startedAt: paused - 14 * 60e3, pausedAt: paused,
    timer: { total: 180, remaining: 102, running: false, startedAt: null }, measures: {} },
]

/** Sample account data (the v1 seed). Never shown unless the person opens 查看示例账户. */
function demoData(): Record<OwnKey, unknown> {
  const plan: Record<string, string> = {}
  ;[['2026-11-23', 'daikon-chicken'], ['2026-11-25', 'tomato-egg'], ['2026-11-28', 'bamboo-chicken'], ['2026-11-29', 'yanduxian']].forEach(([d, r]) => { plan[d] = r })
  return {
    cart: demoCart, sessions: demoSessions, records: RECORDS, favRecipes: ['tomato-egg', 'daikon-chicken', 'yanduxian', 'steamed-bass'], favIngs: ['daikon', 'bamboo', 'tangerine'],
    recent: ['daikon-chicken', 'tomato-tofu-soup', 'pianerchuan', 'yanduxian'], searchHistory: ['白萝卜', '番茄', '冬笋鸡丁', '20 分钟'], observations: SEED_OBS,
    orders: SEED_ORDERS, afterSales: SEED_AFTERSALES, addresses: SEED_ADDRESSES, currentAddressId: 'a-home', chat: SEED_CHAT, activities: SEED_ACTIVITY_STATE, complaints: SEED_COMPLAINTS,
    plan, pantry: { oil: now - 2 * 864e5, salt: now - 2 * 864e5, sugar: now - 5 * 864e5, 'soy-sauce': now - 9 * 864e5 }, hiddenTasks: [],
  }
}
/** A brand-new person's data: nothing cooked, bought or saved yet. */
function emptyData(): Record<OwnKey, unknown> {
  return { cart: [], sessions: [], records: [], favRecipes: [], favIngs: [], recent: [], searchHistory: [], observations: [], orders: [], afterSales: [], addresses: [], currentAddressId: '', chat: [], activities: {}, complaints: [], plan: {}, pantry: {}, hiddenTasks: [] }
}
const pick = (s: any): Partial<Record<OwnKey, unknown>> => Object.fromEntries(OWN_KEYS.map((k) => [k, s[k]]))

const safeStorage: StateStorage = {
  getItem: (k) => { try { return localStorage.getItem(k) } catch { return null } },
  setItem: (k, v) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } },
  removeItem: (k) => { try { localStorage.removeItem(k) } catch { /* noop */ } },
}

/** Keep only well-formed routes that exist in the registry, so a stale or corrupted saved stack can't crash the app.
 *  Each tab keeps its own root; screens that only make sense mid-flow (finish/record) are not restored. */
const ROOTS: Record<Tab, string> = { jieqi: 'J01', recipes: 'R01', cook: 'K01', cart: 'C01', me: 'M01' }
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
      stacks: { jieqi: [root('J01')], recipes: [root('R01')], cook: [root('K01')], cart: [root('C01')], me: [root('M01')] },
      push: (name, params) => set((s) => ({ stacks: { ...s.stacks, [s.tab]: [...s.stacks[s.tab], { key: name + uid(), name, params }] } })),
      pop: () => set((s) => (s.stacks[s.tab].length > 1 ? { stacks: { ...s.stacks, [s.tab]: s.stacks[s.tab].slice(0, -1) } } : s)),
      switchTab: (t) => set((s) => (s.tab === t ? { stacks: { ...s.stacks, [t]: s.stacks[t].slice(0, 1) } } : { tab: t })),
      popToRoot: (t) => set((s) => { const k = t ?? s.tab; return { tab: k, stacks: { ...s.stacks, [k]: s.stacks[k].slice(0, 1) } } }),

      settings: { reduceMotion: false, reduceTransparency: false, lang: 'zh', seasonTheme: 'auto', appearance: 'system', desktop: 'auto', largeType: false, keepAwake: true },
      setDesktop: (v) => set((s) => ({ settings: { ...s.settings, desktop: v } })),
      setCookSetting: (k, v) => set((s) => ({ settings: { ...s.settings, [k]: v } })),
      ...(emptyData() as any),
      demo: false, demoBackup: null,
      enterDemo: () => set((s) => (s.demo ? s : { ...(demoData() as any), demo: true, demoBackup: pick(s), stacks: { jieqi: [root('J01')], recipes: [root('R01')], cook: [root('K01')], cart: [root('C01')], me: [root('M01')] } })),
      exitDemo: () => set((s) => (!s.demo ? s : { ...(emptyData() as any), ...((s.demoBackup ?? {}) as any), demo: false, demoBackup: null, stacks: { jieqi: [root('J01')], recipes: [root('R01')], cook: [root('K01')], cart: [root('C01')], me: [root('M01')] } })),
      welcomeSeen: false,
      dismissWelcome: () => set({ welcomeSeen: true }),
      hints: [],
      markHint: (k) => set((s) => (s.hints.includes(k) ? s : { hints: [...s.hints, k] })),
      confirmPantry: (ids) => set((s) => { const p = { ...s.pantry }; const t = Date.now(); ids.forEach((id) => { p[id] = t }); return { pantry: p } }),
      forgetPantry: (id) => set((s) => { if (!id) return { pantry: {} }; const p = { ...s.pantry }; delete p[id]; return { pantry: p } }),
      setPlanDay: (date, recipeId) => set((s) => { const p = { ...s.plan }; if (recipeId) p[date] = recipeId; else delete p[date]; return { plan: p } }),
      setPlanAll: (p) => set({ plan: p }),
      clockStart: (id) => set((s) => ({ sessions: s.sessions.map((x) => (x.id === id && !x.runSince ? { ...x, runSince: Date.now(), pausedAt: null } : x)) })),
      clockStop: (id, step) => set((s) => ({ sessions: s.sessions.map((x) => {
        if (x.id !== id || !x.runSince) return x
        const d = Math.max(0, Date.now() - x.runSince), k = String(step ?? x.step)
        return { ...x, runSince: null, activeMs: (x.activeMs ?? 0) + d, stepMs: { ...(x.stepMs ?? {}), [k]: ((x.stepMs ?? {})[k] ?? 0) + d } }
      }) })),
      arrive: (keys) => set((s) => ({ cart: s.cart.map((l) => (keys.includes(l.key) ? { ...l, done: true, ordered: undefined, at: Date.now() } : l)), pantry: { ...s.pantry, ...Object.fromEntries(s.cart.filter((l) => keys.includes(l.key)).map((l) => [l.ing, Date.now()])) } })),
      // Screens in other tabs carry titles built in the old language; return those tabs to their roots.
      setLang: (l) => { applyLanguage(l); set((s) => ({ settings: { ...s.settings, lang: l }, records: localizeRecords(s.records, l), observations: localizeObservations(s.observations, l, SEED_OBS),
        stacks: Object.fromEntries((Object.keys(s.stacks) as Tab[]).map((t) => [t, t === s.tab ? s.stacks[t] : s.stacks[t].slice(0, 1)])) as Record<Tab, Route[]> })) },
      setSetting: (k, v) => set((s) => ({ settings: { ...s.settings, [k]: v } })),
      // Remember the last manual season so switching 依据季节变换 off restores it
      setSeasonTheme: (v) => set((s) => ({ settings: { ...s.settings, seasonTheme: v, ...(v !== 'auto' ? { seasonManual: v } : {}) } })),
      setAppearance: (v) => set((s) => ({ settings: { ...s.settings, appearance: v } })),
      prefs: { city: '杭州', serves: 2, tastes: [], dislikes: [], allergyMode: 'unset', allergies: [], tools: ['炒锅', '汤锅', '蒸锅'],
        cuisines: [], goals: ['多吃蔬菜', '控制油盐', '每周下厨 3 次'], meals: ['午餐', '晚餐'], spice: 1, personalize: true },
      savePrefs: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),

      toggleFavRecipe: (id) => { const adding = !get().favRecipes.includes(id); set((s) => ({ favRecipes: adding ? [id, ...s.favRecipes] : s.favRecipes.filter((x) => x !== id) })); if (adding) guestSyncHint() },
      toggleFavIng: (id) => { const adding = !get().favIngs.includes(id); set((s) => ({ favIngs: adding ? [id, ...s.favIngs] : s.favIngs.filter((x) => x !== id) })); if (adding) guestSyncHint() },
      viewRecipe: (id) => set((s) => ({ recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 8) })),
      setSearchHistory: (h) => set({ searchHistory: h }),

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
      setDone: (keys, done) => set((s) => ({ cart: s.cart.map((l) => (keys.includes(l.key) ? { ...l, done, ordered: undefined, at: Date.now() } : l)),
        pantry: done ? { ...s.pantry, ...Object.fromEntries(s.cart.filter((l) => keys.includes(l.key)).map((l) => [l.ing, Date.now()])) } : s.pantry })),
      removeSource: (key, recipeId) => set((s) => ({ cart: s.cart.map((l) => (l.key === key ? { ...l, sources: l.sources.filter((x) => x.recipeId !== recipeId) } : l)).filter((l) => l.sources.length) })),
      removeLine: (key) => set((s) => ({ cart: s.cart.filter((l) => l.key !== key) })),
      setCart: (c) => set({ cart: c }),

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

      addRecord: (r) => set((s) => (s.records.some((x) => x.id === r.id) ? s : { records: [r, ...s.records] })),
      updateRecord: (id, patch) => set((s) => ({ records: s.records.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      deleteRecord: (id) => { const r = get().records.find((x) => x.id === id); set((s) => ({ records: s.records.filter((x) => x.id !== id) })); return r },
      restoreRecord: (r) => set((s) => ({ records: [...s.records, r].sort((a, b) => (a.date < b.date ? 1 : -1)) })),

      saveObservation: (o) => set((s) => ({ observations: [o, ...s.observations.filter((x) => x.id !== o.id)].sort((a, b) => (a.date < b.date ? 1 : -1)) })),
      deleteObservation: (id) => set((s) => ({ observations: s.observations.filter((x) => x.id !== id) })),

      // v2: open straight onto home as a guest; sign-in is asked for at the first save
      account: { status: 'guest', known: {} },
      localAccounts: [],
      auth: null,
      openAuth: (reason) => set({ auth: { reason } }),
      closeAuth: () => set({ auth: null }),
      signIn: (u) => set((s) => ({ account: { status: 'user', user: u, known: { ...s.account.known, [u.id]: u } } })),
      continueAsGuest: () => set((s) => ({ account: { ...s.account, status: 'guest', user: undefined }, auth: null })),
      signOut: () => set((s) => ({ account: { ...s.account, status: 'guest', user: undefined } })),
      updateUser: (patch) => set((s) => {
        if (!s.account.user) return s
        const u = { ...s.account.user, ...patch }
        return { account: { ...s.account, user: u, known: { ...s.account.known, [u.id]: u } } }
      }),
      addLocalAccount: (a) => set((s) => ({ localAccounts: [...s.localAccounts.filter((x) => x.email !== a.email), a] })),
      setLocalPassword: (email, pwHash) => set((s) => ({ localAccounts: s.localAccounts.map((x) => (x.email === email ? { ...x, pwHash } : x)) })),
      requireAccount: (reason) => { if (get().account.status === 'user') return true; set({ auth: { reason } }); return false },

      heroScrolled: false,
      seenJiaojie: [],
      markJiaojie: (key) => set((s) => (s.seenJiaojie.includes(key) ? s : { seenJiaojie: [...s.seenJiaojie, key].slice(-30) })),
      setHeroScrolled: (v) => { if (get().heroScrolled !== v) set({ heroScrolled: v }) },

      hideTask: (id) => set((s) => (s.hiddenTasks.includes(id) ? s : { hiddenTasks: [...s.hiddenTasks, id].slice(-20) })),
      placeOrder: (items) => {
        const id = 'o-' + uid(), t = stamp()
        const no = 'SX' + t.replace(/\D/g, '').slice(0, 8) + String(Math.floor(Math.random() * 900) + 100)
        const keys = new Set(items.map((x) => x.key))
        set((s) => ({
          orders: [{ id, no, date: t, status: 'ship', addressId: s.currentAddressId, items: items.map(({ ing, qty, unit, price }) => ({ ing, qty, unit, price: Math.round(price * 10) / 10 })), track: [{ t, text: '订单已提交，等待商家发货（模拟）' }] }, ...s.orders],
          // v2: ordered is not the same as in the kitchen — lines wait as 配送中 until they arrive
          cart: s.cart.map((l) => (keys.has(l.key) ? { ...l, ordered: id, done: false } : l)),
        }))
        return id
      },
      setOrder: (id, patch) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)) })),
      confirmReceipt: (id) => set((s) => ({ orders: s.orders.map((o) => (o.id === id && o.status === 'receive' ? { ...o, status: 'review', track: [{ t: stamp(), text: '已确认收货（模拟）' }, ...o.track] } : o)),
        cart: s.cart.map((l) => (l.ordered === id ? { ...l, done: true, ordered: undefined, at: Date.now() } : l)) })),
      submitReview: (id, r) => set((s) => ({ orders: s.orders.map((o) => (o.id === id && o.status === 'review' ? { ...o, status: 'done', review: r } : o)) })),
      cancelOrder: (id) => set((s) => ({ orders: s.orders.map((o) => (o.id === id && o.status === 'ship' ? { ...o, status: 'cancelled', cancelledAt: stamp(), track: [{ t: stamp(), text: '订单已取消（模拟）' }, ...o.track] } : o)) })),
      remindShip: (id) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, remindedAt: stamp(), track: [{ t: stamp(), text: '已提醒商家尽快发货（模拟）' }, ...o.track] } : o)) })),
      applyAfterSale: (a) => { const id = 'as-' + uid(); set((s) => ({ afterSales: [{ ...a, id, status: 'pending', createdAt: stamp(), steps: [{ t: stamp(), text: '已提交申请（模拟），等待商家处理' }] }, ...s.afterSales] })); return id },
      saveAddress: (a) => set((s) => {
        const exists = s.addresses.some((x) => x.id === a.id)
        let list = exists ? s.addresses.map((x) => (x.id === a.id ? a : x)) : [...s.addresses, a]
        if (a.isDefault || !list.some((x) => x.isDefault)) list = list.map((x) => ({ ...x, isDefault: x.id === a.id }))
        return { addresses: list, currentAddressId: exists ? s.currentAddressId : a.id }
      }),
      deleteAddress: (id) => set((s) => {
        let list = s.addresses.filter((x) => x.id !== id)
        if (list.length && !list.some((x) => x.isDefault)) list = list.map((x, i) => ({ ...x, isDefault: i === 0 }))
        return { addresses: list, currentAddressId: s.currentAddressId === id ? (list.find((x) => x.isDefault)?.id ?? '') : s.currentAddressId }
      }),
      setDefaultAddress: (id) => set((s) => ({ addresses: s.addresses.map((x) => ({ ...x, isDefault: x.id === id })) })),
      selectAddress: (id) => set({ currentAddressId: id }),
      sendChat: (text, orderId) => {
        const me: ChatMsg = { id: uid(), from: 'me', text, t: stamp(), orderId }
        const reply = CS_REPLIES.find(([re]) => re.test(text))?.[1] ?? CS_FALLBACK
        set((s) => ({ chat: [...s.chat, me] }))
        window.setTimeout(() => set((s) => ({ chat: [...s.chat, { id: uid(), from: 'cs', text: reply, t: stamp() }] })), 700)
      },
      joinActivity: (id) => set((s) => ({ activities: { ...s.activities, [id]: { joined: true, checkins: s.activities[id]?.checkins ?? [] } } })),
      checkIn: (id, day) => set((s) => { const a = s.activities[id] ?? { joined: true, checkins: [] }; return a.checkins.includes(day) ? s : { activities: { ...s.activities, [id]: { joined: true, checkins: [...a.checkins, day] } } } }),
      addComplaint: (c) => set((s) => ({ complaints: [{ ...c, id: 'cp-' + uid(), at: stamp(), status: '已记录（本地）' }, ...s.complaints] })),
      sheet: null,
      openSheet: (sheet) => set({ sheet }),
      toast: null,
      showToast: (t) => set({ toast: { ...t, id: uid() } }),
      clearToast: () => set({ toast: null }),
    }),
    {
      // v2 keeps its own saved data, so trying v2 never touches what v1 stored on this device
      name: 'shixu-shiyang-v2',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      migrate: (persisted) => persisted as any, // v0 → v1: same shape; restored navigation is sanitised in merge
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>
        const merged = { ...current, ...p, settings: { ...current.settings, ...(p.settings ?? {}) }, prefs: { ...current.prefs, ...(p.prefs ?? {}) }, account: { ...current.account, ...(p.account ?? {}) } } as State
        if (!['new', 'guest', 'user'].includes(merged.account.status) || (merged.account.status === 'user' && !merged.account.user)) merged.account = { status: 'guest', known: merged.account.known ?? {} }
        if (merged.account.status === 'new') merged.account = { ...merged.account, status: 'guest' }
        if (!Array.isArray(merged.localAccounts)) merged.localAccounts = []
        merged.stacks = sanitizeStacks(p.stacks, current.stacks)
        if (!(['jieqi', 'recipes', 'cook', 'cart', 'me'] as Tab[]).includes(merged.tab)) merged.tab = 'jieqi'
        return merged
      },
      partialize: (s) => {
        const { toast, sheet, auth, heroScrolled, ...rest } = s
        return Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== 'function')) as any
      },
    },
  ),
)

/** Guests can favourite on this device; remind them (once per session) that signing in keeps favourites in sync. */
let hinted = false
function guestSyncHint() {
  const s = useApp.getState()
  if (s.account.status === 'user' || hinted) return
  hinted = true
  s.showToast({ msg: t('已收藏到本机，登录后可同步'), action: { label: t('登录'), run: () => useApp.getState().openAuth(t('同步收藏')) } })
}

export const nav = () => useApp.getState()
export const recipeOf = (id: string) => RECIPE[id]
