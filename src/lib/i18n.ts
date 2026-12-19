/**
 * i18n for 时序食养 / Seasonal Table.
 * - UI strings: written in Chinese in the source and wrapped as t('中文') / tf('第 {0} 步', n).
 *   English lives in `src/i18n/en.ts`, keyed by the Chinese text.
 * - Content (recipes, terms, ingredients…): swapped in place by `applyContentLang()`.
 * Changing the language remounts the app (App is keyed by language), so a module-level value is enough.
 */
import * as React from 'react'
import { EN } from '@/i18n/en'

export type Lang = 'zh' | 'en'
let lang: Lang = 'zh'
export const getLang = () => lang
export const isEn = () => lang === 'en'
export function setLangValue(l: Lang) {
  lang = l
  try { document.documentElement.lang = l === 'en' ? 'en' : 'zh-CN'; document.title = l === 'en' ? 'Seasonal Table' : '时序食养' } catch { /* SSR */ }
}

const missing = new Set<string>()
function lookup(zh: string): string {
  if (lang === 'zh') return zh
  const en = EN[zh]
  if (en === undefined) {
    if (import.meta.env.DEV && !missing.has(zh)) { missing.add(zh); console.warn('[i18n] missing:', JSON.stringify(zh)) }
    return zh
  }
  return en
}

/** Translate a fixed UI string or a known value token (tool, taste, city, unit…). */
export const t = (zh: string): string => lookup(zh)

/** Translate a template with {0}, {1}… placeholders. Returns a string, or nodes when an arg is a React element. */
export function tf(key: string, ...args: React.ReactNode[]): any {
  const tpl = lookup(key)
  const parts = tpl.split(/\{(\d+)\}/)
  if (args.every((a) => a === null || a === undefined || typeof a === 'string' || typeof a === 'number' || typeof a === 'boolean')) {
    const out = parts.map((p, i) => (i % 2 ? fmtArg(args[+p]) : p)).join('')
    // v2 · F18: English singular for a count of one ("1 servings" → "1 serving")
    return lang === 'en' ? out.replace(/(^|[^\d.])1 (serving|item|dish|step|record|allerg|time|day|ingredient)(s|ies)\b/g, (_m, a, w, s) => a + '1 ' + w + (s === 'ies' ? 'y' : '')) : out
  }
  return parts.map((p, i) => (i % 2 ? React.createElement(React.Fragment, { key: i }, args[+p] as any) : p))
}
const fmtArg = (a: unknown) => (a === null || a === undefined || a === false || a === true ? '' : String(a))

/** Display form of a unit. */
export const unitLabel = (u: string) => (lang === 'zh' ? u : EN['unit:' + u] ?? u)

/** Month/day formatters that follow the language. */
export const mdLong = (m: number, d: number) => (lang === 'zh' ? `${m} 月 ${d} 日` : `${MONTHS[m - 1]} ${d}`)
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const missingKeys = () => [...missing]
export { t as tr, tf as trf }

/** List separator and translated joins. */
export const sep = () => (lang === 'en' ? ', ' : '、')
export const comma = () => (lang === 'en' ? ', ' : '，')
export const joinT = (arr: string[]) => arr.map((x) => lookup(x)).join(sep())
/** Like t(), but for text that may be user-entered or already translated: no missing-key warning. */
export const tSoft = (s: string) => (lang === 'zh' ? s : EN[s] ?? s)
