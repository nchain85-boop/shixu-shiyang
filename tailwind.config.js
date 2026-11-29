import animate from "tailwindcss-animate"
/** Design tokens for 时序食养. Colours follow the QuickBite reference (deep violet + sunny yellow)
 *  and the IA's specified values (#F7F5FB / #5034B1 / #7657F4 / #E9E2FF / #24513B / #AF3048). */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        card: 'var(--card)',
        ink: { DEFAULT: 'var(--ink)', 2: 'var(--ink-2)', 3: 'var(--ink-3)' },
        line: 'var(--line)',
        primary: { DEFAULT: '#5034B1', 600: '#3F2795', 700: '#2E1B74', fg: '#FFFFFF' },
        violet: { DEFAULT: '#7657F4', soft: '#E9E2FF', mist: '#F3EFFF' },
        night: { DEFAULT: '#160E2E', 2: '#21154A', 3: '#2E1D66' },
        sun: { DEFAULT: '#FFC72C', soft: '#FFF3C9', deep: '#E9A800' },
        ok: { DEFAULT: '#24513B', soft: '#E3F1E8' },
        bad: { DEFAULT: '#AF3048', soft: '#FBE7EB' },
        spring: '#3E8E5E', summer: '#D9622B', autumn: '#BF7F22', winter: '#4D67C9',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"Noto Sans SC"', '"PingFang SC"', 'system-ui', 'sans-serif'],
        display: ['"Noto Sans SC"', '-apple-system', '"PingFang SC"', 'sans-serif'],
        serif: ['"Noto Serif SC"', '"Songti SC"', 'serif'],
      },
      fontSize: {
        // iOS-derived scale (px / line-height)
        'large-title': ['30px', { lineHeight: '36px', fontWeight: '800', letterSpacing: '-0.01em' }],
        'title-1': ['24px', { lineHeight: '30px', fontWeight: '800' }],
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
      borderRadius: { hero: '32px', panel: '24px', card: '20px', inner: '16px', input: '14px', thumb: '12px', sheet: '28px' },
      spacing: { gutter: '20px', 'tab-bar': '96px' },
      boxShadow: {
        card: '0 1px 2px rgba(35,20,80,.04), 0 6px 20px rgba(35,20,80,.06)',
        float: '0 10px 30px rgba(40,20,100,.18), 0 2px 6px rgba(40,20,100,.08)',
        cta: '0 8px 20px rgba(80,52,177,.35)',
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
