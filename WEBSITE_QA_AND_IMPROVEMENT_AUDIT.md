# Website & Application – Comprehensive QA, UX, Technical & Strategic Audit

**Application:** 时序食养 / Seasonal Table — 24 solar terms recipe web app
**Repository:** `nchain85-boop/shixu-shiyang` (audited at commit `244b116`)
**Live URL:** https://nchain85-boop.github.io/shixu-shiyang/ (served from `docs/` on `main`)
**Audit date:** 29 November 2026
**Audit type:** Independent, non-destructive QA, UX, technical, performance, security, accessibility and product review. No application code, data or configuration was changed during this audit. The only file created in the project is this document.

---

---

## Remediation log (applied after review, 29 November 2026)

All 26 defects in the register were fixed, plus one new defect (D-27) found while re-testing. Each fix was re-verified with the same reproduction steps used in the audit, using Playwright with Chromium on the dev server, and then on the production build for performance. Potential issues (P-01 to P-10) and strategy items (S-01 to S-16) were not in scope, except where a defect fix overlapped them.

| ID | Fix | Re-verification result |
|---|---|---|
| D-01 | R06 shows a "this session has ended" page with **Back to Seasons** and **Cooking history** when its session is gone. R06 is no longer restored from saved navigation. | Save, then reload: lands on the recipe list. Opening R06 for an ended session shows the exit page. |
| D-02 | Route validators in the screen registry (J05, J06, J07, R02, R03, R07, C05). Per-screen `ScreenBoundary` and app-level `RootBoundary`. Saved navigation is sanitised on load and persistence is versioned (`version: 1`). | All 7 invalid-id cases (and an unknown screen name) show "Not available" with a working Back. 0 page errors. A corrupted saved stack now loads normally. |
| D-03 | Inline components hoisted (M02 `Card`, R01 and R03 `Group`) or turned into render functions (C01 `Row`, C05 `Item`, R02 `IngRow`, J03 `CityRow`). | Typing "mutton" in Add a dislike adds the full word. |
| D-04 | Shared `norm()`/`has()`: case-insensitive, with full-width characters and tone marks folded. Applied to all 7 search fields; terms also match pinyin. | daikon = Daikon = 10, tomato = TOMATO = 9, "minor snow" 1, "xiaoxue" 1. |
| D-05 | Switching language returns the other tabs to their root screens, and recipe-list titles are translated at render time. | No Chinese titles left in English mode. |
| D-06 | Observation date required, with an inline message. | Blank date disables Save and shows "请选择日期" (please choose a date). |
| D-07 | Quantity capped at 20 kg / 20 L or 999 units, with a message; input length limited. | 99999999 is rejected: "数量太大，最多 20 kg" (too much, maximum 20 kg). |
| D-08 | Photos shrunk on the device and stored in IndexedDB; record detail shows them; the poster renders to PNG and downloads or shares it. | Photo shows on the record detail and survives reload. Poster PNGs generated both with a user photo and with the recipe's own photo. |
| D-09 | Single app clock (`lib/clock.ts`). Records take date and term from it; food groups come from the recipe's ingredients; hard-coded dates removed from R01 and R06. | Double-skin milk record: groups = protein + dairy, term 小雪 (Minor Snow), date from the app clock. |
| D-10 | `startSession` keeps progress but applies the newly chosen servings and guide mode. | Requesting 5 servings gives 5 servings. |
| D-11 | 320px: headline sized down without wrapping, region label and brand name hidden below 360px, stat labels tightened. | No broken wrapping and no overflow at 320×568. |
| D-12 | Phone frame height capped at `100dvh − 48px`. | 1366×768: frame is 720px tall and the page doesn't scroll. |
| D-13 | Secondary text colour darkened in every season (≥4.6:1 on all surfaces); primary text on soft backgrounds uses the 700 shade; past-term labels no longer use opacity. | axe contrast failures fell from 102 to 0 across 14 screens and 4 seasons. |
| D-14 | `fetchpriority` attribute written in lowercase. | No React warning. |
| D-15 | `sep()` instead of `tr("、")`; already-localised labels are no longer re-translated. | No i18n warnings in either language. |
| D-16 | Tabs mount on first visit. | Startup photos: 55 → 18 requests and 2.8 MB → 0.8 MB; script requests 23 → 9; LCP on fast 4G 10.6 s → 9.5 s. |
| D-17 | Dangling `aria-controls` removed from segmented tabs; progress bars labelled. | No axe critical or serious ARIA failures. |
| D-18 | `<main>` landmark on every screen; NavBar title is an `<h1>`; M08 and chart-card heading levels fixed; ingredient images beside their names marked decorative. | Every screen has a heading and a main landmark. |
| D-19 | English: two-line clamps for descriptions, cart names, history notes and produce notes; brand name hidden on narrow English layouts. | Visually checked. |
| D-20 | Search history capped at 40 characters and only stores searches with results. | 500-character and zero-result queries are no longer saved. |
| D-21 | Hero photo removed from the tab order (the "Today's pick" chip remains); duplicate cuisine label hidden from assistive technology. | Keyboard order: the hero is one stop; cuisine cards are read once. |
| D-22 | Empty-state CTA labels: "先搜索并选择食材" (search and choose an ingredient) / "先勾选要买的食材" (tick what to buy). | Checked. |
| D-23 | Auto-generated observation titles cut at word boundaries (whole words for English, 8 characters for Chinese) with an ellipsis. | "blank date test…" |
| D-24 | Object URLs released immediately after shrinking. | Code. |
| D-25 | Tap targets raised to 44px (dislike quick picks, buying-tips link, region button, search-history rows). | No targets under 24px in the sweep. |
| D-26 | `theme-color` updated; `vite5.log` untracked and `*.log` ignored. Also added a meta description, Open Graph tags and a favicon. | Checked. |
| D-27 | Escape listener moved to the capture phase and ignores Escape while a dialog is open. | Escape closes only the sheet. |

**Full sweep after the fixes:** 56 of 56 screen and language combinations have no console errors or warnings, no page errors, no failed requests, no overflow and no unnamed controls. axe-core: **0 violations** on all 14 audited screens (contrast checked in all 4 seasonal themes). Type-check passes and the production build succeeds.

**Remaining before production** (unchanged by this pass; see sections 12, 17 and 18):
- the frozen demo context and seeded persona, and the fabricated social proof (S-01 to S-03);
- web-font weight, about 1.5 MB, now the largest first-load cost;
- the potential issues P-01 to P-10, which need real devices, WebKit or a screen reader.

---

## Contents

1. Executive summary
2. Overall application assessment (scores)
3. Application functionality inventory
4. Testing methodology and scope
5. Functional QA findings
6. UX/UI audit
7. Responsive design assessment
8. Technical architecture and code quality review
9. Performance assessment
10. Security assessment
11. Accessibility and SEO review
12. Product strategy and feature recommendations
13. Consolidated prioritised issue register
14. Recommended improvements
15. Quick wins
16. Longer-term improvements
17. Production-readiness assessment
18. Recommended implementation roadmap
19. Outstanding questions and areas requiring further investigation

---

## 1. Executive summary

Seasonal Table is a polished, mobile-first React single-page app. It organises recipes, seasonal produce, shopping and cooking around China's 24 solar terms, in Chinese and English, with four seasonal colour themes. The visual design is strong and the core flows mostly work end to end. That covers browsing, recipe detail, adding missing ingredients to the cart, a step-by-step cooking mode with timers, saving a cooking record and reviewing history. All state stays in the browser (`localStorage`); there is no backend, no login and no server API.

The app is a **high-fidelity demo, not a production product**. Three themes dominate the findings.

1. **Recoverability defects can trap the user.**
   - The navigation stack is saved and restored on reload, and there is no error boundary.
   - Finishing a cook, saving the record and then reloading leaves a **blank screen with no back button and no tab bar** (verified). On a phone the only way out is clearing site data.
   - Six screens crash the entire app to a white screen when they receive an unknown id (verified). Once a crashing screen is saved in the stack, the crash repeats on every reload (verified with injected state).
2. **The "today" the app is built around is fake.**
   - The date is fixed to 28 Nov 2026 18:40 (`DEMO_NOW`), and the user name (林一), weather (6°, light rain), social proof (4.8★, avatars), "paused yesterday 20:16" and "2026 · 21/24" are hard-coded.
   - Every new cooking record is stamped 2026-11-28 / 小雪 with the same food groups, whatever was cooked.
   - The app's central promise, *what to eat now*, therefore never changes. The social-proof figures would be misleading in a public release.
3. **Performance and accessibility have measurable gaps.**
   - On first load the app downloads about 2.8 MB of photos (51 of them for tabs the user has not opened), 2 MB of web fonts and 716 KB of JavaScript.
   - With fast-4G and 4× CPU throttling, Largest Contentful Paint was **10.6 s**.
   - The secondary text colour fails WCAG AA contrast in every season (102 failing elements across 13 screens).

There are also several smaller verified bugs:
- the "add a dislike" field loses focus after one character;
- English search is case-sensitive ("Daikon" finds 10, "daikon" 2, "TOMATO" 0);
- observations can be saved without a date ("0 月 0 日");
- cart quantities have no upper limit;
- the poster "Save image" button does nothing.

**Verified defects:** 26. **Potential issues needing further verification:** 10. **Strategic and enhancement recommendations:** 16.

**Top three priorities**

1. Make navigation crash-proof: add error boundaries, validate restored routes and give every screen an exit (fixes D-01 and D-02).
2. Replace the frozen demo context with real date, region and user data, and remove the fabricated metrics (S-01 and S-02).
3. Cut first-load weight: don't load hidden tabs' images, use correctly sized images, subset the fonts and split data and dictionaries (D-16 and S-07).

---

## 2. Overall application assessment

| Category | Score /10 | Reasoning (evidence-based) |
|---|---|---|
| **Functionality** | **6.0** | The core journeys work end to end (verified): browsing, cart add/adjust with validation, cooking with timers, saving and deleting records with undo, preferences with an unsaved-changes guard, and region switching. The score is held down by the P0 dead-end after reload, app-wide crashes on unknown ids, the focus-loss bug in M02, and record data that ignores the actual date, term and food groups. |
| **UX/UI** | **7.5** | Visually consistent, credible iOS-style design with a coherent token system and four seasonal palettes, plus clear empty and error states on most screens (C03, M05, R04 and R05 handle missing data well). Weaknesses: copy that contradicts the hero (the hero shows Dongpo pork but says "daikon season, good for soups"), a set-meal card that opens only one of its three dishes, a "Save image" button that does nothing, and truncation in English. |
| **Responsiveness** | **6.0** | 390–412px phones render without overflow (verified). At 320px the region label wraps one character per line and recipe stat labels are clipped. Tablet and desktop show a fixed 390×844 phone mock-up, and on a 1366×768 laptop that mock-up is taller than the window, so the tab bar falls below the fold (verified). There is no tablet or desktop layout. |
| **Code quality** | **6.5** | Strict TypeScript, clear screen IDs, a small dependency set, typed Zustand store and type-check passes. Against that: seven screens define components inside render (this causes the M02 bug), there is no error boundary, no persisted-state versioning or migration, no tests, no linter config, built artefacts are committed by hand to `docs/`, and data is stored in the display language. |
| **Performance** | **4.5** | Measured on the production build: unthrottled LCP about 1.0 s, but 10.6 s on fast 4G with 4× CPU and 25 s on slow 3G. First visit loads about 74 Unsplash images (2.8 MB), 34 font files (2.0 MB), 716 KB of JS (193 KB gzipped main chunk) and 117 SVGs. CLS is about 0 (good). Card photos are requested at 800×560 for 160px cards. |
| **Security** | **7.5** | Small attack surface: static hosting, no backend, no auth, no secrets in the repo or bundle (verified), no `dangerouslySetInnerHTML`, script-like input rendered inertly (verified), `npm audit` reports 0 production vulnerabilities. Deductions: no Content-Security-Policy, no SRI, third-party requests to Google Fonts and Unsplash without a privacy notice, and no way to clear personal data (allergies, records). |
| **Accessibility** | **6.0** | Good keyboard support: logical order, visible focus rings, focus trapped in dialogs, Escape closes (verified). It respects `prefers-reduced-motion`, sets `lang` correctly per language and labels nearly all controls. It fails contrast (ink-3 is 3.9–4.3:1; past-term labels about 2.3:1), has no `<main>` landmark, its nav titles are not headings, it has invalid `aria-controls` on tabs, unnamed progress bars, duplicate accessible names, and sizes text in px. |
| **SEO** | **3.0** (limited relevance) | A single client-rendered URL. There is no meta description, no Open Graph or Twitter tags, no favicon, manifest, robots.txt or sitemap, and no deep-linkable routes. Most SEO is irrelevant for a personal tool, but a public landing and share surface would matter for acquisition. |
| **Product maturity** | **4.0** | A well-conceived information architecture and delightful seasonal concept, but frozen demo time, a fake persona, fabricated social proof, no accounts or sync, no data export, no PWA or offline mode, and no real weather or region data. It reads as a prototype for stakeholder review. |

---

## 3. Application functionality inventory

**Architecture:** Vite 5, React 18, TypeScript (strict), Tailwind 3, Radix UI primitives (shadcn-style), Zustand with `persist` to `localStorage` (`shixu-shiyang-v1`) and lucide icons. Screens are lazy-loaded. Navigation is a custom per-tab stack: all four tab roots stay mounted, and hidden screens are made `invisible` and `inert`. There is no URL routing. The i18n layer uses a dictionary keyed by Chinese source strings, plus content swapping for recipes and ingredients. Photos are hotlinked from Unsplash through a JSON manifest. GitHub Pages serves a committed `docs/` build.

| Tab | Screen | Purpose | Tested |
|---|---|---|---|
| 节气 Seasons | J01 Home | Hero, categories, set meal and new-in cards, 4-step band, regional cuisines, countdown, social proof, seasonal shelf, resume cooking, eating guide, produce, recommendations, city hot list, story, calendar link | Yes (zh/en, 7 viewports, keyboard) |
| | J02 Search | Submit-to-search across recipes, ingredients and terms; history | Yes (12 queries incl. edge cases) |
| | J03 Region sheet | Draft region selection, apply or discard | Yes (search, no results, apply) |
| | J04 Calendar | 24-term year calendar | Rendered and scanned |
| | J05 Term detail | Term info, observation sheet | Yes (observation form) |
| | J06 Seasonal produce | Filterable produce grid | Rendered, typed search |
| | J07 Ingredient detail | Choose, store, eat, add to cart | Rendered, invalid id |
| | J08 Story | 3-scene editorial | Rendered |
| 食谱 Recipes | R01 List | Categories, cuisines, filters | Rendered, filtered |
| | R02 Detail | Ingredients, missing items to cart, steps, start cooking | Yes (cart add, double submit) |
| | R03 Prep check | Ingredients, tools and allergy gate | Yes (blocker, completion) |
| | R04 Step mode | Step-by-step, timer, measures | Yes (6 steps to finish) |
| | R05 Resume | Re-verify before resuming | Rendered, invalid id |
| | R06 Finish and record | Photo, taste, note, save, poster | Yes (save, reload, typing) |
| | R07 Technique | Technique card | Rendered, invalid id |
| 购物车 Cart | C01 Workspace | To buy / got, sources, clear | Rendered |
| | C02 Add/adjust sheet | Recipe gaps, single ingredient, manual, edit | Yes (0, 1.2.3, 99999999, typing) |
| | C03 Line detail | Sources, plan quantity | Rendered, invalid key |
| | C05 Per-recipe check | Shopping-to-cooking bridge | Rendered, invalid id |
| 我的 Me | M01 Dashboard | Cooking review, heatmap, nutrition | Rendered, axe |
| | M02 Preferences | Tastes, dislikes, allergies, tools, cuisines | Yes (draft guard, dislike input) |
| | M03 Favourites | Recipes and ingredients | Rendered, typed search |
| | M04 History | Record list, filters | Rendered, typed search |
| | M05 Record detail | Edit, delete with undo | Yes (delete, undo, edit note) |
| | M06 Observations | List, filter, delete | Yes (blank-date record display) |
| | M07 Display and help | Language, theme colour, motion, transparency, FAQ, photo credits | Yes (language switch) |
| | M08 Cooking review | Activity, time, most cooked, food groups | Rendered, axe |

**Not present (by design or missing):** accounts and authentication, a backend or API, sync across devices, payments, real geolocation, real weather, deep links or URLs per screen, PWA manifest, service worker or offline mode, data export or reset, analytics, error reporting.

**Placeholder or simulated functionality found (verified):**
- Poster "保存图片 / Save image" only closes the sheet.
- The record photo is not stored (only `photo: true`).
- Date, weather, user name, "paused yesterday 20:16", "2026 · 21/24", "4.8★" and avatars are hard-coded.
- The countdown ticks from the fixed demo clock.

---

## 4. Testing methodology and scope

**Tools:**
- Playwright with Chromium (the only browser engine available in the audit environment).
- axe-core 4.10.2 (WCAG 2 A/AA, 2.1, 2.2 AA and best-practice rules), injected at runtime and installed outside the project.
- Chrome DevTools Protocol network and CPU throttling.
- `npm audit`.
- Static code review of all 47 source files (6,773 lines).

**Environments:**
- Vite dev server for functional tests, which exposes the store as `window.__app` in development only.
- The committed production build (`docs/`), served locally, for performance tests.

**Coverage:**
- **Automated sweep:** all 25 screens plus 2 sheets, in Chinese and English (56 runs). It captured console and page errors, failed requests, overflow, untranslated text, truncation, unnamed controls, tap-target sizes, image alt text, duplicate ids and headings.
- **Scripted journeys:** search (Chinese and English, edge inputs), add to cart, quantity validation, double submit, the full cooking flow to record, reload persistence, browser back, Escape, language switch with deep stacks, region sheet, favourites with undo, the observation form, the preferences draft guard, record delete with undo, invalid route parameters (10 screens), corrupted and malformed `localStorage`, rapid tab switching, and per-keystroke typing in 9 inputs.
- **Viewports:** 320×568, iPhone 13, Pixel 7, iPad portrait and landscape, 1366×768 and 1920×1080.
- **Accessibility:** axe on 14 screens, contrast in all 4 seasonal themes, keyboard focus order (40 Tab stops), dialog focus trap, landmarks, `lang` switching and reduced motion.
- **Performance:** production build at unthrottled, fast-4G with 4× CPU, and slow-3G with 4× CPU; requests and bytes by origin, FCP, LCP and CLS.

**Limitations (what was not or could not be verified):**
- **Other browsers:** Safari/WebKit and Firefox could not be tested; only Chromium is installed. A user-reported iOS image issue on the story card could not be reproduced in Chromium.
- **Real devices:** no screen readers (VoiceOver, TalkBack), and no real-device performance or battery measurements.
- **Lighthouse:** not available. Downloading it was not permitted in the audit environment, so the Core Web Vitals figures are synthetic Playwright measurements, not field data.
- **Live site:** the GitHub Pages site could not be reached from the sandbox (egress blocked), so live HTTP headers were not inspected. The identical committed build was tested locally.
- **Development-only hooks:** some journeys used the development-only store hook to reach states quickly. Each finding states whether it was reproduced through the UI or through injected state.
- **Content accuracy:** nutrition and health claims, recipe correctness and translation quality were not checked for accuracy.

---

## 5. Functional QA findings

Reproduced issues are marked **[Verified]**, and items needing more evidence are marked **[Potential]**.

### 5.1 Navigation and state resilience

- **D-01 [Verified, P0] Blank, inescapable screen after finishing a cook and reloading.**
  - **Steps:**
    1. Recipes, then any recipe, then 开始跟做 (start cooking), and complete the steps; or start from a paused session.
    2. On R06 tap 保存记录 (save record). The "saved" screen shows.
    3. Reload the page, or let the OS evict the tab.
  - **Result:** the R06 route is restored with an ended session. It renders nothing but the status bar: no NavBar, no tab bar (R06 hides it), no buttons (`buttons: 0`). On touch devices the only way out is clearing site data. Escape works only with a hardware keyboard.
  - **Cause:**
    - `R06` renders an empty `<Page>` when `session` is missing and `state !== 'saved'`.
    - `stacks` are persisted.
- **D-02 [Verified, P1] Unknown ids crash the whole app, and a persisted crash survives reload.**
  - **Crashing screens:** R02, R03, J05, J07, C05 and R07 throw (`Cannot read properties of undefined (reading 'ings' / 'start' / 'pick' / 'art' / 'tag')`), and React unmounts the whole tree, leaving a white screen.
  - **Persisted crash:** with a persisted stack containing an invalid entry, every reload crashes again (verified by injecting a malformed stack).
  - **Screens that already cope:** C03, M05, R04 and R05 show friendly "removed / ended" states, so the pattern exists but is not applied everywhere.
  - **Realistic triggers:** a recipe, term or technique id renamed or removed in a future release while users have it in a persisted stack; corrupted storage.
- **D-05 [Verified, P2] Switching language leaves earlier-language titles in already-open screens.**
  - **Steps:** Seasons, then 汤炖 (Soups) shortcut (R01 titled 汤炖). Me, Display & help, English. Return to Seasons.
  - **Result:** the title still reads "汤炖", because route params store translated strings.
- **[Verified, informational] No URL routing.**
  - The URL never changes. Browser back leaves the app instead of going back a screen, screens can't be bookmarked or shared, and history length stays at 2.
  - Reload restores the last stack, which works (verified), and Escape pops the stack.
- **D-10 [Verified at store level, P2; UI path Potential] `startSession` ignores the requested servings and guide mode when a session already exists for that recipe.**
  - **Evidence:** requesting 5 servings for `shiitake-chicken` returned the paused session with 2 servings.
  - **UI path:** R02 offers "continue" when a session exists, so reaching R03 with different servings needs another entry path. Further investigation needed.

### 5.2 Forms and input handling

- **D-03 [Verified, P1] M02 "添加忌口 / Add a dislike" loses focus after every keystroke.**
  - **Steps:** Me, then Preferences, click the dislike field, type "mutton".
  - **Result:** only "m" is entered and focus leaves the field.
  - **Cause:** `const Card = (...) => …` is declared inside `M02()`, so the input remounts on every state change.
  - **Scope:** the same anti-pattern exists in C01, C05, J03, R01, R02 and R03, but those wrappers contain no text inputs and typing tests there passed.
- **D-06 [Verified, P2] An observation can be saved with no date.**
  - **Steps:** J05, then 记一条观察 (new observation), enter text, clear the date, save.
  - **Result:** stored with `date: ""`; M06 shows "0 月 0 日" (month 0, day 0).
- **D-23 [Verified, P3] The auto-generated observation title takes the first 8 characters** ("blank date test" becomes "blank da"), which cuts English mid-word.
- **D-07 [Verified, P2] Cart quantity has no upper bound.**
  - **Result:** 99,999,999 g is accepted and priced at ¥5,999,999.94.
  - **What works:** `0` and `1.2.3` are correctly rejected (button disabled, `aria-invalid`), and double submit does not duplicate quantities (verified).
- **D-04 [Verified, P1 for English users] Search is case- and phrase-sensitive.**
  - **Results:** "daikon" 2 / "Daikon" 10; "tomato" 2 / "TOMATO" 0; "minor snow" 0 / "Minor Snow" 1.
  - **Cause:** `String.includes` without normalisation.
  - **Also:** search runs only on submit (Enter), with no as-you-type results.
- **D-20 [Verified, P3] Search history stores any submitted query**, including a 500-character string and queries with zero results.
- **D-22 [Verified, P3] C02 manual mode shows a disabled "加入 0 项 / Add 0" CTA** before anything is chosen.
- **[Verified, works]**
  - Whitespace-only and duplicate dislikes are rejected.
  - Observation text is capped at 200 characters and record notes at 140.
  - The M02 unsaved-changes guard prompts correctly.
  - The region sheet's no-results message works.
  - Record delete, then undo, restores the record.
  - Favourite toggle, then undo, restores it.
  - Malformed JSON in storage is ignored gracefully.

### 5.3 Data correctness

- **D-09 [Verified, P2] New cooking records hard-code date, term and food groups.**
  - **Code:** `R06.save` writes `date: TODAY` ('2026-11-28'), `term: '小雪'` and `groups: ['蔬菜','蛋白质类']` for every recipe.
  - **Verified:** a new record dated 2026-11-28 / 小雪.
  - **Impact:** M01 and M08 nutrition and food-group statistics are wrong for desserts, staples, soups and so on; any real-world use would mis-date history.
- **D-08 [Verified by code and UI, P2] Photos are not kept and "Save image" is a no-op.**
  - **Photo:** R06 lets the user take or choose a photo (`URL.createObjectURL`), but the record stores only `photo: true`. M05 later shows the recipe illustration instead.
  - **Save image:** the poster's 保存图片 button calls `onOpenChange(false)` only.
  - **Cleanup:** the object URL is never revoked (D-24).
- **S-02 [Verified, product] Fabricated metrics are displayed as fact.**
  - **What's shown:** "4.8★★★★★", avatar initials 林/周/陈, "{n} cooked" (summed seed data), "Loved by home cooks", "今日 6° 小雨转阴" (6°, light rain then cloudy) and "昨日 20:16 暂停" (paused yesterday at 20:16).
  - **Context:** acceptable in a demo, misleading in production (consumer-protection and trust risk).

### 5.4 Console, network and runtime

- **D-14 [Verified, P3]** A React warning appears on every load: ``React does not recognize the `fetchPriority` prop`` (the J01 hero `<img>`; React 18 expects `fetchpriority`).
- **D-15 [Verified, P3]** In English, i18n warnings on every screen: missing `"、"` and double-translated cuisine labels (`tr("Zhejiang")` and similar, because J01 calls `tr()` on already-localised content).
- **[Verified]** No failed network requests and no 4xx/5xx responses in any sweep.
- **[Verified]** Rapid tab switching (30 switches) kept the state consistent.

---

## 6. UX/UI audit

**Strengths (observed):**
- **Strong visual identity:** a coherent token system (radii, type scale, shadows, Liquid-Glass surfaces) and seasonal themes that change the whole palette smoothly.
- **Thoughtful micro-flows:**
  - The prep check (R03) blocks with a specific reason ("还没确认「番茄」在手边", tomato not yet confirmed as on hand) and scrolls to it.
  - The step mode has thumb-zone actions and timers that never auto-advance.
  - The cart explains the effect of changes ("全清单 300 g → 500 g", full list 300 g → 500 g).
  - Destructive actions use a confirm dialog plus undo.
- **Graceful states on many screens:** "该条目已从清单移除" (item removed from the list), "这次跟做已经结束或无法恢复" (this cooking session has ended or can't be resumed), and dedicated empty states in M03 and M04.
- **Photography:** real photos for 52 of 53 dishes and 72 ingredients give the app credibility.

**Issues and opportunities:**

| Ref | Observation | Why it matters | Recommendation |
|---|---|---|---|
| U-01 | The hero shows Dongpo pork but the copy says "萝卜当季，适合炖汤 / Daikon season: perfect for soups" (verified). | Mixed message reduces trust in "what to eat now". | Bind hero copy to the featured dish, or feature a daikon dish. |
| U-02 | The set-meal card lists three dishes and a combined price, but tapping opens only the first dish (verified in code and UI). | Users expect to see or cook the whole set. | Open a set view (three dishes, combined shopping-list add) or a filtered R01. |
| U-03 | The home page is very long: 15 sections, with heading-level cards such as "Popular regional cuisines", "Countdown" and "Loved by home cooks" before the core "这个节气吃什么" (what to eat this term) list. | The core value, today's seasonal recipes, sits below five promotional blocks, which costs scroll effort. | Move "这个节气吃什么" directly under categories; merge countdown and next-term prep into the hero badge; drop or validate the social-proof strip. |
| U-04 | The two "See all" buttons on the two-up cards go to the same list; "Popular regional cuisines → See all" switches tab instead of pushing (verified). | Inconsistent navigation model. | Keep navigation within the current tab, or label it "Go to Recipes". |
| U-05 | Observations can only be created from J05; M06 (Seasonal notes) has a "+" only in its header and no empty-state prompt (sweep screenshot). | Discoverability of a differentiating feature. | Add a clear "write a note" CTA on M06 and J01. |
| U-06 | The C02 primary CTA reads "Add 0" when nothing is selected (D-22). | Looks broken. | Show "Choose ingredients" disabled text, or hide the button. |
| U-07 | English truncation: the brand bar city ("Hangz…"), set-meal bullets, R01 descriptions, C01 names and M04 notes (verified, 30+ truncated strings). | English users lose information. | Allow two lines in key places, and shorten the brand name or hide it on narrow widths. |
| U-08 | The hero photo and the "Today's pick" chip are two separate focus and tap targets to the same destination (verified keyboard log). | Redundant stops for keyboard and screen-reader users. | Make one of them `aria-hidden` and `tabIndex=-1`. |
| U-09 | Onboarding: none. A first-time user lands as "林一" in Hangzhou with prefilled preferences, history and a cart (verified seeded state). | A real user would see someone else's data and allergies set to "none", which is risky for allergy safety. | First-run flow covering region, household size, allergies and dislikes, with an empty history. |
| U-10 | Search requires Enter, with no live suggestions as you type (code). | Mobile users expect type-ahead. | Debounced live results, normalised matching (D-04), pinyin and alias support. |
| U-11 | The "Save image" and photo features promise more than they deliver (D-08). | Broken promises erode trust. | Implement or remove. |

---

## 7. Responsive design assessment

| Viewport | Result | Evidence |
|---|---|---|
| 320×568 (small phone) | **Issues.** The "所在地区" (region) label wraps one character per line in the hero header, the headline breaks to a lone "的" on its own line, and R02 stat labels ("准备+烹饪", prep + cook) are clipped. No horizontal page overflow. | `vp-320x568*.png` |
| 390×664 iPhone 13 / 412×839 Pixel 7 | **Good.** Full-bleed, safe-area aware, no overflow, tab bar reachable. | Verified metrics: 0 overflowing elements |
| iPad 810×1080 / landscape 1080×810 | **Phone mock-up** (390×844) centred on a gradient. Functional but wastes about 50% of the screen, with no tablet layout. In landscape the page scrolls (document 892 px tall). | Verified |
| Laptop 1366×768 | **Issue.** The 844 px frame is taller than the 768 px viewport, so the tab bar is below the fold and the outer page scrolls. | Verified: `docScrollH` 892 > 768 |
| Desktop 1920×1080 | Phone mock-up with a decorative frame and a fake "9:41" status bar. | Verified |

**Assessment:** the mobile experience is properly designed for mobile, not a compressed desktop layout. The tablet and desktop experience is a presentation mock-up rather than a product layout. For production:
- render full-width on all sizes, or use a responsive two-pane layout (list and detail) from about 768px;
- remove the fake status bar outside the demo context;
- scale the frame to the viewport height where the mock-up is kept.

**Touch targets:** WCAG 2.2 AA requires 24×24 px. Under that minimum:
- J01 English region button: 94×18;
- C02 "common" suggestion links: 26–61 × 18;
- C03 "Ingredient & buying tips": 18 px tall;
- J02 history rows: 22 px tall, although they span 262 px.

M01 and M08 have 40+ targets between 24 and 44 px (heatmap cells), which is acceptable under 2.2 AA but below Apple's 44 pt guidance.

---

## 8. Technical architecture and code quality review

**Strengths:**
- Strict TypeScript, and `tsc --noEmit` passes.
- A small, mainstream dependency set: React, Radix, Zustand, Tailwind.
- Screen-level code splitting (55 chunks).
- A typed store with clear actions; `safeStorage` wrapper for private-mode safety.
- Design tokens via CSS variables (enabling the seasonal themes).
- Readable naming that follows the IA (J/R/C/M).
- Content data separated from screens.

**Concerns:**

| Ref | Area | Finding | Risk | Recommendation |
|---|---|---|---|---|
| T-01 | Resilience | No React error boundary anywhere (verified: any throw unmounts the root). | A white-screen of death for users (D-02). | A root boundary plus a per-screen boundary with "Back" and "Home" recovery; log errors. |
| T-02 | Persisted state | `persist` has no `version` or `migrate`; the whole navigation stack (`stacks`, `tab`) and route params are persisted; nested objects merge shallowly. | Schema changes break returning users (D-01, D-02, D-05). | Persist only domain data (prefs, cart, records, sessions, favourites, settings); validate restored routes against `SCREENS` and data; add `version` with migrations. |
| T-03 | Component design | Seven components declared inside render (C01 `Row`, C05 `Item`, J03 `CityRow`, M02 `Card`, R01 `Group`, R02 `IngRow`, R03 `Group`). | Remounts on every render: lost focus (D-03), lost internal state, wasted work. | Hoist to module scope and pass props. |
| T-04 | Time source | Two clocks: `DEMO_NOW`/`TODAY` (27 references across 9 files) for terms, stats and records, versus `Date.now()` for sessions and timers. | Inconsistent "now" (for example "paused about 22 hours ago" against a fixed demo date), wrong record dates (D-09). | A single injectable `clock` service; demo mode as a flag. |
| T-05 | i18n data model | Records and observations are stored in the display language (`localizeRecords`); route params hold translated strings; the dictionary is keyed by Chinese source text; `tr()` is called on already-translated content (console warnings). | Data corruption risk when switching language; stale titles (D-05). | Store language-neutral ids and keys; translate at render; ICU-style keys. |
| T-06 | Hard-coded content | Demo persona, weather, rating, "2026 · 21/24", "11 月 28 日" (28 Nov) strings in screens; 10 hard-coded `'xiaoxue'`/`'小雪'` references in screens and components. | The product cannot work outside 28 Nov 2026. | Derive from the current term and real data sources. |
| T-07 | Tooling | No tests (unit, integration or e2e), no ESLint or Prettier config (2 `eslint-disable` comments exist), 13 `as any` casts, `noUnusedLocals: false`. | Regressions such as D-01 to D-03 go unnoticed. | Vitest for store and lib; Playwright smoke tests per screen (the audit scripts are a ready starting point); ESLint with `react-hooks`. |
| T-08 | Build and deploy | `docs/` build artefacts are committed by hand; a stray `vite5.log` is tracked; `index.html` `theme-color` is stale (`#160E2E`, the old purple), overwritten at runtime. | Drift between source and the deployed site; noisy diffs. | GitHub Actions build and Pages deploy; remove `docs/` and log files from the repo. |
| T-09 | Memory | `URL.createObjectURL` in R06 is never revoked. | Minor leak per photo. | Revoke on unmount or replace. |
| T-10 | Data shape | `photos.json` (88 KB raw, long `ixid` URLs) and the English dictionaries (`en.ts` 52 KB, `en-recipes.ts` 27 KB, `en-content.ts` 22 KB) are bundled into the main chunk for all users. | Larger JS for Chinese users who never need English. | Split per language and lazy-load the photo manifest. |
| T-11 | Scalability | All 53 recipes and 120+ ingredients are compiled into JS; search is a linear scan; the stats engine recomputes from all records. | Fine at this size, but won't scale to a real catalogue. | Move content to a CMS or JSON endpoint with pagination and a search index when content grows. |

---

## 9. Performance assessment

These are synthetic measurements (Playwright, Chromium, production build served locally, iPhone 13 emulation, cold cache). They are not field Core Web Vitals.

| Condition | Load event | Home H1 rendered | FCP | LCP | CLS |
|---|---|---|---|---|---|
| Unthrottled | 475 ms | 1,305 ms | 556 ms | 1,040 ms | 0 |
| Fast 4G (1.6 Mbps, 150 ms) + 4× CPU | 4,671 ms | 6,584 ms | 4,856 ms | **10,628 ms** | 0.001 |
| Slow 3G (400 kbps, 400 ms) + 4× CPU | 17,984 ms | 25,067 ms | 18,224 ms | **25,064 ms** | 0.001 |

**Transfer on first visit (unthrottled, after about 3 s):**

| Origin | Requests | Size |
|---|---|---|
| images.unsplash.com | 55 | 2,829 KB |
| fonts.gstatic.com | 34 | 2,023 KB |
| Local JS | 23 | 716 KB (main chunk 607 KB raw, 193 KB gzipped) |
| Local SVG images | 23 | 303 KB |
| fonts.googleapis.com (CSS) | 1 | 182 KB |

**Highest-impact improvements:**

1. **Stop hidden tabs from loading.** All four tab roots mount at startup. **51 of the Unsplash images loaded at startup belong to hidden tabs** (verified: 94 `<img>` in `inert` tabs, 51 loaded). Mount tab roots on first visit, or render hidden images with `loading="lazy"` plus `content-visibility`, or don't render inactive tabs.
2. **Right-size images.** Cards render 160×176 px but request 800×560; ingredient thumbnails render at 72 px but request 400×400. Add `srcset`/`sizes` using imgix `w` parameters (for example 320, 480 and 800) plus `fm=webp/avif` (`auto=format` already present).
3. **Fonts.** Noto Sans SC (4 weights) and Noto Serif SC (2 weights) produce 34 font files (2 MB). Options: reduce to 2 weights, rely on system CJK fonts (PingFang, Noto CJK are preinstalled on most phones), or self-host subsetted fonts. `display=swap` is set, which is good.
4. **JavaScript.** Split English dictionaries and content into a lazy chunk, move `photos.json` out of the main bundle, and consider preloading the J01 chunk.
5. **Make the LCP image (hero) cheap.** Serve a 390-wide `srcset` candidate with `fetchpriority="high"` (correct the attribute casing, D-14) and preconnect to `images.unsplash.com`.
6. **Caching and offline.** There is no service worker. Hashed assets are cacheable; add a PWA service worker for repeat visits and offline cooking mode.

**What still needs measuring:** real-user CWV (CrUX/RUM), INP during step mode and timer, long tasks on low-end Android, memory over a long cooking session.

---

## 10. Security assessment

| Ref | Area | Finding | Severity | Status |
|---|---|---|---|---|
| SEC-01 | Architecture | Static SPA on GitHub Pages; no backend, auth, server API or database. Authentication, authorisation, CSRF, SQL injection and session-hijack classes are **not applicable** today. | Info | Verified |
| SEC-02 | XSS | No `dangerouslySetInnerHTML`, `innerHTML` or `eval` in `src` (verified by grep). Script-like input in search and observations was stored and rendered as inert text, and no dialog fired (verified). | Info (good) | Verified |
| SEC-03 | Secrets | No API keys or tokens in `src`, `docs` or `index.html` (verified by grep for `Client-ID`, `access_key`, `secret` and `api.unsplash.com`). The Unsplash key used for the photo search lives in the environment proxy, outside the repo. | Info (good) | Verified |
| SEC-04 | Dependencies | `npm audit --omit=dev`: **0 vulnerabilities**. Dev dependencies not audited separately. | Info | Verified |
| SEC-05 | Headers | No Content-Security-Policy (neither header nor `<meta>`), no Subresource Integrity on the Google Fonts stylesheet. GitHub Pages can't set custom headers, but a `<meta http-equiv="Content-Security-Policy">` is possible. Live headers were not inspected (host blocked from the sandbox). | Medium | Verified (source) / Potential (live) |
| SEC-06 | Privacy / GDPR | Every page view sends the visitor's IP to Google Fonts and Unsplash; there is no privacy notice. German courts have ruled that embedding Google Fonts without consent breaches GDPR (LG München, 2022). | Medium (if serving EU users) | Verified (requests) |
| SEC-07 | Personal data at rest | Allergies, preferences, records and notes are stored unencrypted in `localStorage`, readable by any script on the origin. Acceptable for local-only data, but there is no "clear my data" or export control (verified: none in M07). | Low | Verified |
| SEC-08 | Shared origin | `nchain85-boop.github.io` hosts all of this user's Pages sites under one origin, so `localStorage` is shared with any other project on that account. | Low | Verified (by URL structure) |
| SEC-09 | File input | The R06 photo input accepts `image/*`, keeps it in memory only and never uploads it. No server-side risk. | Info | Verified |
| SEC-10 | Rate limiting / API abuse | Not applicable (no API). Photo hotlinks rely on Unsplash's CDN. | Info | — |

No critical security vulnerabilities were identified. The main risks are privacy and compliance, plus the absence of defence-in-depth headers.

---

## 11. Accessibility and SEO review

### 11.1 Accessibility (WCAG 2.2 AA)

**Automated (axe-core, 14 screens):**

| Rule | Impact | Nodes | Screens |
|---|---|---|---|
| `color-contrast` | Serious | 102 | 13 of 14 |
| `region` (content outside landmarks) | Moderate | 205 | All |
| `aria-valid-attr-value` (Radix tabs `aria-controls` pointing at unmounted panels) | Critical | 2 | J02, M08 |
| `aria-progressbar-name` | Serious | 3 | M01 |
| `image-redundant-alt` | Minor | 4 | R02 |

**Contrast by theme (verified):**

| Pairing | Measured contrast |
|---|---|
| `ink-3` secondary text on white | Winter 4.32, Spring 4.18, Summer about 4.2, Autumn 4.32 |
| `ink-3` on the tinted page background | 3.93–4.21 |
| "Past term" labels (reduced opacity, J04) | About 2.3 |
| "NEW" pill (primary on primary-soft) | Spring 4.41, Summer 4.41, Autumn 4.19 |

AA requires 4.5:1 for normal text.

**Manual (verified):**
- ✅ Keyboard: logical Tab order through the home page (40 stops), visible focus outline on every stop, focus trapped in sheets, Escape closes, hidden screens are `inert` (no focus leaks).
- ✅ `html[lang]` switches between `zh-CN` and `en`; `document.title` is localised.
- ✅ `prefers-reduced-motion` is adopted on first run and the snowfall is removed.
- ✅ Nearly all icon buttons have `aria-label`; no unlabelled controls were found in the sweep.
- ❌ No `<main>` landmark (0 found). NavBar titles are `<div>`, not headings, so J06, M03, M06 and R01 have **no headings in view**.
- ❌ Text sizes are in px (a 200% root font size had no effect), so browser text-size preferences and iOS Dynamic Type are ignored. Pinch-zoom still works.
- ❌ Duplicate accessible names: regional cards read "浙菜 浙菜" (Zhejiang twice); the hero photo and chip are duplicate stops.
- ❌ Several targets are below 24 px (see section 7).
- ⚠️ Timer finish relies on visual change; `aria-live="off"` on the timer region (R04). Consider an assertive announcement when time is up.
- ⚠️ Screen-reader behaviour (VoiceOver, TalkBack) was **not tested**.

### 11.2 SEO and discoverability

SEO relevance is limited, because this is a personal, stateful tool. If the product will acquire users through search or sharing, it currently has:
- one URL with no per-recipe or per-term pages (client-only rendering, no routes);
- `<title>时序食养</title>` only, with no meta description, canonical, Open Graph or Twitter card tags;
- no favicon, `apple-touch-icon` or web app manifest (`apple-mobile-web-app-capable` is set, but there is no icon);
- no `robots.txt`, `sitemap.xml` or structured data (`Recipe` schema would be highly relevant).

**Recommendation:** if acquisition matters, add pre-rendered public recipe and term pages with `Recipe` JSON-LD and OG images. Keep the personal app parts (cart, records) out of the index.

---

## 12. Product strategy and feature recommendations

**Assumptions** (from the app and README):
- The audience is home cooks, initially in China (Hangzhou default) and bilingual users.
- The value proposition is "eat in tune with the season": what's in season now, what to cook, what to buy, and a record of what you cooked.
- There is no stated business model, so none is assumed.

**Does it solve the problem?** In concept, yes. The shopping-to-cooking bridge (C05), prep check (R03) and seasonal produce (J06/J07) are genuinely differentiated. In practice the frozen date means the seasonal promise never changes, which undermines the core value.

| Ref | Recommendation | Value |
|---|---|---|
| S-01 | **Real time and real place.** Derive the term from the device clock (the Meeus calculation already exists in `lib/solar.ts`); optional geolocation or region; real weather (for example QWeather or Open-Meteo). | Makes the core promise true and daily-relevant. |
| S-02 | **Remove or ground the social proof.** Drop "4.8★ / 12,540 cooked / avatars" until real data exists. | Trust; avoids misleading claims. |
| S-03 | **First-run onboarding** (region, household, allergies, dislikes, equipment) and an empty starting state instead of the 林一 persona. | Personal relevance; allergy safety. |
| S-04 | **Weekly seasonal meal plan**, generating one merged shopping list from the set-meal concept. | Converts inspiration into routine; natural retention loop. |
| S-05 | **Notifications for term changes** ("大雪 in 2 days, stock up on…") through a PWA push service. | Re-engagement anchored to the 24-term rhythm, the product's unique hook. |
| S-06 | **Shareable recipe and term pages and a working poster** (canvas render to PNG). | Organic acquisition; fixes D-08. |
| S-07 | **PWA**: manifest, icons, offline cooking mode, wake-lock during steps. | Cooking happens with messy hands and patchy kitchen Wi-Fi. |
| S-08 | **Data portability**: export and import JSON, "clear all data". | User control; GDPR-style rights. |
| S-09 | **Accounts and sync (optional, later)**: back up records and cart across devices; share a cart with household members. | Household shopping is collaborative. |
| S-10 | **Smarter search**: type-ahead, case and diacritic folding, pinyin ("luobo"), synonyms (radish ↔ daikon ↔ 萝卜). | Discoverability, especially in English. |
| S-11 | **Nutrition credibility**: cite sources for nutrition and health claims, add a disclaimer, and compute record food groups from recipe ingredients (D-09). | Health content needs accuracy. |
| S-12 | **Content scale-up**: 53 recipes is thin for 24 terms (about 2 per term). Prioritise 3–5 hero recipes per term. | Depth of value. |
| S-13 | **Tablet and kitchen mode**: landscape two-pane step view and larger timers. | Tablets are common kitchen devices. |
| S-14 | **Analytics and error reporting** (privacy-respecting): funnel from browse to cart to cook to record. | Evidence for prioritisation. |
| S-15 | **Accessibility of cooking mode**: voice "next step" and a spoken timer. | Hands-free cooking is a strong differentiator. |
| S-16 | **Regional depth**: show the local-data status per city (several cities show "本地资料暂缺", no local data) and invite contributions. | Turns a gap into community engagement. |

---

## 13. Consolidated prioritised issue register

**Legend:**
- **Status:** V = verified (reproduced or confirmed in code and UI); P = potential (needs further investigation).
- **Complexity:** S = small (under ½ day), M = medium (1–3 days), L = large (over 3 days).

### 13.1 Defects

| ID | Page / component | Category | Problem | Evidence / reproduction | Why it matters | Recommended solution | Priority | Complexity | Status |
|---|---|---|---|---|---|---|---|---|---|
| D-01 | R06, persisted navigation | Functional / resilience | Blank, inescapable screen after saving a cooking record and reloading | §5.1 steps; 0 buttons rendered | User trapped; app unusable on that tab without clearing data | Render a proper "already saved / ended" state with exits; replace the R06 route after save; validate restored routes | **P0** | S | **Fixed ✔** (re-verified) |
| D-02 | R02, R03, J05, J07, C05, R07; App root | Resilience | Unknown ids crash the entire app; a persisted crash repeats on reload | Injected params and stack; page errors listed in §5.1 | White screen of death after data changes or corrupted storage | Error boundaries; guard each screen like C03, M05 and R05; sanitise the restored stack | **P1** | M | **Fixed ✔** (re-verified) |
| D-03 | M02 dislike input | Functional / code | Field loses focus after each keystroke | Type "mutton" → "m" | Can't add custom dislikes, which can matter for food safety | Hoist `Card` out of render (and the other 6 inline components) | **P1** | S | **Fixed ✔** (re-verified) |
| D-04 | J02 search (English) | Functional | Case- and phrase-sensitive matching | daikon 2 / Daikon 10; TOMATO 0 | English users get false "no results" | Normalise (lowercase, trim, NFKC); token match | **P1** | S | **Fixed ✔** (re-verified) |
| D-05 | Navigation stacks, i18n | Functional / i18n | Stale-language titles after a language switch | 汤炖 title persists in English | Mixed-language UI; broken "fully English" promise | Store keys in params and translate at render; or reset stacks on switch | P2 | S | **Fixed ✔** (re-verified) |
| D-06 | J05 observation sheet | Validation | Saves with an empty date → "0 月 0 日" | §5.2 | Corrupt data in the user's journal | Require a valid date; default to today | P2 | S | **Fixed ✔** (re-verified) |
| D-07 | C02 quantity | Validation | No maximum; 99,999,999 accepted, ¥6M estimate | §5.2 | Nonsense totals, accidental typos | Sensible max per unit; confirm unusually large values | P2 | S | **Fixed ✔** (re-verified) |
| D-08 | R06 photo, poster | Incomplete feature | Photo not stored; "Save image" does nothing | Code lines 39 and 98; UI | Broken promise; user loses their photo | Persist the photo (IndexedDB) and render the poster to PNG; or remove both | P2 | M | **Fixed ✔** (re-verified) |
| D-09 | R06 save, M01, M08 stats | Data integrity | Record date, term and food groups hard-coded | New record = 2026-11-28 / 小雪 / 蔬菜+蛋白质 | Wrong history and nutrition stats | Use real date, current term, and groups derived from ingredients | P2 | S | **Fixed ✔** (re-verified) |
| D-10 | Store `startSession` | Logic | Existing session overrides requested servings and guide | Store call: requested 5, got 2 | Wrong quantities in step mode | Ask "resume or restart?"; update serves on restart | P2 | S | **Fixed ✔** (re-verified) |
| D-11 | J01 header and hero, R02 stats @320px | Responsive | Vertical label wrap, orphan glyph, clipped labels | `vp-320x568` screenshots | Small-phone users (SE, mini) see broken layout | `whitespace-nowrap` with truncation; responsive headline size; 2-line stat labels | P2 | S | **Fixed ✔** (re-verified) |
| D-12 | Desktop frame | Responsive | 844px phone frame exceeds a 768px laptop viewport; tab bar off-screen | `docScrollH` 892 > 768 | Desktop visitors see a cropped app | Scale the frame to the viewport, or use a responsive layout | P2 | S | **Fixed ✔** (re-verified) |
| D-13 | Global tokens (`ink-3`, past-term opacity, NEW pill) | Accessibility | Contrast 2.3–4.4:1 in all seasons | axe: 102 nodes | WCAG 1.4.3 failure; readability | Darken `--c-ink-3` per season to ≥4.5:1; avoid opacity on text | P2 | S | **Fixed ✔** (re-verified) |
| D-16 | App shell (all tabs mounted) | Performance | 51 hidden-tab photos load at startup | 94 imgs in inert tabs, 51 loaded | About 1.9 MB wasted; slower LCP on mobile data | Mount tabs lazily, or defer images in inactive tabs | P2 | S | **Fixed ✔** (re-verified) |
| D-17 | J02/M08 tabs, M01 progress | Accessibility | Invalid `aria-controls`; unnamed progress bars | axe critical and serious | Screen-reader errors | Use `forceMount` or remove `aria-controls`; add `aria-label` | P3 | S | **Fixed ✔** (re-verified) |
| D-18 | NavBar, layout | Accessibility / semantics | No `<main>`; titles not headings | 0 `main`; J06/M03/M06/R01 lack headings | Navigation by landmark or heading impossible | `<main>` per screen; NavBar title as `<h1>` | P3 | S | **Fixed ✔** (re-verified) |
| D-14 | J01 hero `<img>` | Code | `fetchPriority` React warning | Console on every load | Noise; attribute ignored | Use lowercase `fetchpriority` | P3 | S | **Fixed ✔** (re-verified) |
| D-15 | J01, i18n | Code / i18n | Missing-key warnings (`、`, double-translated cuisine names) | Console in English | Noise; hides real missing keys | Use `sep()`; don't `tr()` already-localised labels | P3 | S | **Fixed ✔** (re-verified) |
| D-19 | J01, R01, C01, M04 (English) | UX / i18n | Truncated English names and descriptions; brand bar city "Hangz…" | 30+ truncated strings | Lost information | Two-line clamps; shorter brand on narrow widths | P3 | S | **Fixed ✔** (re-verified) |
| D-20 | J02 history | UX | Stores 500-character and zero-result queries | §5.2 | Clutter | Cap length; store only queries that returned results | P3 | S | **Fixed ✔** (re-verified) |
| D-21 | J01 hero, regional cards | Accessibility | Duplicate focus stops and duplicated names ("浙菜 浙菜") | Keyboard log | Verbose for screen readers | `aria-hidden` the decorative label; one link per destination | P3 | S | **Fixed ✔** (re-verified) |
| D-22 | C02 manual mode | UX | Disabled CTA "加入 0 项 / Add 0" | Screenshot | Looks broken | Contextual disabled label | P3 | S | **Fixed ✔** (re-verified) |
| D-23 | J05 observation | UX | Auto-title cuts at 8 characters mid-word | "blank da" | Ugly titles in English | Word-aware truncation or require a title | P3 | S | **Fixed ✔** (re-verified) |
| D-24 | R06 | Code | Object URL never revoked | Code | Minor memory leak | `URL.revokeObjectURL` | P3 | S | **Fixed ✔** (re-verified) |
| D-25 | Touch targets (C02 links, C03 tips link, J01 English region) | Accessibility | Below 24 px | Sweep measurements | WCAG 2.5.8 failure | Increase hit area (padding or min-height 44) | P3 | S | **Fixed ✔** (re-verified) |
| D-26 | `index.html`, repo | Hygiene | Stale `theme-color` `#160E2E`; tracked `vite5.log` | File inspection | Wrong browser-chrome colour before JS runs | Update meta; untrack the log | P3 | S | **Fixed ✔** (re-verified) |
| D-27 | App shell, all sheets | Functional | Pressing Escape to close a sheet also popped the screen underneath (found while verifying the D-08 fix) | Open the poster sheet on R06 and press Escape: R06 was closed along with the sheet | Keyboard users lose their place | Escape handler runs in the capture phase and ignores Escape while any dialog is open | P2 | S | **Fixed ✔** (re-verified) |

### 13.2 Potential issues (require further investigation)

| ID | Area | Concern | How to verify | Priority if confirmed |
|---|---|---|---|---|
| P-01 | J01 story card on iOS Safari | User reported an image not displaying; not reproducible in Chromium. The card was rebuilt with a fixed-size image. | Test on a real iPhone (Safari and in-app browsers) | P2 |
| P-02 | Cross-browser | Safari/WebKit and Firefox untested (backdrop-filter, `inert`, `dvh`, CSS `var()` in SVG presentation attributes) | BrowserStack or real devices | P2 |
| P-03 | Real-device performance | Synthetic throttling only; no INP or long-task data | Lighthouse and WebPageTest on a Moto G-class device; RUM | P2 |
| P-04 | Screen readers | VoiceOver and TalkBack not tested (sheet announcements, timer, charts) | Manual testing with screen readers | P2 |
| P-05 | Timers in background | Timer accuracy when the tab is backgrounded or the screen locks; no Wake Lock | Real-device test across a 10-minute timer | P2 |
| P-06 | Storage quota and private mode | `safeStorage` swallows errors, so data may silently not persist | Safari private mode; quota exhaustion test | P3 |
| P-07 | Live hosting headers | Couldn't reach GitHub Pages from the sandbox | `curl -I` the live URL; securityheaders.com | P3 |
| P-08 | Unsplash licence and guidelines | Attribution only in Settings; hotlinking and download-tracking compliance | Review against Unsplash API Guidelines | P2 |
| P-09 | Nutrition and health copy | Claims (for example vitamin C per 100 g, "健脾养胃" spleen and stomach benefits) unverified | Nutritionist review; cite sources | P2 |
| P-10 | `startSession` UI reachability | Whether any UI path reaches R03 with a different serving count while a session exists | Trace C05 → R03 and other entry points | P2 |

### 13.3 Summary counts

- **Verified defects:** 27 (D-01 to D-27; D-27 was found during remediation): **1 P0, 3 P1, 11 P2, 12 P3**. **All 27 are fixed and re-verified** (see the remediation log).
- **Potential issues:** 10 (P-01 to P-10).
- **Enhancements and strategy:** 16 (S-01 to S-16), 11 UX items (U-01 to U-11) and 11 technical items (T-01 to T-11). These are improvements, not defects.

---

## 14. Recommended improvements

**Reliability**
- Error boundaries (T-01).
- Route validation and persisting only domain data (T-02).
- Guards on every id-driven screen (D-02).
- R06 post-save state (D-01).

**Correctness**
- Real clock (T-04, S-01).
- Record data derived from the recipe (D-09).
- Search normalisation (D-04).
- Input bounds (D-06, D-07).
- Language-neutral storage (T-05).

**Performance**
- Lazy tab mounting (D-16).
- `srcset` images.
- Font diet.
- Split dictionaries and manifest (§9).

**Accessibility**
- Contrast tokens (D-13).
- Landmarks and headings (D-18).
- ARIA fixes (D-17).
- Target sizes (D-25).
- rem-based type.

**Trust**
- Remove fabricated metrics (S-02).
- Implement or remove the poster and photo features (D-08).
- Privacy notice and data controls (SEC-06, SEC-07, S-08).

**Engineering**
- Tests and CI deploy (T-07, T-08).
- Hoist inline components (T-03).

---

## 15. Quick wins (each under half a day)

1. Fix the R06 blank state: render "Record saved" with "Back to Seasons" when the session has ended, and replace the route after saving (D-01).
2. Hoist `Card` in M02 (and the other six inline components) (D-03).
3. Lowercase and trim search terms (D-04).
4. Validate the observation date and cap cart quantity (D-06, D-07).
5. `fetchpriority` casing, `sep()` instead of `tr("、")`, and no double `tr()` (D-14, D-15).
6. Darken `--c-ink-3` in all four seasonal blocks; remove opacity on past-term text (D-13).
7. Add `<main>` and make the NavBar title an `<h1>` (D-18).
8. Defer images in hidden tabs: mount tab roots on first visit (D-16).
9. Record date and term from the current clock and term; food groups from recipe ingredients (D-09).
10. Update `theme-color`, remove `vite5.log`, add a favicon, meta description and OG tags (D-26, §11.2).
11. Remove the "4.8★ / avatars" strip or label it as sample data (S-02).

---

## 16. Longer-term improvements

- **Real-time, real-place product:** device clock, region detection, weather integration (S-01).
- **Onboarding and personalisation from an empty state** (S-03).
- **URL routing** (for example a hash or memory router mirrored to the URL): deep links, browser back and shareable recipe and term pages (§5.1, S-06).
- **PWA:** manifest, icons, service worker, offline cooking, wake-lock, push for term changes (S-05, S-07).
- **Data layer refactor:** language-neutral store, versioned persistence with migrations, IndexedDB for photos (T-02, T-05, D-08).
- **Responsive tablet and desktop layouts** (§7, S-13).
- **Test pyramid and CI/CD** (T-07, T-08).
- **Content platform:** CMS-backed recipes, search index, more recipes per term (T-11, S-12).
- **Optional accounts and sync**, plus a shared household cart (S-09).
- **Privacy:** self-hosted fonts, consent or notice, export and delete (SEC-06, S-08).

---

## 17. Production-readiness assessment

**Verdict: not production-ready.** It is ready as a high-fidelity prototype for stakeholder review and usability testing.

**Blocking before a public release:**
1. D-01 (P0) and D-02 (P1): the app can become unusable through normal use and after content updates.
2. The fixed demo context (T-04, T-06, S-01): the core seasonal value doesn't track real time, and records are mis-dated (D-09).
3. Fabricated social proof and the seeded persona (S-02, S-03): risk to trust and compliance.
4. D-03 and D-04: core input and search defects.
5. The privacy notice and third-party disclosure (SEC-06), if serving users in the EU, UK or another jurisdiction with similar rules.

**Strongly recommended before release:**
- Contrast and semantic accessibility fixes (D-13, D-17, D-18, D-25).
- First-load performance work (D-16 and §9), aiming for LCP under 2.5 s on 4G.
- Automated smoke tests in CI, and validation on WebKit and real devices (P-01 to P-05).

---

## 18. Recommended implementation roadmap

### Stage 1 – Critical fixes (about 1 week)

| Change | Why | Expected outcome | Priority | Effort | Dependencies |
|---|---|---|---|---|---|
| Error boundaries (root and per screen) with Back/Home recovery | White-screen crashes (D-02) | No unrecoverable crash | P1 | M | — |
| Guard every id-driven screen (J05, J07, R02, R03, R07, C05) | Crashes on unknown ids | Friendly "not found" states | P1 | S | — |
| R06 ended-session state, and route replacement after save | Dead-end screen (D-01) | User can always leave | P0 | S | — |
| Sanitise the restored navigation stack; persist only domain data; add `version` | Persisted crashes, stale titles (D-02, D-05) | Safe upgrades | P1 | M | Error boundaries |
| Hoist inline components (M02 first) | Focus loss (D-03) | Inputs work | P1 | S | — |
| Normalised search | False negatives (D-04) | Reliable English search | P1 | S | — |

### Stage 2 – Essential improvements (2–3 weeks)

| Change | Why | Expected outcome | Priority | Effort | Dependencies |
|---|---|---|---|---|---|
| Single clock service; real date and term; records use real date, term and groups | Core value and data integrity (T-04, D-09) | App reflects "now" | P1 | M | Stage 1 store changes |
| Remove fabricated metrics and the seeded persona; first-run onboarding | Trust, allergy safety (S-02, S-03) | Credible personal app | P1 | M | Clock service |
| Validation: observation date, cart quantity bounds | Data quality (D-06, D-07) | Clean data | P2 | S | — |
| Implement or remove photo persistence and the poster PNG | Broken promises (D-08) | Feature integrity | P2 | M | IndexedDB layer |
| Contrast tokens, landmarks, headings, ARIA, targets | WCAG AA (D-13, D-17, D-18, D-25) | AA conformance on audited checks | P2 | S | — |
| Lazy tab mounting, `srcset`, fonts, split i18n | First-load cost (§9) | LCP under 2.5 s on 4G (target, to measure) | P2 | M | — |
| Language-neutral storage | i18n integrity (T-05) | Safe language switching | P2 | M | Persist versioning |
| Privacy notice; "clear my data"; export | Compliance (SEC-06, SEC-07) | User control | P2 | S | — |
| Tests (Vitest and Playwright smoke) and a CI build/deploy to Pages | Regression safety (T-07, T-08) | Confidence for each release | P2 | M | — |

### Stage 3 – Experience optimisation (3–4 weeks)

| Change | Why | Expected outcome | Priority | Effort | Dependencies |
|---|---|---|---|---|---|
| Home re-ordering (core seasonal list higher; consolidate promotional blocks) | Focus on core value (U-03) | Faster time to a recipe | P2 | S | — |
| Coherent hero (featured dish matches copy) and a working set-meal view | Clarity (U-01, U-02) | Trustworthy messaging | P2 | S | — |
| Type-ahead search with pinyin and synonyms | Discoverability (U-10, S-10) | Higher search success | P2 | M | Normalised search |
| URL routing and deep links; browser back | Shareability and platform expectations | Shareable recipes, native back | P2 | M | Stage 1 navigation refactor |
| Responsive tablet and desktop layouts; 320px fixes | Reach (§7, D-11, D-12) | Usable on every screen | P2 | M | — |
| English truncation pass (D-19) and copy review | Bilingual quality | Fully readable English | P3 | S | — |
| rem-based typography (Dynamic Type) | Accessibility | Respects user text size | P3 | M | — |

### Stage 4 – Advanced enhancements (ongoing)

| Change | Why | Expected outcome | Priority | Effort | Dependencies |
|---|---|---|---|---|---|
| PWA: offline cooking, wake-lock, install, term-change push | Kitchen context, retention (S-05, S-07) | Daily-use habit | P2 | L | Routing, service worker |
| Weekly seasonal meal planner and merged list | Retention (S-04) | Routine use | P3 | L | Real clock |
| Weather and region data integration | Relevance (S-01, S-16) | Locally accurate advice | P3 | M | Clock service |
| Accounts, sync, shared household cart | Collaboration (S-09) | Multi-device, multi-person | P3 | L | Backend introduction (new security scope) |
| Public recipe and term pages with `Recipe` JSON-LD | Acquisition (§11.2) | Search traffic | P3 | L | Routing, pre-rendering |
| Content scale-up and CMS | Depth (S-12, T-11) | More value per term | P3 | L | Content pipeline |
| Voice-guided cooking mode | Differentiation (S-15) | Hands-free cooking | P3 | L | — |
| Privacy-respecting analytics and error reporting | Evidence-based roadmap (S-14) | Measured outcomes | P3 | S | Privacy notice |

---

## 19. Outstanding questions and areas requiring further investigation

1. **Intended release scope.** Is this meant to stay a design and demo prototype (in which case the frozen date and persona are intentional), or ship to real users? Many P1 classifications depend on this.
2. **Target markets.** Mainland China (Google Fonts and Unsplash may be slow or blocked there, so self-hosting and local CDNs would be needed) and/or international bilingual users (GDPR applies)?
3. **Data ownership.** Should records, notes and photos ever leave the device (backup, sync, sharing)? This decides whether a backend, auth and the associated security scope are needed.
4. **Unsplash compliance.** Confirm the attribution placement and download-event obligations with Unsplash's API guidelines (P-08).
5. **Content accuracy.** Who reviews recipes, nutrition values and traditional-medicine phrasing (P-09)?
6. **Browsers and devices to support.** The minimum iOS/Safari and Android versions determine testing for `inert`, `dvh`, `backdrop-filter` and CSS variables in SVG (P-02).
7. **iOS story-card image report (P-01).** Can it be reproduced on the user's device after the latest rebuild?
8. **Real-device measurements** of LCP, INP and timer accuracy (P-03, P-05) and a screen-reader pass (P-04).
9. **Live HTTP headers** on GitHub Pages (P-07): not reachable from the audit sandbox.

---

*Audit artefacts* (screenshots, scripts and raw JSON results) were kept outside the repository, in the auditor's temporary workspace, and were not committed. No changes were made to application code, data or configuration.
