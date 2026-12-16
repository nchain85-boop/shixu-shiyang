/**
 * A solar term as a pictogram (no characters, so it reads the same in Chinese and English): a sun-yellow line drawing
 * on a night-blue disc (onDark: a translucent disc for night panels). Used for every solar-term icon in the app. Decorative and aria-hidden; the visible label next to it is translated.
 * Drawn on a 24×24 grid, 1.6 stroke, round caps.
 */
const G: Record<string, JSX.Element> = {
  // 立春 · sprout
  lichun: <><path d="M12 20v-8" /><path d="M12 13c-4.5 0-6-2.5-6-5.5 3.5 0 6 1.5 6 5.5Z" /><path d="M12 11c0-3.5 2-5.5 6-5.5 0 3.5-2 5.5-6 5.5Z" /></>,
  // 雨水 · three raindrops
  yushui: <><path d="M7 4.5c1.6 2.2 2.5 3.6 2.5 4.7a2.5 2.5 0 0 1-5 0c0-1.1.9-2.5 2.5-4.7Z" /><path d="M17 4.5c1.6 2.2 2.5 3.6 2.5 4.7a2.5 2.5 0 0 1-5 0c0-1.1.9-2.5 2.5-4.7Z" /><path d="M12 12c1.6 2.2 2.5 3.6 2.5 4.7a2.5 2.5 0 0 1-5 0c0-1.1.9-2.5 2.5-4.7Z" /></>,
  // 惊蛰 · thunder from a cloud
  jingzhe: <><path d="M7 14.5a3.5 3.5 0 0 1-.4-7A5 5 0 0 1 16.3 7 3.5 3.5 0 0 1 17 14" /><path d="m12.5 11-2.5 4.5h3.5L11 20" /></>,
  // 春分 · blossom
  chunfen: <><circle cx="12" cy="12" r="1.6" /><circle cx="12" cy="7.2" r="2.8" /><circle cx="16.6" cy="10.5" r="2.8" /><circle cx="14.8" cy="15.9" r="2.8" /><circle cx="9.2" cy="15.9" r="2.8" /><circle cx="7.4" cy="10.5" r="2.8" /></>,
  // 清明 · kite
  qingming: <><path d="M12 3.5 17 9l-5 6.5L7 9l5-5.5Z" /><path d="M7 9h10M12 3.5v12" /><path d="M12 15.5c-1 1.5 1 2.5 0 4M10.5 18.5h3" /></>,
  // 谷雨 · teacup with steam
  guyu: <><path d="M5 11h12v2a6 6 0 0 1-12 0v-2Z" /><path d="M17 12h1.2a2 2 0 0 1 0 4H16" /><path d="M9 4c-1 1.2 1 2 0 3.5" /><path d="M13 4c-1 1.2 1 2 0 3.5" /></>,
  // 立夏 · sun rising over the horizon
  lixia: <><path d="M4 17h16" /><path d="M7.5 17a4.5 4.5 0 0 1 9 0" /><path d="M12 7.5v2" /><path d="m6 10 1.4 1.4" /><path d="m18 10-1.4 1.4" /><path d="M7 20h10" /></>,
  // 小满 · young ear of wheat
  xiaoman: <><path d="M12 20V9" /><path d="M12 9c-1.4-1-1.4-3.4 0-4.5 1.4 1.1 1.4 3.5 0 4.5Z" /><path d="M12 13c-2.2.3-3.6-1.1-3.6-3 2 0 3.4 1 3.6 3Z" /><path d="M12 13c2.2.3 3.6-1.1 3.6-3-2 0-3.4 1-3.6 3Z" /><path d="M12 17c-2.2.3-3.6-1.1-3.6-3 2 0 3.4 1 3.6 3Z" /><path d="M12 17c2.2.3 3.6-1.1 3.6-3-2 0-3.4 1-3.6 3Z" /></>,
  // 芒种 · rice seedlings planted in water
  mangzhong: <><path d="M4 18c1.3 1 2.7 1 4 0s2.7-1 4 0 2.7 1 4 0 2.7-1 4 0" /><path d="M8 15.5c0-3.5-1-5.5-3-7M8 15.5c0-3.5 1-5.5 3-7M8 15.5V6" /><path d="M16 15.5c0-3.5-1-5.5-3-7M16 15.5c0-3.5 1-5.5 3-7M16 15.5V6" /></>,
  // 夏至 · full sun
  xiazhi: <><circle cx="12" cy="12" r="3.6" /><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6" /></>,
  // 小暑 · folding fan
  xiaoshu: <><path d="M12 19 4.5 10.5a10.5 10.5 0 0 1 15 0L12 19Z" /><path d="m12 19-3.6-10.4M12 19V8M12 19l3.6-10.4" /><circle cx="12" cy="19" r=".6" /></>,
  // 大暑 · thermometer, full
  dashu: <><path d="M10 13.5V6a2 2 0 0 1 4 0v7.5a3.5 3.5 0 1 1-4 0Z" /><path d="M12 9v7" /><path d="M17 6h2M17 9h2M17 12h2" /></>,
  // 立秋 · ginkgo leaf
  liqiu: <><path d="M12 20v-7" /><path d="M12 13c-4 0-7.5-3-7.5-6.5C7 5 9.5 5 12 7c2.5-2 5-2 7.5-.5 0 3.5-3.5 6.5-7.5 6.5Z" /><path d="M12 7v3" /></>,
  // 处暑 · leaf carried on the wind
  chushu: <><path d="M15 4c3 0 5 2 5 5-3 0-5-2-5-5Z" /><path d="M15 4c1.5 2 3 3.5 5 5" /><path d="M4 12h9a2 2 0 1 0-2-2" /><path d="M4 16h12a2 2 0 1 1-2 2" /></>,
  // 白露 · dew on a blade of grass
  bailu: <><path d="M9 20c0-6 1.5-10 6-14" /><path d="M9 20c-.5-3-2-5-4-6" /><path d="M16.5 11c1.3 1.7 2 2.8 2 3.6a2 2 0 0 1-4 0c0-.8.7-1.9 2-3.6Z" /></>,
  // 秋分 · maple leaf
  qiufen: <><path d="M12 20v-5" /><path d="m12 15-5.5 1 1-2.5L4 10l2.5-.5L6 6l3 1.5L12 3.5 15 7.5 18 6l-.5 3.5L20 10l-3.5 3.5 1 2.5L12 15Z" /></>,
  // 寒露 · chrysanthemum
  hanlu: <><circle cx="12" cy="10" r="1.6" /><path d="M12 8.4V4.5M12 11.6v3M10.4 10H6.5M13.6 10h3.9M10.9 8.9 8 6M13.1 8.9 16 6M10.9 11.1 8.3 13.7M13.1 11.1l2.6 2.6" /><path d="M12 14.6V20" /><path d="M12 17.5c1.5-1.4 3-1.6 4-1" /></>,
  // 霜降 · persimmon
  shuangjiang: <><path d="M12 8.5c4.4 0 7 2.2 7 5.5s-3 5.5-7 5.5-7-2.2-7-5.5 2.6-5.5 7-5.5Z" /><path d="M8.5 9.2 12 10.5l3.5-1.3L14 7.5 12 8.5 10 7.5 8.5 9.2Z" /><path d="M12 7.5V5" /></>,
  // 立冬 · cloud with first snow
  lidong: <><path d="M7 14.5a3.5 3.5 0 0 1-.4-7A5 5 0 0 1 16.3 7 3.5 3.5 0 0 1 17 14H7" /><path d="M9 17.5v.01M12 19v.01M15 17.5v.01" strokeWidth="2.4" /></>,
  // 小雪 · one snowflake
  xiaoxue: <><path d="M12 4v16M5 8l14 8M19 8 5 16" /><path d="m10 5.5 2 1.5 2-1.5M10 18.5l2-1.5 2 1.5" /></>,
  // 大雪 · large snowflake and small flakes
  daxue: <><path d="M10 5v12M4.8 8l10.4 6M15.2 8 4.8 14" /><path d="m8.4 6.2 1.6 1.2 1.6-1.2M8.4 15.8l1.6-1.2 1.6 1.2" /><path d="M18 15.5v4M16.3 16.5l3.4 2M19.7 16.5l-3.4 2" /><path d="M18 4.5v.01" strokeWidth="2.4" /></>,
  // 冬至 · dumpling
  dongzhi: <><path d="M4 14c0-4 3.6-7 8-7s8 3 8 7c-2.5 1.6-5 2.2-8 2.2S6.5 15.6 4 14Z" /><path d="M8 8.4c.4 1 .4 1.8 0 2.6M12 7v3M16 8.4c-.4 1-.4 1.8 0 2.6" /><path d="M6 19h12" /></>,
  // 小寒 · icicles
  xiaohan: <><path d="M4 6h16" /><path d="m6 6 1.2 6L8.4 6M10.6 6l1.4 10 1.4-10M15.6 6l1.2 5 1.2-5" /></>,
  // 大寒 · snowman
  dahan: <><circle cx="12" cy="8" r="3" /><path d="M12 11c3.3 0 5.5 2.4 5.5 4.8S15.3 20 12 20s-5.5-1.8-5.5-4.2S8.7 11 12 11Z" /><path d="M9 4.8h6M10.2 4.8V3.5h3.6v1.3" /><path d="M12 14v.01M12 16.5v.01" strokeWidth="2.2" /></>,
}

export function TermGlyph({ id, size = 40, onDark }: { id: string; size?: number; onDark?: boolean }) {
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-full text-sun ${onDark ? 'bg-white/10 ring-1 ring-sun/40' : 'bg-night [[data-theme=dark]_&]:bg-white/10'}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 24 24" width={Math.round(size * 0.62)} height={Math.round(size * 0.62)} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        {G[id]}
      </svg>
    </span>
  )
}
