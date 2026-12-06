import { TERMS } from '@/data/terms'

/** A solar term shown as a seal: its two-character name in the serif face (both characters, since 小雪/大雪 etc. share the second) on night blue (replaces the emoji term icons). */
/** The seal always carries the two Chinese characters (it is decorative and aria-hidden; the visible label next to it is translated). */
const ZH: Record<string, string> = { lichun: '立春', yushui: '雨水', jingzhe: '惊蛰', chunfen: '春分', qingming: '清明', guyu: '谷雨', lixia: '立夏', xiaoman: '小满', mangzhong: '芒种', xiazhi: '夏至', xiaoshu: '小暑', dashu: '大暑', liqiu: '立秋', chushu: '处暑', bailu: '白露', qiufen: '秋分', hanlu: '寒露', shuangjiang: '霜降', lidong: '立冬', xiaoxue: '小雪', daxue: '大雪', dongzhi: '冬至', xiaohan: '小寒', dahan: '大寒' }

export function TermSeal({ id, size = 44, onDark }: { id: string; size?: number; onDark?: boolean }) {
  const name = ZH[id] ?? TERMS[id as keyof typeof TERMS]?.name ?? ''
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-full font-editorial ${onDark ? 'bg-white/10 ring-1 ring-sun/40' : 'bg-night'} font-bold leading-none text-sun`} style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.3)), letterSpacing: '-0.02em' }}>
      {name}
    </span>
  )
}
