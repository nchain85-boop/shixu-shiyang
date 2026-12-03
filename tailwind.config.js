import animate from "tailwindcss-animate"
/** Design tokens for 时序食养. Colours follow the QuickBite reference (deep violet + sunny yellow)
 *  and the IA's specified values (#F7F5FB / #5034B1 / #7657F4 / #E9E2FF / #24513B / #AF3048). */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--c-bg) / <alpha-value>)',
        card: 'rgb(var(--c-card) / <alpha-value>)',
        // text on the action colour (white in light, dark in dark) and on fixed light surfaces (white chips over photos, yellow buttons)
        'on-primary': 'rgb(var(--c-on-primary) / <alpha-value>)',
        onlight: '#1A1714',
        ink: { DEFAULT: 'rgb(var(--c-ink) / <alpha-value>)', 2: 'rgb(var(--c-ink-2) / <alpha-value>)', 3: 'rgb(var(--c-ink-3) / <alpha-value>)' },
        line: 'rgb(var(--c-line) / <alpha-value>)',
        fill: 'rgb(var(--c-fill) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        primary: { DEFAULT: 'rgb(var(--c-primary) / <alpha-value>)', 600: 'rgb(var(--c-primary-600) / <alpha-value>)', 700: 'rgb(var(--c-primary-700) / <alpha-value>)', fg: '#FFFFFF' },
        // "violet" keeps its name from the first build; it is the seasonal accent now
        violet: { DEFAULT: 'rgb(var(--c-accent) / <alpha-value>)', ink: 'rgb(var(--c-accent-ink) / <alpha-value>)', soft: 'rgb(var(--c-soft) / <alpha-value>)', mist: 'rgb(var(--c-mist) / <alpha-value>)' },
        night: { DEFAULT: 'rgb(var(--c-night) / <alpha-value>)', 2: 'rgb(var(--c-night-2) / <alpha-value>)', 3: 'rgb(var(--c-night-3) / <alpha-value>)', deep: 'rgb(var(--c-deep) / <alpha-value>)' },
        sun: { DEFAULT: '#FFC72C', soft: '#FFF3C9', deep: '#E9A800' },
        ok: { DEFAULT: 'rgb(var(--c-ok) / <alpha-value>)', soft: 'rgb(var(--c-ok-soft) / <alpha-value>)' },
        bad: { DEFAULT: 'rgb(var(--c-bad) / <alpha-value>)', soft: 'rgb(var(--c-bad-soft) / <alpha-value>)' },
        spring: '#3E8E5E', summer: '#D9622B', autumn: '#BF7F22', winter: '#4D67C9',
        // Functional colours (V2): identical in every season. Actions are warm yellow with dark text.
        action: { DEFAULT: 'rgb(var(--c-action) / <alpha-value>)', pressed: 'rgb(var(--c-action-pressed) / <alpha-value>)', soft: 'rgb(var(--c-action-soft) / <alpha-value>)' },
        'on-action': 'rgb(var(--c-on-action) / <alpha-value>)',
        fav: 'rgb(var(--c-fav) / <alpha-value>)',
        star: 'rgb(var(--c-star) / <alpha-value>)',
        // Seasonal atmosphere colours (V2): decoration and local backgrounds only, never actions
        season: { DEFAULT: 'rgb(var(--c-season) / <alpha-value>)', bg: 'rgb(var(--c-season-bg) / <alpha-value>)' },
      },
      fontFamily: {
        // V2: PingFang SC first for all interface text (system font; nothing is downloaded or bundled)
        sans: ['"PingFang SC"', '-apple-system', 'BlinkMacSystemFont', '"Noto Sans SC"', '"Microsoft YaHei"', 'sans-serif'],
        display: ['"PingFang SC"', '-apple-system', 'BlinkMacSystemFont', '"Noto Sans SC"', '"Microsoft YaHei"', 'sans-serif'],
        // Headings now use the same interface font; `serif` is kept as an alias so existing classes inherit PingFang
        serif: ['"PingFang SC"', '-apple-system', 'BlinkMacSystemFont', '"Noto Sans SC"', '"Microsoft YaHei"', 'sans-serif'],
        // Editorial display only (hero headline, story reader, solar-term seals): the brand's serif voice
        editorial: ['"Noto Serif SC"', '"Songti SC"', 'serif'],
        // Wordmark only (brush calligraphy); falls back to the system Kai faces
        callig: ['"Ma Shan Zheng"', '"STKaiti"', '"Kaiti SC"', '"KaiTi"', 'serif'],
      },
      fontSize: {
        // V2 type scale, after the Apple HIG (px / line-height / weight). Use these steps, not one-off sizes.
        'large-title': ['34px', { lineHeight: '41px', fontWeight: '700' }],
        'title-1': ['28px', { lineHeight: '34px', fontWeight: '700' }],
        'title-2': ['22px', { lineHeight: '28px', fontWeight: '600' }],
        'title-3': ['20px', { lineHeight: '25px', fontWeight: '600' }],
        headline: ['17px', { lineHeight: '22px', fontWeight: '600' }],
        body: ['17px', { lineHeight: '22px' }],
        'body-long': ['17px', { lineHeight: '1.5' }], // long Chinese paragraphs
        callout: ['16px', { lineHeight: '21px' }],
        subhead: ['15px', { lineHeight: '20px' }],
        footnote: ['13px', { lineHeight: '18px' }],
        caption: ['12px', { lineHeight: '16px' }],
        micro: ['11px', { lineHeight: '14px', fontWeight: '500' }], // bottom tab labels, badges
      },
      borderRadius: { hero: '22px', panel: '18px', card: '14px', inner: '10px', input: '12px', thumb: '8px', sheet: '24px' },
      spacing: { gutter: '20px', 'tab-bar': '96px' },
      boxShadow: {
        card: '0 1px 2px rgb(var(--c-shadow) / .04), 0 6px 20px rgb(var(--c-shadow) / .06)',
        float: '0 10px 30px rgb(var(--c-shadow) / .18), 0 2px 6px rgb(var(--c-shadow) / .08)',
        cta: '0 6px 16px rgb(var(--c-action-pressed) / .35)',
        sun: '0 8px 20px rgba(233,168,0,.35)',
      },
      keyframes: {
        'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
        'accordion-up': { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } },
        'push-in': { from: { transform: 'translateX(28%)', opacity: '0.4' }, to: { transform: 'none', opacity: '1' } },
        'fade-up': { from: { transform: 'translateY(8px)', opacity: '0' }, to: { transform: 'none', opacity: '1' } },
        'sheet-up': { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        'sheet-down': { from: { transform: 'none' }, to: { transform: 'translateY(100%)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
        steam: { '0%': { transform: 'translateY(6px) scaleX(1)', opacity: '0' }, '40%': { opacity: '.7' }, '100%': { transform: 'translateY(-18px) scaleX(1.3)', opacity: '0' } },
        snow: { from: { transform: 'translateY(-10%)' }, to: { transform: 'translateY(110%)' } },
        pop: { '0%': { transform: 'scale(1)' }, '40%': { transform: 'scale(1.25)' }, '100%': { transform: 'scale(1)' } },
      },
      animation: {
        'accordion-down': 'accordion-down .22s ease-out',
        'accordion-up': 'accordion-up .2s ease-out',
        'push-in': 'push-in .32s cubic-bezier(.2,.8,.2,1)',
        'fade-up': 'fade-up .22s ease-out',
        'sheet-up': 'sheet-up .34s cubic-bezier(.2,.8,.2,1)',
        'sheet-down': 'sheet-down .22s ease-in',
        float: 'float 5s ease-in-out infinite',
        steam: 'steam 2.8s ease-out infinite',
        pop: 'pop .18s cubic-bezier(.2,.8,.2,1)',
      },
    },
  },
  plugins: [animate],
}
