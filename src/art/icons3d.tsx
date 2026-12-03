import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * V2 icon system: lightweight soft-skeuomorphic SVG icons (48 × 48).
 * One light source (top-left), a soft contact shadow, limited two-stop gradients, rounded silhouettes and a
 * white highlight on each main surface. Natural colours: soft green, pale yellow, warm orange, muted pink, soft blue.
 * Shared by the six 节气 shortcuts and the ten 食谱 categories (similar functions reuse the same icon).
 */
export type Icon3DName = 'basket' | 'pan' | 'stewpot' | 'pudding' | 'calendar' | 'book' | 'plate' | 'soup' | 'wok' | 'steamer' | 'salad' | 'rice' | 'light'

type G = (id: (s: string) => string) => React.ReactNode
const grad = (id: string, a: string, b: string, vertical = true) => (
  <linearGradient id={id} x1="0" y1="0" x2={vertical ? '0' : '1'} y2={vertical ? '1' : '0'}><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
)
const shadow = (w = 30, y = 43) => <ellipse cx="24" cy={y} rx={w / 2} ry="2.6" fill="#3B2A10" opacity=".14" />
const hi = (d: string, o = 0.55) => <path d={d} fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity={o} />

const DRAW: Record<Icon3DName, G> = {
  // 时令食材: woven basket with greens and a carrot
  basket: (id) => (<>
    <defs>{grad(id('b'), '#F3C987', '#D99A4E')}{grad(id('l'), '#9FD98A', '#5FA963')}{grad(id('c'), '#FFB066', '#EF7D3A')}</defs>
    {shadow(32)}
    <path d="M14 22c1-8 5-13 10-13s9 5 10 13" fill="none" stroke="#C98A42" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M17 20c-2-5 1-9 5-9 1 4-1 7-5 9z" fill={`url(#${id('l')})`} />
    <path d="M23 19c0-6 3-9 7-9 0 5-3 8-7 9z" fill={`url(#${id('l')})`} />
    <path d="M28 21l7-9c1 0 2 1 2 2l-6 8z" fill={`url(#${id('c')})`} />
    <path d="M9 21h30l-3 17a4 4 0 0 1-4 3H16a4 4 0 0 1-4-3z" fill={`url(#${id('b')})`} />
    <path d="M12 27h24M13 33h22" stroke="#B87A35" strokeWidth="1.3" opacity=".55" />
    <rect x="8" y="19" width="32" height="4.5" rx="2.25" fill="#E6AE63" />
    {hi('M12 20.8h14')}
  </>),
  // 快手: frying pan with an egg and motion lines
  pan: (id) => (<>
    <defs>{grad(id('p'), '#5B6170', '#2E323C')}{grad(id('h'), '#C68E5A', '#9A6536')}</defs>
    {shadow(28, 42)}
    <path d="M5 13h6M3 18h6M6 23h4" stroke="#F3B53F" strokeWidth="2" strokeLinecap="round" opacity=".8" />
    <rect x="31" y="27" width="14" height="5" rx="2.5" transform="rotate(-18 31 27)" fill={`url(#${id('h')})`} />
    <ellipse cx="22" cy="28" rx="14" ry="11" fill={`url(#${id('p')})`} />
    <ellipse cx="22" cy="26.5" rx="11" ry="8.2" fill="#454B57" />
    <path d="M14 27c0-4 4-7 8-6 5 0 7 3 6 6-1 3-5 4-8 3-3 0-6-1-6-3z" fill="#FFFDF6" />
    <circle cx="21.5" cy="26" r="3.4" fill="#F6B73C" /><circle cx="20.4" cy="24.9" r="1" fill="#FFE29A" />
    {hi('M12 22c2-3 5-5 9-5', 0.35)}
  </>),
  // 汤炖 / 炖煮: clay stew pot with lid and soft steam
  stewpot: (id) => (<>
    <defs>{grad(id('p'), '#E9906A', '#B9583A')}{grad(id('l'), '#F0A47E', '#C9694A')}</defs>
    {shadow(30)}
    <path d="M18 9c-2 2 2 3 0 6M24 7c-2 2 2 3 0 6M30 9c-2 2 2 3 0 6" fill="none" stroke="#B9C6D8" strokeWidth="1.8" strokeLinecap="round" opacity=".9" />
    <path d="M8 26h32v4c0 6-6 11-16 11S8 36 8 30z" fill={`url(#${id('p')})`} />
    <rect x="4.5" y="26" width="5" height="3.4" rx="1.7" fill="#B9583A" /><rect x="38.5" y="26" width="5" height="3.4" rx="1.7" fill="#B9583A" />
    <path d="M9 24c0-4 7-7 15-7s15 3 15 7z" fill={`url(#${id('l')})`} />
    <rect x="21" y="14.5" width="6" height="3.5" rx="1.75" fill="#9E4A30" />
    {hi('M12 22c3-2 7-3 12-3', 0.6)}{hi('M11 31c1 3 4 5 8 6', 0.35)}
  </>),
  // 甜品: caramel pudding with a cherry on a plate
  pudding: (id) => (<>
    <defs>{grad(id('c'), '#FFE7A8', '#F4C163')}{grad(id('t'), '#C9783D', '#8F4B22')}</defs>
    {shadow(30)}
    <ellipse cx="24" cy="38" rx="16" ry="4.2" fill="#F4EEF6" /><ellipse cx="24" cy="37.4" rx="13" ry="2.8" fill="#E7DDEA" />
    <path d="M13 37l3-17h16l3 17z" fill={`url(#${id('c')})`} />
    <path d="M16 20c0-2 3-3 8-3s8 1 8 3l.6 3.5c-2 1.5-4 0-5.4 1.5-1.5 1.6-3.4 1.6-4.8 0-1.4-1.5-3.6.2-5.6-1z" fill={`url(#${id('t')})`} />
    <circle cx="26.5" cy="14.5" r="3.4" fill="#E86A7E" /><circle cx="25.3" cy="13.4" r="1" fill="#FFC1CB" />
    <path d="M27 11c1-2 3-3 5-3" stroke="#6E9A4A" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    {hi('M17.5 27v7', 0.6)}
  </>),
  // 日历: layered calendar pages with a sprout
  calendar: (id) => (<>
    <defs>{grad(id('p'), '#FFFFFF', '#EEF2F7')}{grad(id('t'), '#F48A7A', '#D9594C')}</defs>
    {shadow(30)}
    <rect x="11" y="13" width="30" height="27" rx="5" fill="#DCE3EC" transform="rotate(6 26 26)" />
    <rect x="8" y="12" width="30" height="29" rx="5.5" fill={`url(#${id('p')})`} />
    <path d="M8 17.5a5.5 5.5 0 0 1 5.5-5.5h19a5.5 5.5 0 0 1 5.5 5.5V20H8z" fill={`url(#${id('t')})`} />
    <rect x="14" y="8.5" width="3" height="7" rx="1.5" fill="#8A93A3" /><rect x="29" y="8.5" width="3" height="7" rx="1.5" fill="#8A93A3" />
    <path d="M15 26h3M21.5 26h3M28 26h3M15 32h3M21.5 32h3" stroke="#B5C0CF" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M30.5 36c0-3 1.5-5 4-5.5M30.5 36c-.2-2.6-2-4-4-4.2" stroke="#5FA963" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <ellipse cx="35" cy="30.4" rx="2.6" ry="1.6" fill="#8FD07E" transform="rotate(-30 35 30.4)" />
    {hi('M11 18h10', 0.6)}
  </>),
  // 故事: a slightly open book
  book: (id) => (<>
    <defs>{grad(id('l'), '#FFFDF7', '#EFE6D3', false)}{grad(id('r'), '#EFE6D3', '#FFFDF7', false)}{grad(id('c'), '#8FB6E8', '#5E86C4')}</defs>
    {shadow(34)}
    <path d="M5 15c7-2 13-1 19 3v22c-6-4-12-5-19-3z" fill={`url(#${id('c')})`} />
    <path d="M43 15c-7-2-13-1-19 3v22c6-4 12-5 19-3z" fill={`url(#${id('c')})`} />
    <path d="M7 13.5c6-1.5 12-.5 17 3.5v21c-5-3.6-11-4.6-17-3.4z" fill={`url(#${id('l')})`} />
    <path d="M41 13.5c-6-1.5-12-.5-17 3.5v21c5-3.6 11-4.6 17-3.4z" fill={`url(#${id('r')})`} />
    <path d="M11 20c3-.5 6 0 9 1.5M11 25c3-.5 6 0 9 1.5M28 21.5c3-1.5 6-2 9-1.5M28 26.5c3-1.5 6-2 9-1.5" stroke="#C9BBA0" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M33 11v9l2.5-2 2.5 2v-9.6" fill="#E86A7E" />
  </>),
  // 全部: a plate with a combination of foods
  plate: (id) => (<>
    <defs>{grad(id('p'), '#FFFFFF', '#E9EEF4')}</defs>
    {shadow(34)}
    <ellipse cx="24" cy="27" rx="18" ry="13" fill={`url(#${id('p')})`} />
    <ellipse cx="24" cy="26.4" rx="13.5" ry="9.4" fill="#F5F7FA" stroke="#DDE4EC" strokeWidth=".8" />
    <circle cx="18.5" cy="24.5" r="5" fill="#F5D77A" /><circle cx="17.3" cy="23.4" r="1.4" fill="#FFF1BD" />
    <path d="M24 22c3-3 8-2 9 1-3 1-6 1-9-1z" fill="#7CC27A" /><path d="M24 22c1 2 4 3 9 1" stroke="#4E9A55" strokeWidth=".8" fill="none" />
    <ellipse cx="28" cy="29.5" rx="4.6" ry="3.2" fill="#EF8F62" /><ellipse cx="26.8" cy="28.6" rx="1.4" ry=".8" fill="#FFC6A6" />
    {hi('M10 23c2-5 7-8 13-9', 0.8)}
  </>),
  // 汤羹: a bowl of soup with steam
  soup: (id) => (<>
    <defs>{grad(id('b'), '#9BC3EE', '#5F8FD0')}{grad(id('s'), '#FFE2A0', '#F2B65A')}</defs>
    {shadow(30)}
    <path d="M19 9c-2 2 2 3 0 6M25 8c-2 2 2 3 0 6M31 9c-2 2 2 3 0 6" fill="none" stroke="#B9C6D8" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M7 22h34c0 10-8 18-17 18S7 32 7 22z" fill={`url(#${id('b')})`} />
    <ellipse cx="24" cy="22" rx="17" ry="4.4" fill="#D8E7F8" />
    <ellipse cx="24" cy="22.4" rx="14.5" ry="3.3" fill={`url(#${id('s')})`} />
    <circle cx="19" cy="22" r="1.4" fill="#6BB36B" /><circle cx="27" cy="22.8" r="1.2" fill="#E86A55" /><circle cx="23" cy="21.6" r="1" fill="#6BB36B" />
    <rect x="20" y="39.5" width="8" height="2.6" rx="1.3" fill="#5F8FD0" />
    {hi('M11 27c1 4 4 7 8 8', 0.5)}
  </>),
  // 炒菜: a wok with greens and peppers
  wok: (id) => (<>
    <defs>{grad(id('w'), '#5B6170', '#2E323C')}{grad(id('g'), '#9FD98A', '#5FA963')}</defs>
    {shadow(32)}
    <path d="M20 12c2-3 5-3 6-1M27 10c2-2 4-1 5 1" stroke="#F3B53F" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity=".8" />
    <rect x="1.5" y="22" width="9" height="3.6" rx="1.8" fill="#9A6536" />
    <path d="M9 22h32c0 9-7 16-16 16S9 31 9 22z" fill={`url(#${id('w')})`} />
    <path d="M14 22c2-4 6-6 10-5 4-2 9 0 11 5z" fill={`url(#${id('g')})`} />
    <ellipse cx="20" cy="19.5" rx="2.6" ry="1.4" fill="#EF6B4F" transform="rotate(-20 20 19.5)" /><ellipse cx="29" cy="19" rx="2.4" ry="1.3" fill="#F5C644" transform="rotate(25 29 19)" />
    <rect x="37.5" y="20.5" width="4" height="3.4" rx="1.7" fill="#2E323C" />
    {hi('M13 27c2 4 5 6 9 7', 0.35)}
  </>),
  // 蒸菜: a bamboo steamer with lid
  steamer: (id) => (<>
    <defs>{grad(id('s'), '#F1D49A', '#D3A55A')}{grad(id('l'), '#F6DFAE', '#DDB370')}</defs>
    {shadow(32)}
    <path d="M18 8c-2 2 2 3 0 6M24 7c-2 2 2 3 0 6M30 8c-2 2 2 3 0 6" fill="none" stroke="#B9C6D8" strokeWidth="1.8" strokeLinecap="round" />
    <rect x="7" y="28" width="34" height="11" rx="4" fill={`url(#${id('s')})`} />
    <path d="M7 32.5h34M7 35.5h34" stroke="#B98A43" strokeWidth="1" opacity=".55" />
    <path d="M8 27c0-6 7-10 16-10s16 4 16 10z" fill={`url(#${id('l')})`} />
    <path d="M14 26c1-4 5-6 10-6M24 17v10M18 18.5l2 8.5M30 18.5l-2 8.5" stroke="#C49650" strokeWidth=".9" opacity=".6" fill="none" />
    <rect x="6" y="26" width="36" height="3.4" rx="1.7" fill="#C49650" />
    {hi('M12 24c2-3 6-5 11-5.5', 0.7)}
  </>),
  // 凉拌沙拉: a salad bowl with greens and tomato
  salad: (id) => (<>
    <defs>{grad(id('b'), '#FFFFFF', '#E7EDF3')}{grad(id('g'), '#B5E39C', '#62AE62')}</defs>
    {shadow(32)}
    <path d="M12 22c-1-6 4-10 9-8 2-5 9-5 11 0 5-1 8 4 6 8z" fill={`url(#${id('g')})`} />
    <path d="M17 18c2 1 3 3 3 4M27 15c0 3-1 5-2 7M33 18c-1 1-2 3-2 4" stroke="#4E9A55" strokeWidth="1" fill="none" />
    <circle cx="20" cy="20" r="3" fill="#EF6B4F" /><circle cx="19" cy="19" r=".9" fill="#FFB3A3" />
    <circle cx="30" cy="20.5" r="2.4" fill="#F5C644" />
    <path d="M7 22h34c0 10-8 18-17 18S7 32 7 22z" fill={`url(#${id('b')})`} />
    <path d="M7 22h34" stroke="#DDE4EC" strokeWidth="1" />
    {hi('M11 27c1 4 4 7 8 8', 0.9)}
  </>),
  // 主食: a rice bowl with chopsticks
  rice: (id) => (<>
    <defs>{grad(id('b'), '#F4A9B8', '#D97A90')}</defs>
    {shadow(30)}
    <path d="M27 6l11 18M31 5l9 18" stroke="#B5814B" strokeWidth="2" strokeLinecap="round" />
    <path d="M9 21c1-6 7-9 15-9s14 3 15 9z" fill="#FFFFFF" />
    <path d="M14 18h.01M19 16h.01M24 15h.01M29 16h.01M34 18h.01M17 20h.01M26 19h.01M31 20h.01" stroke="#E5E2DA" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M7 21h34c0 10-8 18-17 18S7 31 7 21z" fill={`url(#${id('b')})`} />
    <path d="M12 28c4 2 8 3 12 3s8-1 12-3" stroke="#fff" strokeWidth="1.4" opacity=".55" fill="none" />
    <rect x="20" y="38.5" width="8" height="2.6" rx="1.3" fill="#D97A90" />
    {hi('M10 26c1 3 3 6 6 7.5', 0.6)}
  </>),
  // 轻食: a healthy plate with avocado and egg
  light: (id) => (<>
    <defs>{grad(id('p'), '#FFFFFF', '#E9EEF4')}{grad(id('a'), '#C6E59A', '#86C066')}</defs>
    {shadow(34)}
    <ellipse cx="24" cy="27" rx="18" ry="13" fill={`url(#${id('p')})`} />
    <path d="M14 30c-3-5 0-11 5-11s7 6 5 11c-2 4-8 4-10 0z" fill="#4E8A3E" /><path d="M15 29.5c-2-4 0-8.5 4-8.5s5.6 4.6 4 8.5c-1.6 3-6.4 3-8 0z" fill={`url(#${id('a')})`} />
    <circle cx="19" cy="27.5" r="2.6" fill="#A0703C" />
    <ellipse cx="31" cy="24" rx="6" ry="4.6" fill="#FFFDF6" /><circle cx="31" cy="24" r="2.4" fill="#F6B73C" />
    <circle cx="30" cy="32" r="2" fill="#EF6B4F" /><circle cx="34" cy="31" r="1.6" fill="#EF6B4F" />
    {hi('M10 23c2-5 7-8 13-9', 0.8)}
  </>),
}

export function Icon3D({ name, size = 32, className }: { name: Icon3DName; size?: number; className?: string }) {
  const uid = React.useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden className={cn('shrink-0', className)}>
      {DRAW[name]((s) => `${s}${uid}`)}
    </svg>
  )
}
