/** Hand-drawn ingredient art in the same soft-3D language as Fluent Emoji (radial body gradient,
 *  top-left specular highlight, darker rim) for foods that have no emoji. viewBox 0 0 32 32. */
const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${body}</svg>`
const rg = (id: string, stops: [number, string][], cx = '35%', cy = '30%', r = '75%') =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
const lg = (id: string, stops: [number, string][], x2 = '0', y2 = '1') =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const hl = (cx: number, cy: number, rx: number, ry: number, o = 0.7) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}"/>`
const bottle = (liquid: string, cap: string, label: string) => svg(
  `<defs>${lg('g', [[0, liquid], [1, '#000']], '1', '0')}${lg('c', [[0, cap], [1, '#222']])}</defs>
  <rect x="12" y="2.5" width="8" height="4" rx="1.2" fill="url(#c)"/><path d="M12.5 6.5h7v3.5c3 1.8 4.5 4 4.5 7v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 8 28V17c0-3 1.5-5.2 4.5-7z" fill="${liquid}"/>
  <path d="M12.5 6.5h7v3.5c3 1.8 4.5 4 4.5 7v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 8 28V17c0-3 1.5-5.2 4.5-7z" fill="url(#g)" opacity=".35"/>
  <rect x="9.5" y="17" width="13" height="8" rx="1.5" fill="${label}"/><rect x="11.5" y="19.5" width="9" height="1.4" rx=".7" fill="#fff" opacity=".8"/><rect x="11.5" y="22" width="6" height="1.2" rx=".6" fill="#fff" opacity=".6"/>
  <path d="M10.5 12c1-1.2 1.8-1.7 2.5-2" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".6" fill="none"/>`)

export const CUSTOM: Record<string, string> = {
  daikon: svg(`<defs>${lg('b', [[0, '#FFFFFF'], [0.7, '#EEF0F6'], [1, '#C9CFE0']], '1', '0')}${lg('l', [[0, '#7BC74D'], [1, '#2E8B3A']])}</defs>
    <path d="M13 8c-2 3-2.5 6-1.5 11 1 4.5 3 9 5 11 .6.6 1.2.4 1.4-.4 1-4.4 2.2-8.6 2.3-12.4.1-4.2-1-7.3-2.7-9.2" fill="url(#b)"/>
    <path d="M14 10c-.8 3-.8 6.5.2 10" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".9"/>
    <path d="M15.5 9c-3-3-6-5-8.5-5.5 1 2.5 3.5 5 7 6.5zM16 8.5c0-3.5 1-6.2 3-7.8.8 2.5.2 5.5-1.8 8.2zM17 9c2-2.5 5-4 8-4-.8 2.4-3.5 4.4-7 5z" fill="url(#l)"/>
    <path d="M14.5 22.5l1.6-.4M15.6 26l1.4-.3M13.6 17.5l1.8-.2" stroke="#B8BFD2" stroke-width=".7" stroke-linecap="round"/>`),
  bamboo: svg(`<defs>${lg('b', [[0, '#F4D58A'], [0.6, '#D9A441'], [1, '#9C6A1E']], '1', '0')}${lg('t', [[0, '#FFF6DC'], [1, '#F0D9A0']])}</defs>
    <path d="M9 29c-1.5-6 0-14 5-21 1.3-1.8 2.6-3.6 3.8-5 1.4 4 3.5 8 5 13 1.8 6 1.4 10.5-.8 13z" fill="url(#b)"/>
    <path d="M10 28.5c3-.8 8-1 12 .3l-1 1.2H9.6z" fill="url(#t)"/>
    <path d="M11.5 22c2.5-1.5 5.5-2 9.5-1.5M12.6 16c2-1.6 4.5-2.4 7.6-2.2M14.6 10.4c1.4-1.2 3-1.8 4.8-1.8" stroke="#8B5A17" stroke-width=".9" fill="none" opacity=".7"/>
    <path d="M12 25c-.6-4 .6-9 3.4-13.6" stroke="#fff" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".55"/>`),
  tofu: svg(`<defs>${lg('t', [[0, '#FFFDF4'], [1, '#EFE5C8']])}${lg('s', [[0, '#E9DDBB'], [1, '#CDBE93']])}</defs>
    <path d="M4 13l12-6 12 6v10l-12 6-12-6z" fill="url(#s)"/><path d="M4 13l12-6 12 6-12 6z" fill="url(#t)"/><path d="M16 19v10l12-6V13z" fill="#DCCFA6"/>
    <path d="M8 13l8-4" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>`),
  lotus: svg(`<defs>${rg('a', [[0, '#FBEBD7'], [0.8, '#E7C9A4'], [1, '#C79E70']])}</defs>
    <ellipse cx="16" cy="16" rx="12" ry="11.5" fill="url(#a)"/><circle cx="16" cy="16" r="2.4" fill="#C9A47A"/>
    ${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${16 + 6.5 * Math.cos((a * Math.PI) / 180)}" cy="${16 + 6.3 * Math.sin((a * Math.PI) / 180)}" r="2.2" fill="#C09469"/>`).join('')}
    ${hl(11, 8.5, 4, 1.6, 0.6)}`),
  melon: svg(`<defs>${rg('a', [[0, '#7FB98A'], [0.8, '#2F6E43'], [1, '#1F4D2E']])}</defs>
    <ellipse cx="16" cy="17" rx="13" ry="9.5" fill="url(#a)"/><path d="M6 13c5 2 15 2 20 0M5 18c6 2 16 2 22 0" stroke="#D7EBDB" stroke-width=".6" opacity=".7" fill="none"/>${hl(11, 11.5, 5, 1.6, 0.5)}`),
  yam: svg(`<defs>${lg('a', [[0, '#C9A27A'], [1, '#8C6643']], '1', '1')}</defs>
    <rect x="3" y="12" width="26" height="8" rx="4" transform="rotate(-28 16 16)" fill="url(#a)"/>
    <path d="M7 21l1-1M11 18l1 .5M15 16l1-.4M19 13.5l.8.7M23 11l.6.8" stroke="#5E4128" stroke-width=".9" stroke-linecap="round"/>
    <ellipse cx="25.4" cy="9.6" rx="3.2" ry="3.8" transform="rotate(-28 25.4 9.6)" fill="#FFF8EA"/>${hl(9, 15.5, 4, 1, 0.45)}`),
  pumpkin: svg(`<defs>${rg('a', [[0, '#FFC067'], [0.75, '#F0821F'], [1, '#B8560F']])}</defs>
    <ellipse cx="11" cy="18" rx="7" ry="9" fill="url(#a)"/><ellipse cx="21" cy="18" rx="7" ry="9" fill="url(#a)"/><ellipse cx="16" cy="18" rx="7" ry="9.5" fill="url(#a)"/>
    <path d="M16 9c0-2 1-4 3-5" stroke="#4E7A2C" stroke-width="2.2" stroke-linecap="round" fill="none"/>${hl(13, 12, 2.5, 1.3, 0.6)}`),
  persimmon: svg(`<defs>${rg('a', [[0, '#FFB25C'], [0.7, '#F06A12'], [1, '#B6450A']])}</defs>
    <ellipse cx="16" cy="18" rx="12.5" ry="10.5" fill="url(#a)"/><path d="M16 9l-5 1.5 2.5 2-4 2.2 5.2.2 1.3 2.6 1.3-2.6 5.2-.2-4-2.2 2.5-2z" fill="#4F7D2B"/>
    <rect x="15.2" y="5.5" width="1.6" height="4" rx=".8" fill="#5B3A1E"/>${hl(10, 15, 3.2, 2, 0.55)}`),
  avocado: svg(`<defs>${rg('a', [[0, '#D9EA85'], [0.75, '#9CC44A'], [1, '#3F6B1F']])}${rg('p', [[0, '#C48A55'], [1, '#7A4A22']])}</defs>
    <path d="M16 3c4 0 6 4 7 9 1.5 6 4 8 4 11a11 11 0 0 1-22 0c0-3 2.5-5 4-11 1-5 3-9 7-9z" fill="#3F6B1F"/>
    <path d="M16 5c3 0 4.6 3.4 5.4 7.6 1.2 5 3.6 7 3.6 10.4a9 9 0 0 1-18 0c0-3.4 2.4-5.4 3.6-10.4C11.4 8.4 13 5 16 5z" fill="url(#a)"/>
    <circle cx="16" cy="21.5" r="4.6" fill="url(#p)"/>${hl(14.5, 19.8, 1.4, 1, 0.6)}`),
  sausage: svg(`<defs>${lg('a', [[0, '#D9534A'], [1, '#7D1F22']])}</defs>
    <path d="M5 22c3-9 13-14 22-12" stroke="url(#a)" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M7 19c3-6 10-10 17-9.6" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".5" fill="none"/>
    ${[[9, 18], [13, 14.5], [18, 12], [22, 11]].map(([x, y]) => `<circle cx="${x}" cy="${y + 3}" r=".9" fill="#F7E3C8"/>`).join('')}`),
  carton: svg(`<defs>${lg('a', [[0, '#FFFFFF'], [1, '#DDE3F0']], '1', '0')}</defs><path d="M9 9l3-5h8l3 5v19a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z" fill="url(#a)"/>
    <path d="M9 9h14" stroke="#B9C2D9"/><rect x="11" y="15" width="10" height="9" rx="1.5" fill="#6B8BE0"/><circle cx="16" cy="19.5" r="2.4" fill="#fff" opacity=".9"/>`),
  noodles: svg(`<defs>${lg('b', [[0, '#7E64E8'], [1, '#3D2A9A']])}${lg('n', [[0, '#FFE7A8'], [1, '#E9B75C']])}</defs>
    <path d="M3 16h26a13 11 0 0 1-26 0z" fill="url(#b)"/><path d="M5 16c1.5-5 5-7 11-7s9.5 2 11 7z" fill="url(#n)"/>
    <path d="M7 15c2-3 4-3 5 0s3 3 4 0 3-3 4 0 3 3 5 0" stroke="#C98F2F" stroke-width=".9" fill="none"/><path d="M8 12.5c2-2 4-2 5.5 0" stroke="#fff" stroke-width="1" fill="none" opacity=".7"/>
    <path d="M5 20a11 9 0 0 0 7 6" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".35" fill="none"/>`),
  oats: svg(`<defs>${lg('b', [[0, '#F3F0FF'], [1, '#C9C1EA']])}</defs><path d="M3 16h26a13 11 0 0 1-26 0z" fill="url(#b)"/>
    ${Array.from({ length: 16 }, (_, i) => `<ellipse cx="${6 + (i % 8) * 2.8}" cy="${13.5 + Math.floor(i / 8) * 2.2 - ((i * 7) % 3) * 0.4}" rx="1.6" ry="1" fill="${i % 3 ? '#E7C98C' : '#D4AD62'}"/>`).join('')}`),
  flour: svg(`<defs>${lg('a', [[0, '#FFFFFF'], [1, '#E5E1EE']], '1', '0')}</defs><path d="M7 10c0-2 2-4 4-4h10c2 0 4 2 4 4v16a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3z" fill="url(#a)"/>
    <path d="M10 6c1 2 3 2.6 6 2.6S21 8 22 6" stroke="#CFC8DE" fill="none"/><rect x="10" y="15" width="12" height="7" rx="1.5" fill="#F4B740"/><path d="M12 18.5h8" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`),
  ricecake: svg(`<defs>${lg('a', [[0, '#FFFFFF'], [1, '#E6E8F0']])}</defs>${[0, 1, 2].map((i) => `<rect x="${4 + i * 2}" y="${8 + i * 6}" width="22" height="6" rx="3" fill="url(#a)" stroke="#D2D6E4" stroke-width=".6"/>`).join('')}`),
  sugar: svg(`<defs>${lg('a', [[0, '#FFFFFF'], [1, '#DCD7EA']])}</defs>${[[8, 18], [16, 14], [22, 20], [12, 23], [19, 25]].map(([x, y]) => `<rect x="${x - 3.5}" y="${y - 3.5}" width="7" height="7" rx="1.2" fill="url(#a)" stroke="#CEC8E0" stroke-width=".6" transform="rotate(${x * 3} ${x} ${y})"/>`).join('')}`),
  peppercorn: svg(`${Array.from({ length: 9 }, (_, i) => `<circle cx="${9 + (i % 3) * 7}" cy="${10 + Math.floor(i / 3) * 6}" r="3" fill="#8E2A1E"/><circle cx="${8 + (i % 3) * 7}" cy="${9 + Math.floor(i / 3) * 6}" r="1" fill="#fff" opacity=".45"/>`).join('')}`),
  goji: svg(`${Array.from({ length: 7 }, (_, i) => `<ellipse cx="${8 + (i % 4) * 5.5}" cy="${12 + Math.floor(i / 4) * 8}" rx="3.6" ry="2.2" transform="rotate(${i * 25} ${8 + (i % 4) * 5.5} ${12 + Math.floor(i / 4) * 8})" fill="#E2381F"/><ellipse cx="${7 + (i % 4) * 5.5}" cy="${11.3 + Math.floor(i / 4) * 8}" rx="1.2" ry=".6" fill="#fff" opacity=".6"/>`).join('')}`),
  dates: svg(`<defs>${rg('a', [[0, '#E0503A'], [0.8, '#8E1B12'], [1, '#5A0E08']])}</defs>${[[11, 13], [21, 15], [15, 22]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4.6" fill="url(#a)"/>${hl(x - 2, y - 2, 1.8, 0.9, 0.5)}`).join('')}`),
  tremella: svg(`<defs>${rg('a', [[0, '#FFFDF2'], [0.8, '#F6E7B8'], [1, '#D9BE7A']])}</defs>${[[16, 12, 9], [10, 18, 7], [22, 18, 7], [16, 22, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#a)"/>`).join('')}<path d="M10 15c2 1 3 3 2.5 5M20 13c-1 2-.5 4 1.5 5" stroke="#E2C98A" fill="none"/>`),
  'bottle-oil': bottle('#F4C431', '#4F8A2C', '#3E7D2A'),
  'bottle-soy': bottle('#4A2418', '#C3302A', '#C3302A'),
  'bottle-vinegar': bottle('#2E1A12', '#1F1F1F', '#5034B1'),
  'bottle-wine': bottle('#9A5A1C', '#7A1F1F', '#B4892F'),
}
