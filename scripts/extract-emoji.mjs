// Copies the Fluent Emoji (MIT, Microsoft) icons the app uses from the
// @iconify-json/fluent-emoji package into src/assets/emoji as standalone SVGs.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const set = require('@iconify-json/fluent-emoji/icons.json')

export const NAMES = `tomato egg cooking pot-of-food steaming-bowl bento-box dumpling cooked-rice curry-rice
poultry-leg meat-on-bone cut-of-meat bacon mushroom carrot broccoli leafy-green garlic onion chestnut
roasted-sweet-potato potato ear-of-corn hot-pepper bell-pepper cucumber eggplant pea-pod beans peanuts ginger-root
tangerine red-apple green-apple pear kiwi-fruit grapes lemon banana strawberry pineapple mango peach cherries coconut
fish tropical-fish shrimp fried-shrimp crab oyster squid fish-cake-with-swirl
spaghetti green-salad shallow-pan-of-food bowl-with-spoon moon-cake oden rice-ball rice-cracker takeout-box
bread baguette-bread flatbread sandwich pancakes waffle butter cheese-wedge glass-of-milk custard shortcake pie
honey-pot jar salt canned-food chopsticks spoon fork-and-knife-with-plate teacup-without-handle teapot hot-beverage
bubble-tea shaved-ice soft-ice-cream ice-cream cookie
snowflake cloud-with-snow sun cloud cherry-blossom tulip sunflower maple-leaf fallen-leaf seedling herb sheaf-of-rice lotus
fire droplet sparkles star glowing-star red-heart check-mark-button alarm-clock stopwatch timer-clock hourglass-not-done
thermometer basket shopping-cart scroll open-book spiral-calendar tear-off-calendar round-pushpin light-bulb
avocado magnifying-glass-tilted-left party-popper woman-cook snowman mountain house leaf-fluttering-in-wind evergreen-tree bamboo-decoration hot-springs ice cooking`
  .split(/\s+/).filter(Boolean)

const out = path.resolve('src/assets/emoji')
fs.mkdirSync(out, { recursive: true })
let missing = []
for (const n of new Set(NAMES)) {
  const icon = set.icons[n] || (set.aliases?.[n] && set.icons[set.aliases[n].parent])
  if (!icon) { missing.push(n); continue }
  const w = icon.width || set.width || 32, h = icon.height || set.height || 32
  fs.writeFileSync(path.join(out, n + '.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${icon.body}</svg>`)
}
if (missing.length) console.warn('missing:', missing.join(' '))
console.log('wrote', fs.readdirSync(out).length, 'icons')
