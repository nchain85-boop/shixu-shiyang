/** Swaps content data between Chinese and English in place. The first call snapshots the Chinese originals. */
import { TERMS, CUSTOMS, SEASON_LABEL } from '@/data/terms'
import { INGREDIENTS, GROUP_LABEL, DETAILS } from '@/data/ingredients'
import { NEW_INGREDIENTS, SOURCE, STORY as ING_STORY, SUBS, BAD, SERVING, STORE_FIX } from '@/data/ing-content-2'
import { RECIPES, RECIPE, TECHNIQUES, CATS, CUISINES, CAT_LABEL, CUISINE_LABEL, DIFF } from '@/data/recipes'
import { STORY } from '@/data/misc'
import { RECORDS } from '@/data/records'
import { EN_RECIPES, EN_TECH } from './en-recipes'
import { EN_TERMS, EN_CUSTOMS, EN_STORY, EN_INGS, EN_RECORDS, EN_OBS } from './en-content'
import type { Lang } from '@/lib/i18n'
import type { CookRecord } from '@/data/records'
import type { Observation } from '@/store/app'

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x))
let ZH: any = null
function snapshot() {
  if (ZH) return
  ZH = {
    terms: clone(TERMS), customs: clone(CUSTOMS), season: clone(SEASON_LABEL), ings: clone(INGREDIENTS), group: clone(GROUP_LABEL),
    recipes: clone(RECIPES.map((r) => ({ id: r.id, name: r.name, desc: r.desc, reason: r.reason, ings: r.ings.map((x) => x.note), steps: r.steps.map((s) => ({ t: s.t, d: s.d, cue: s.cue, safety: s.safety, phase: s.phase })) }))),
    tech: clone(TECHNIQUES), cats: clone(CATS), cuisines: clone(CUISINES), diff: [...DIFF], story: clone(STORY),
  }
}
const PHASE: Record<string, string> = { 准备: 'Prep', 烹饪: 'Cook', 收尾: 'Finish' }
const SEASON_EN: Record<string, string> = { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' }
const GROUP_EN: Record<string, string> = { veg: 'Vegetables', fruit: 'Fruit', protein: 'Meat & eggs', soy: 'Eggs & soy', staple: 'Staples', season: 'Pantry' }
const CAT_EN: Record<string, string> = { soup: 'Soups', braise: 'Braised', stirfry: 'Stir-fries', steam: 'Steamed', salad: 'Salads', main: 'Mains', light: 'Light meals', dessert: 'Desserts' }
const CUI_EN: Record<string, [string, string]> = {
  zhe: ['Zhejiang', 'Hangzhou · fresh, delicate'], yue: ['Cantonese', 'Natural, light'], lu: ['Shandong', 'Savory, rich'], chuan: ['Sichuan', 'Numbing, spicy'],
  yu: ['Henan', 'Balanced flavors'], hui: ['Anhui', 'Hearty, slow-cooked'], xiang: ['Hunan', 'Hot and fresh'], west: ['Western', 'Light meals, baking'], home: ['Home-style', 'Quick, comforting'],
}

export function applyContentLang(lang: Lang) {
  snapshot()
  const en = lang === 'en'
  for (const id of Object.keys(TERMS) as (keyof typeof TERMS)[]) {
    const z = ZH.terms[id], e = EN_TERMS[id], T = TERMS[id]
    T.name = en ? e.name : z.name; T.hint = en ? e.hint : z.hint; T.intro = en ? e.intro : z.intro; T.pentads = en ? e.pentads : z.pentads; T.advice = en ? e.advice : z.advice
  }
  for (const c of Object.keys(CUSTOMS)) CUSTOMS[c] = en ? EN_CUSTOMS[c] : ZH.customs[c]
  for (const k of Object.keys(SEASON_LABEL) as (keyof typeof SEASON_LABEL)[]) SEASON_LABEL[k] = en ? SEASON_EN[k] : ZH.season[k]
  for (const k of Object.keys(GROUP_LABEL) as (keyof typeof GROUP_LABEL)[]) GROUP_LABEL[k] = en ? GROUP_EN[k] : ZH.group[k]
  for (const [id, i] of Object.entries(INGREDIENTS)) {
    const nw = NEW_INGREDIENTS.find((x) => x.id === id)
    const z = ZH.ings[id], e = EN_INGS[id] ?? (nw ? { n: nw.en.n, o: nw.en.o } : { n: z.name })
    i.name = en ? e.n : z.name
    i.alias = en ? (z.alias ? e.a : undefined) : z.alias
    i.origin = en ? (z.origin ? e.o ?? SOURCE[id]?.[2] : undefined) : z.origin
    i.story = en ? ING_STORY[id]?.[1] : z.story; i.sub = en ? SUBS[id]?.[1] : z.sub; i.bad = en ? BAD[id]?.[1] : z.bad
    i.serving = z.serving ? { g: z.serving.g, label: en ? SERVING[id][2] : z.serving.label } : undefined
    const d = DETAILS[id]
    i.pick = en ? (z.pick ? e.p ?? d?.pick?.map((x) => x[1]) : undefined) : z.pick
    if (z.store) i.store = z.store.map((s: any, k: number) => ({ way: s.way, text: en ? STORE_FIX[id]?.[s.way]?.[1] ?? e.s?.[k] ?? d?.store?.[k]?.[2] ?? s.text : s.text }))
    i.eat = en ? (z.eat ? e.e ?? d?.eat?.[1] : undefined) : z.eat
    i.pair = en ? (z.pair ? e.r ?? d?.pair?.[1] : undefined) : z.pair
    i.prep = en ? d?.prep.map((x) => x[1]) : z.prep
  }
  RECIPES.forEach((r, k) => {
    const z = ZH.recipes[k], e = EN_RECIPES[r.id]
    r.name = en ? e.n : z.name; r.desc = en ? e.d : z.desc; r.reason = en ? (z.reason ? e.r : undefined) : z.reason
    r.ings.forEach((x, j) => { x.note = en ? (z.ings[j] ? e.notes?.[x.id] : undefined) : z.ings[j] })
    r.steps.forEach((s, j) => {
      const zs = z.steps[j], es = e.s[j]
      s.t = en ? es[0] : zs.t; s.d = en ? es[1] : zs.d
      s.cue = zs.cue ? (en ? es[2] : zs.cue) : undefined
      s.safety = zs.safety ? (en ? es[3] : zs.safety) : undefined
      s.phase = zs.phase ? (en ? PHASE[zs.phase] : zs.phase) : undefined
    })
  })
  for (const [id, T] of Object.entries(TECHNIQUES)) Object.assign(T, en ? { ...EN_TECH[id] } : { name: ZH.tech[id].name, tag: ZH.tech[id].tag, demo: ZH.tech[id].demo, cue: ZH.tech[id].cue, mistakes: ZH.tech[id].mistakes })
  CATS.forEach((c, k) => { c.label = en ? CAT_EN[c.id] : ZH.cats[k].label; CAT_LABEL[c.id] = c.label })
  CUISINES.forEach((c, k) => { c.label = en ? CUI_EN[c.id][0] : ZH.cuisines[k].label; c.sub = en ? CUI_EN[c.id][1] : ZH.cuisines[k].sub; CUISINE_LABEL[c.id] = c.label })
  ;(en ? ['', 'Easy', 'Medium', 'Advanced'] : ZH.diff).forEach((d: string, k: number) => (DIFF[k] = d))
  const s = ZH.story
  Object.assign(STORY, en ? { title: EN_STORY.title, category: EN_STORY.category, source: EN_STORY.source, term: 'Minor Snow', region: 'Hangzhou' } : { title: s.title, category: s.category, source: s.source, term: s.term, region: s.region })
  STORY.scenes.forEach((sc, k) => Object.assign(sc, en ? EN_STORY.scenes[k] : { quote: s.scenes[k].quote, text: s.scenes[k].text, alt: s.scenes[k].alt }))
}

/** Seeded records and observations follow the language unless the user has edited them. */
export function localizeRecords(records: CookRecord[], lang: Lang): CookRecord[] {
  const en = lang === 'en'
  return records.map((r) => {
    const seed = RECORDS.find((x) => x.id === r.id), e = EN_RECORDS[r.id]
    const zhName = ZH.recipes.find((x: any) => x.id === r.recipeId)?.name, enName = EN_RECIPES[r.recipeId]?.n
    let name = r.name
    if (seed && e?.name && (r.name === seed.name || r.name === e.name)) name = en ? e.name : seed.name
    else if (r.name === zhName || r.name === enName) name = RECIPE[r.recipeId].name
    let note = r.note
    if (seed?.note && e?.note && (r.note === seed.note || r.note === e.note)) note = en ? e.note : seed.note
    return { ...r, name, note }
  })
}
const OBS_ZH: Record<string, { title: string; text: string }> = {}
export function localizeObservations(obs: Observation[], lang: Lang, zhSeed: Observation[]): Observation[] {
  zhSeed.forEach((o) => (OBS_ZH[o.id] = { title: o.title, text: o.text }))
  return obs.map((o) => {
    const z = OBS_ZH[o.id], e = EN_OBS[o.id]
    if (!z || !e || !((o.title === z.title && o.text === z.text) || (o.title === e.title && o.text === e.text))) return o
    return { ...o, ...(lang === 'en' ? e : z) }
  })
}

/** Chinese name of a term regardless of the current language (records store the Chinese value). */
export function termNameZh(id: keyof typeof TERMS): string { snapshot(); return ZH.terms[id]?.name ?? TERMS[id].name }
