import * as React from 'react'

/** Shopping-service icons in the same soft-surface style as the V2 icon system (36 × 36). */
type N = 'chat' | 'box' | 'truck' | 'star' | 'refund'
export function ServiceIcon({ name, size = 32 }: { name: N; size?: number }) {
  const u = React.useId().replace(/:/g, '')
  const g = (id: string, a: string, b: string) => <linearGradient id={id + u} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
  const f = (id: string) => `url(#${id}${u})`
  const shadow = <ellipse cx="18" cy="32.5" rx="11" ry="1.8" fill="#3B2A10" opacity=".12" />
  const body: Record<N, React.ReactNode> = {
    chat: (<><defs>{g('a', '#9BC3EE', '#5F8FD0')}</defs>{shadow}
      <path d="M6 9a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5h-9l-6 5v-5H11a5 5 0 0 1-5-5z" fill={f('a')} />
      <circle cx="13" cy="14" r="1.7" fill="#fff" /><circle cx="18" cy="14" r="1.7" fill="#fff" /><circle cx="23" cy="14" r="1.7" fill="#fff" />
      <path d="M9 7.5h8" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity=".6" /></>),
    box: (<><defs>{g('a', '#F3C987', '#D99A4E')}{g('b', '#F8D9A6', '#E8B46C')}</defs>{shadow}
      <path d="M5 12l13-6 13 6v14l-13 5-13-5z" fill={f('a')} /><path d="M5 12l13 5 13-5-13-6z" fill={f('b')} />
      <path d="M18 17v14" stroke="#B87A35" strokeWidth="1" opacity=".5" /><path d="M11 9l13 5.5v4" stroke="#C98A42" strokeWidth="2" fill="none" />
      <path d="M8 12.5l9 3.5" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity=".5" /></>),
    truck: (<><defs>{g('a', '#A8DAB5', '#5FA963')}{g('b', '#FFFFFF', '#E7EDF3')}</defs>{shadow}
      <rect x="3" y="9" width="18" height="15" rx="3" fill={f('a')} /><path d="M21 13h6l5 6v5h-11z" fill={f('b')} />
      <path d="M23 15h3.5l3 4H23z" fill="#9BC3EE" /><circle cx="10" cy="26" r="3.3" fill="#3B3F4A" /><circle cx="10" cy="26" r="1.3" fill="#C9CED8" />
      <circle cx="26" cy="26" r="3.3" fill="#3B3F4A" /><circle cx="26" cy="26" r="1.3" fill="#C9CED8" /><path d="M6 12h9" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity=".6" /></>),
    star: (<><defs>{g('a', '#FFE08A', '#F2B43C')}</defs>{shadow}
      <path d="M18 4l4 8.6 9.4 1.1-7 6.4 1.9 9.3L18 24.8l-8.3 4.6 1.9-9.3-7-6.4L14 12.6z" fill={f('a')} strokeLinejoin="round" />
      <path d="M14.5 13.5L18 6.5" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity=".7" /></>),
    refund: (<><defs>{g('a', '#F4A9B8', '#D97A90')}</defs>{shadow}
      <circle cx="18" cy="17" r="12" fill={f('a')} /><path d="M13 13.5h7a4 4 0 0 1 0 8h-6" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M15.5 10.5L12.5 13.5l3 3" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 10c1.5-2 3.5-3.4 6-3.8" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" opacity=".55" /></>),
  }
  return <svg viewBox="0 0 36 36" width={size} height={size} aria-hidden>{body[name]}</svg>
}
