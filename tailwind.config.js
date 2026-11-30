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
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"Noto Sans SC"', '"PingFang SC"', 'system-ui', 'sans-serif'],
        display: ['"Noto Sans SC"', '-apple-system', '"PingFang SC"', 'sans-serif'],
        serif: ['"Noto Serif SC"', '"Songti SC"', 'serif'],
        // Wordmark only (brush calligraphy); falls back to the system Kai faces
        callig: ['"Ma Shan Zheng"', '"STKaiti"', '"Kaiti SC"', '"KaiTi"', 'serif'],
      },
      fontSize: {
        // The type scale (px / line-height). Use these steps only; one-off pixel sizes were folded in.
        // Headings (titles, section titles, dish names) use font-serif; body and UI text use the sans.
        'large-title': ['30px', { lineHeight: '38px', fontWeight: '700', letterSpacing: '-0.01em' }],
        'title-1': ['24px', { lineHeight: '32px', fontWeight: '700' }],
        'title-2': ['20px', { lineHeight: '26px', fontWeight: '700' }],
        'title-3': ['18px', { lineHeight: '24px', fontWeight: '700' }],
        headline: ['16px', { lineHeight: '22px', fontWeight: '700' }],
        body: ['16px', { lineHeight: '1.65' }],
        callout: ['15px', { lineHeight: '22px' }],
        subhead: ['14px', { lineHeight: '20px' }],
        footnote: ['13px', { lineHeight: '18px' }],
        caption: ['12px', { lineHeight: '16px' }],
        micro: ['11px', { lineHeight: '14px' }],
      },
      borderRadius: { hero: '22px', panel: '18px', card: '14px', inner: '10px', input: '12px', thumb: '8px', sheet: '24px' },
      spacing: { gutter: '20px', 'tab-bar': '96px' },
      boxShadow: {
        card: '0 1px 2px rgb(var(--c-shadow) / .04), 0 6px 20px rgb(var(--c-shadow) / .06)',
        float: '0 10px 30px rgb(var(--c-shadow) / .18), 0 2px 6px rgb(var(--c-shadow) / .08)',
        cta: '0 8px 20px rgb(var(--c-primary) / .35)',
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
        pop: 'pop .3s ease-out',
      },
    },
  },
  plugins: [animate],
}
