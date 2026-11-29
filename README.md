# 时序食养 · 24 节气食谱

A first build of a seasonal recipe app organised around China's 24 solar terms. It is a React + TypeScript mobile web app styled as an iOS app, built from the 时序食养 information architecture (J/R/C/M screens) and design-requirements document.

## Run

```sh
npm install
npm run dev            # http://localhost:5173
npm run build          # dist/ (multi-file)
npm run build:single   # dist-single/index.html — one self-contained file
npm run build:docs     # docs/ — the GitHub Pages copy
```

Live: https://nchain85-boop.github.io/shixu-shiyang/

GitHub Pages serves the `docs/` folder on `main`. After changing the app, run `npm run build:docs` and commit `docs/` along with your changes.

On a desktop browser the app renders inside an iPhone-sized frame. Below 500 px wide it fills the screen and uses the device safe areas.

## What's in it

| Tab | Screens |
| --- | --- |
| 节气 | J01 home, J02 search, J03 region sheet, J04 calendar, J05 term detail, J06 seasonal produce, J07 ingredient detail, J08 story |
| 食谱 | R01 list with category and regional-cuisine browsing, R01a filter sheet, R02 detail, R03 prep check, R04 step-by-step with timer, R04a help sheet, R05 pause/resume, R06 finish and record, R07 technique |
| 购物车 | C01 shopping workspace, C02 add/adjust sheet, C03 line detail, C04 clear confirm, C05 per-recipe check |
| 我的 | M01 dietary dashboard, M02 preferences, M03 favourites, M04 history, M05 record detail, M06 observations, M07 display and help, M08 cooking review |

The demo context is fixed to the IA's scenario: 2026-11-28, Hangzhou, 小雪, user 林一, with 12 records in the last 30 days, a paused 香菇炖鸡 session at step 3/6, and a 5-line shopping list. State persists in `localStorage`.

## Layout

| Path | What it is |
| --- | --- |
| `src/lib/solar.ts` | Solar-term start times from the Sun's apparent longitude (Meeus, ±15 min); 农历 via `Intl` Chinese calendar |
| `src/data/` | Terms, ingredients (nutrition per 100 g, Hangzhou reference prices), 53 recipes in 8 categories and 9 cuisines, cooking records |
| `src/store/app.ts` | Zustand store: per-tab navigation stacks, prefs, favourites, cart, cooking sessions, records |
| `src/components/ui/` | shadcn/ui-style components on Radix primitives |
| `src/components/charts.tsx` | SVG charts: bullet bars, calendar and matrix heat-maps, pictograph, radar, donut, line, columns |
| `src/art/` | Food art: Fluent Emoji 3D icons (MIT) plus hand-drawn SVGs, composed into plated "dish" scenes |
| `src/index.css` | Tokens and the Liquid Glass material (tab bar, floating controls), plus the reduce-motion and reduce-transparency modes |

## Languages

The app runs in Chinese or English; switch in **我的 → 显示、语言与帮助 → 语言** (Me → Display, language & help → Language). The choice is saved and applies to the whole app, content included.

- UI text is written in Chinese and wrapped as `tr('中文')` or `trf('第 {0} 步', n)`. English is in `src/i18n/en.ts`, keyed by the Chinese text. A missing key falls back to Chinese and logs `[i18n] missing` in development.
- Stored values such as tools, tastes, cities and categories stay in Chinese as keys and are translated where they're displayed.
- Content (recipes and steps, solar terms, ingredients, the story, techniques) has English versions in `src/i18n/en-recipes.ts` and `src/i18n/en-content.ts`; `src/i18n/content.ts` swaps them in place when the language changes.
- When adding a screen or string, add its English to `en.ts`, then open every screen in English and check that no Chinese is left.

## Notes

- Food imagery is illustrated, not photographed. Swap `Dish` for photos when licensed images are available.
- Nutrition, prices and regional customs are reference or demo data; sources are listed in M07.
