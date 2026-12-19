# 时序食养 v2: blueprint change log

Branch `blueprint-v2` applies every recommendation in the product review blueprint.

- **Live preview:** https://nchain85-boop.github.io/shixu-shiyang/v2/
- **v1:** still at https://nchain85-boop.github.io/shixu-shiyang/ and unchanged. A frozen copy is kept on branch `v1-locked` (commit 42d6070).
- **Storage:** v2 saves its data under its own browser storage key (`shixu-shiyang-v2`), so trying v2 never changes v1 data.

Items marked **demo** are shown honestly but have no back end behind them.

## Findings (F01–F18)

| ID | Change in v2 | Where |
|---|---|---|
| F01 | New people start empty: no seeded session, cart, records, orders, favourites or search history. The old sample data stays reachable through 查看示例账户, which swaps it in and puts the person's own data back on 退出示例. | store `demoData()` / `emptyData()`, `enterDemo` / `exitDemo`, `DemoNotice`, `SampleAccountButton` |
| F02 | 开始第 1 步 always works. Unticked items are a reminder, never a lock. | R03 |
| F03 | Recipe page: the checkbox is replaced by a 缺 toggle and 加入购物车 · N 项. A tick now only ever means "I have it". | R02, R03 |
| F04 | The app opens on home as a guest, with a welcome card. Sign-in is asked for only when saving. | store `account: guest`, `WelcomeCard` |
| F05 | The floating resume bar shrinks to a slim pill after 40 px of scrolling. The close target is 44×44. | `CookingTask compact`, J01 |
| F06 | Active cooking time is measured on the cooking screen. The finish page labels it 实际用时, or 预计用时 when it is only an estimate. | store `clockStart` / `clockStop`, R04, R06 |
| F07 | The cart has a new 配送中 state. Submitting an order moves lines there, not to 已备齐; a 到了 button (or 确认收货) marks them as here. | C01, store `placeOrder` / `arrive` / `confirmReceipt` |
| F08 | The repeated dish photo is gone from cooking mode. The step number, instruction and timer sit at the top. | R04 |
| F09 | Home is shorter: hero, shortcuts, terms, this week's plan, 今日推荐, 当季食材. Everything else moved to a new 更多节气内容 page. | J01, J10 |
| F10 | Desktop layout at ≥1024 px: sidebar navigation, no phone frame or fake status bar, a wider content column, and a right rail at ≥1280 px with the week plan and the cooking task. A 手机预览 / 桌面布局 toggle switches back to the phone frame. | `components/desktop.tsx`, App |
| F11 | 我的 leads with 我的下厨. Shopping is grouped under one 订单与服务 row, with plain numbers instead of red badges. | M01, M19 |
| F12 | Allergies are asked once per household. Prep warns only when a dish conflicts. | M18 家庭档案, R03 |
| F13 | Guest 开始做 shows an explainer with 去食谱找菜, 排这周吃什么 and the sample account. | K01 |
| F14 | Cooking helper buttons have icons, a clearer 还没好 +1 分钟 label, and a one-time hint. | R04 |
| F15 | Every pre-tick on the prep page states its reason: 常备调料, or N 天前确认. | R03 |
| F16 | Keyboard focus is trapped inside the sign-in dialog. | `useFocusTrap`, Auth |
| F17 | In search results, name matches rank above ingredient matches. | J02 |
| F18 | Copy changes: 加入缺料 → 加入购物车, 已标备齐 → 已买到. English uses the singular for one ("1 serving"). | C01–C05, `i18n.tf` |

## Enhancements (E1–E10)

| ID | Status |
|---|---|
| E1 Clean first run | Done (F01) |
| E2 Ungated start | Done (F02) |
| E3 One checkbox meaning | Done (F03) |
| E4 Home first | Done (F04) |
| E5 Household profile | Done: new 家庭档案 page (servings, allergies, dislikes), used by prep and the weekly plan |
| E6 Pantry memory | Done: items confirmed at prep or bought in the cart are remembered for 30 days, pre-ticked with the reason, and can be forgotten in 家庭档案 |
| E7 Order states | Done (F07) |
| E8 Real cooking time | Done (F06): measured time, shown with the recipe's estimate |
| E9 Shorter home | Done (F09). The extra blocks went to 更多节气内容 rather than 食谱, because they are seasonal content, not recipes. |
| E10 Step visuals | **Partly done.** There are no per-step photos to show, so v2 does the blueprint's fallback: the repeated photo is removed and the text is larger. Real per-step photos or loops still need new content. |

## Transformative ideas (T1–T8)

| ID | Status |
|---|---|
| T1 这周吃什么 | Built: a rolling 7-day plan of 3–5 seasonal dinners that avoids allergies and dislikes. One tap adds the main ingredients to the cart (pantry seasonings are skipped). Today's dish appears in 开始做 and on home. |
| T2 Household profile | Built (E5) |
| T3 Pantry memory | Built (E6) |
| T4 Term-change moment | Built: on a term's first day, the 今日交节 card shows three dishes and 用这个节气排一周. The current term's page has the same block. |
| T5 Hands-free cooking | Built: 屏幕常亮 (screen wake lock), 大字 (large text), and **experimental** voice commands (下一步 / 上一步 / 暂停 / 计时), which work only in browsers with speech recognition |
| T6 Personal timing | Built: after measured cooks, the recipe page says how your times compare with the estimate |
| T7 Live local prices | **Demo:** a 12-month price curve on ingredient pages, labelled 示例 · 非实时行情. Real prices need a data partner. |
| T8 Shared family list | **Demo:** share sheets on the plan and the cart explain the feature and show a sample code. Copying the shopping list works for real; syncing would need accounts and a server. |

## Visual design (section 6)

- Filled yellow is now used only for actions. Selected tabs, segmented controls, filter chips, taste and category choices and the season-theme picker use a neutral tint or an outline instead.
- 看全部 is now a plain text link.
- The tab bar's 开始做 button shows a progress ring for the current dish instead of a red dot.
- The home shortcuts use line icons, matching the rest of the app.
- The prep page has a single-line start button, and the reminder about unconfirmed items sits above the list instead of in the bar.

## Checks run

- TypeScript type check: passed.
- Browser flows at 390×844, all passing with no console errors:
  - empty first run
  - plan the week → add to cart
  - prep → step 1 with nothing ticked
  - the cooking clock records time
  - entering the sample account and leaving it returns the person's own plan, cart and session
- Desktop at 1280 and 1024 px: no horizontal overflow; the phone-preview toggle works.
- axe accessibility scan: 0 violations on home, 开始做, 购物车 and 我的, in light and dark, Chinese and English plus desktop home at 1280 and 1024 px (18 scans in all).

## Maintenance note

`npm run build:docs` rebuilds v1 into `docs/` with `--emptyOutDir`, which would delete `docs/v2`. If v1 is rebuilt, rebuild v2 afterwards from `blueprint-v2` with `npx vite build --outDir docs/v2 --emptyOutDir`.
