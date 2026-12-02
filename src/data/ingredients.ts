import { DETAILS_A } from './ing-details-a'
import { DETAILS_B } from './ing-details-b'
import { DETAILS_C } from './ing-details-c'
import type { Detail } from './ing-detail-types'
import { NUTR_EXTRA } from './ing-nutr-extra'
import { SOURCE, STORY, SUBS, BAD, SERVING, MINERALS, ALLERGEN_FIX, MONTH_FIX, TECH, STORE_FIX, NEW_INGREDIENTS } from './ing-content-2'
/** Ingredient catalogue. Nutrition: reference values per 100 g edible portion from
 *  《中国食物成分表（标准版·第6版）》(rounded). Prices: Hangzhou market reference, Nov 2026 (demo data). */
export type Group = 'veg' | 'fruit' | 'protein' | 'soy' | 'staple' | 'season'
export const GROUP_LABEL: Record<Group, string> = { veg: '蔬菜', fruit: '水果', protein: '肉蛋', soy: '蛋豆', staple: '主食', season: '调味' }
/** Cart categories (C01 类别条): 蔬果 / 蛋豆 / 肉禽 / 调味 / 其他 */
export const cartCat = (g: Group) => (g === 'veg' || g === 'fruit' ? '蔬果' : g === 'soy' ? '蛋豆' : g === 'protein' ? '肉禽' : g === 'season' ? '调味' : '主食')

export interface Ingredient {
  id: string
  name: string
  alias?: string
  group: Group
  art: string // emoji asset or custom art key
  supply?: 'local' | 'outside' | 'unknown'
  origin?: string
  pick?: string[]
  store?: { way: '常温' | '冷藏' | '冷冻'; text: string }[]
  eat?: string
  pair?: string
  allergen?: string
  n?: { kcal: number; p: number; f: number; c: number; fiber?: number; vc?: number }
  price?: { v: number; per: string } // ¥ per unit label
  unit: string // default shopping unit
  prep?: string[] // how to prepare it
  months?: number[] // in-season months; undefined = all year
  nEst?: boolean // nutrition is an estimate, not from the cited table
  story?: string // why it is eaten at this time of year
  sub?: string // what to use instead
  bad?: string // how to tell it has gone off
  serving?: { g: number; label: string } // a realistic portion where per-100 g would mislead
  minerals?: { na?: number; ca?: number; k?: number } // mg per 100 g, reference values
  tech?: string // technique page id
  allergens?: string[] // allergen tags as a list (from `allergen`, split on 、)
  photo?: string // set from the photo manifest
  tint?: string // average colour of the photo, shown while it loads
}

const I = (x: Ingredient) => x
export const INGREDIENTS: Record<string, Ingredient> = Object.fromEntries(
  [
    I({ id: 'daikon', name: '白萝卜', alias: '莱菔', group: 'veg', art: 'x:daikon', supply: 'local', origin: '杭州萧山', unit: 'g',
      pick: ['表皮光滑、白净，掂起来压手', '根须少而直，叶柄处没有空心', '指弹声音清脆，说明水分足'],
      store: [{ way: '常温', text: '阴凉处 3–5 天，切掉叶子防止抽水' }, { way: '冷藏', text: '保鲜袋装好可放 2 周' }],
      eat: '炖汤、清炒、凉拌萝卜丝；炖煮 20 分钟以上最清甜。', pair: '鸡、排骨、羊肉、海带',
      n: { kcal: 16, p: 0.7, f: 0.1, c: 4.0, fiber: 1.0, vc: 19 }, price: { v: 1.8, per: '斤' } }),
    I({ id: 'bamboo', name: '冬笋', alias: '毛竹冬笋', group: 'veg', art: 'x:bamboo', supply: 'local', origin: '杭州临安', unit: 'g',
      pick: ['笋壳黄中带褐、紧裹笋肉', '底部切口新鲜湿润', '个头敦实，弯曲如牛角的更嫩'],
      store: [{ way: '常温', text: '带壳阴凉处 3 天' }, { way: '冷藏', text: '焯水后冷藏 4 天' }],
      eat: '焯水 3 分钟去涩，再炒、煨或炖。', pair: '雪菜、咸肉、鸡肉', n: { kcal: 40, p: 4.1, f: 0.1, c: 6.5, fiber: 0.8, vc: 1 }, price: { v: 12, per: '斤' } }),
    I({ id: 'napa', name: '大白菜', alias: '黄芽菜', group: 'veg', art: 'leafy-green', supply: 'local', origin: '浙江', unit: 'g',
      pick: ['包心紧实，掂着沉', '叶片脆嫩不发黄', '切口白净无黑点'], store: [{ way: '常温', text: '报纸包裹，阴凉处 1 周' }, { way: '冷藏', text: '切开后保鲜膜包好 5 天' }],
      eat: '醋溜、炖豆腐、做馅。', pair: '豆腐、粉丝、虾皮', n: { kcal: 20, p: 1.6, f: 0.2, c: 3.4, fiber: 0.9, vc: 37.5 }, price: { v: 1.5, per: '斤' } }),
    I({ id: 'bokchoy', name: '小青菜', alias: '上海青', group: 'veg', art: 'leafy-green', supply: 'local', origin: '杭州', unit: 'g',
      pick: ['叶色翠绿，梗短而肥厚', '经霜后更甜'], store: [{ way: '冷藏', text: '保鲜袋 3 天' }], eat: '清炒、下面、做菜饭。', pair: '香菇、豆腐',
      n: { kcal: 15, p: 1.5, f: 0.3, c: 2.7, fiber: 1.1, vc: 28 }, price: { v: 3, per: '斤' } }),
    I({ id: 'spinach', name: '菠菜', group: 'veg', art: 'leafy-green', supply: 'local', unit: 'g', pick: ['叶片肥厚、根部红'], store: [{ way: '冷藏', text: '3 天内吃完' }],
      eat: '焯水去草酸后凉拌或炒。', n: { kcal: 28, p: 2.6, f: 0.3, c: 4.5, fiber: 1.7, vc: 32 }, price: { v: 5, per: '斤' } }),
    I({ id: 'shiitake', name: '香菇', alias: '花菇', group: 'veg', art: 'mushroom', supply: 'local', origin: '浙江庆元', unit: 'g',
      pick: ['菌盖厚实、边缘内卷', '菌褶白净'], store: [{ way: '冷藏', text: '纸袋装 5 天' }], eat: '炖鸡、炒青菜。', pair: '鸡肉、青菜',
      n: { kcal: 26, p: 2.2, f: 0.3, c: 5.2, fiber: 3.3, vc: 1 }, price: { v: 9, per: '斤' } }),
    I({ id: 'carrot', name: '胡萝卜', group: 'veg', art: 'carrot', supply: 'local', unit: 'g', n: { kcal: 39, p: 1.0, f: 0.2, c: 8.8, fiber: 1.1, vc: 13 }, price: { v: 2.5, per: '斤' },
      pick: ['颜色橙红、表皮光滑'], store: [{ way: '冷藏', text: '2 周' }], eat: '炖、炒、榨汁；与油脂同食利于胡萝卜素吸收。' }),
    I({ id: 'tomato', name: '番茄', alias: '西红柿', group: 'veg', art: 'tomato', supply: 'outside', origin: '山东寿光（大棚）', unit: 'g',
      pick: ['果蒂新鲜发绿', '颜色红而均匀，捏起来有弹性', '沙瓤番茄底部有放射纹'], store: [{ way: '常温', text: '蒂朝下放 3 天' }, { way: '冷藏', text: '熟透后冷藏 5 天，回温再吃' }],
      eat: '炒蛋、做汤、拌糖；加热后番茄红素更易吸收。', pair: '鸡蛋、豆腐、牛腩', n: { kcal: 15, p: 0.9, f: 0.2, c: 3.3, fiber: 0.5, vc: 14 }, price: { v: 4.5, per: '斤' } }),
    I({ id: 'potato', name: '土豆', group: 'veg', art: 'potato', supply: 'outside', unit: 'g', n: { kcal: 81, p: 2.6, f: 0.2, c: 17.8, fiber: 1.1, vc: 14 }, price: { v: 2.2, per: '斤' } }),
    I({ id: 'broccoli', name: '西兰花', group: 'veg', art: 'broccoli', supply: 'local', unit: 'g', n: { kcal: 36, p: 4.1, f: 0.6, c: 4.3, fiber: 1.6, vc: 51 }, price: { v: 6, per: '斤' } }),
    I({ id: 'cucumber', name: '黄瓜', group: 'veg', art: 'cucumber', supply: 'outside', unit: 'g', n: { kcal: 16, p: 0.8, f: 0.2, c: 2.9, fiber: 0.5, vc: 9 }, price: { v: 4, per: '斤' } }),
    I({ id: 'eggplant', name: '茄子', group: 'veg', art: 'eggplant', supply: 'outside', unit: 'g', n: { kcal: 23, p: 1.1, f: 0.2, c: 4.9, fiber: 1.3, vc: 5 }, price: { v: 4, per: '斤' } }),
    I({ id: 'lotus-root', name: '莲藕', group: 'veg', art: 'x:lotus', supply: 'local', origin: '杭州西湖', unit: 'g', n: { kcal: 47, p: 1.2, f: 0.2, c: 11.5, fiber: 2.2, vc: 19 }, price: { v: 6, per: '斤' },
      pick: ['藕节粗短、表皮微黄', '孔大的粉，孔小的脆'], eat: '粉藕炖汤，脆藕清炒或凉拌。' }),
    I({ id: 'winter-melon', name: '冬瓜', group: 'veg', art: 'x:melon', supply: 'outside', unit: 'g', n: { kcal: 12, p: 0.3, f: 0.2, c: 2.4, fiber: 0.7, vc: 16 }, price: { v: 1.5, per: '斤' } }),
    I({ id: 'pea', name: '豌豆', group: 'veg', art: 'pea-pod', supply: 'outside', unit: 'g', n: { kcal: 111, p: 7.4, f: 0.3, c: 21.2, fiber: 3, vc: 14 }, price: { v: 8, per: '斤' } }),
    I({ id: 'leek', name: '韭菜', group: 'veg', art: 'herb', supply: 'local', unit: 'g', n: { kcal: 25, p: 2.4, f: 0.4, c: 4.5, fiber: 1.4, vc: 24 }, price: { v: 5, per: '斤' } }),
    I({ id: 'scallion', name: '小葱', group: 'season', art: 'herb', supply: 'local', unit: '把', price: { v: 1, per: '把' } }),
    I({ id: 'ginger', name: '生姜', group: 'season', art: 'ginger-root', supply: 'local', unit: 'g', price: { v: 8, per: '斤' } }),
    I({ id: 'garlic', name: '大蒜', group: 'season', art: 'garlic', supply: 'outside', unit: '头', price: { v: 1, per: '头' } }),
    I({ id: 'pepper', name: '青椒', group: 'veg', art: 'bell-pepper', supply: 'outside', unit: 'g', n: { kcal: 22, p: 1.0, f: 0.2, c: 5.4, fiber: 1.4, vc: 72 }, price: { v: 5, per: '斤' } }),
    I({ id: 'chili', name: '干辣椒', group: 'season', art: 'hot-pepper', unit: 'g', price: { v: 3, per: '袋' } }),
    I({ id: 'corn', name: '玉米', group: 'staple', art: 'ear-of-corn', supply: 'outside', unit: '根', price: { v: 2.5, per: '根' } }),
    I({ id: 'sweet-potato', name: '红薯', group: 'staple', art: 'roasted-sweet-potato', supply: 'local', unit: 'g', n: { kcal: 102, p: 1.4, f: 0.2, c: 24.7, fiber: 2.2, vc: 4 }, price: { v: 3, per: '斤' } }),
    I({ id: 'yam', name: '山药', alias: '淮山', group: 'veg', art: 'x:yam', supply: 'outside', origin: '河南焦作', unit: 'g', n: { kcal: 57, p: 1.9, f: 0.2, c: 12.4, fiber: 0.8, vc: 5 }, price: { v: 7, per: '斤' } }),
    I({ id: 'pumpkin', name: '南瓜', group: 'veg', art: 'x:pumpkin', supply: 'local', unit: 'g', n: { kcal: 23, p: 0.7, f: 0.1, c: 5.3, fiber: 0.8, vc: 8 }, price: { v: 2.5, per: '斤' } }),
    I({ id: 'lettuce', name: '生菜', group: 'veg', art: 'leafy-green', supply: 'local', unit: 'g', n: { kcal: 12, p: 1.3, f: 0.3, c: 2.0, fiber: 0.7, vc: 13 }, price: { v: 4, per: '斤' } }),
    I({ id: 'pickled', name: '雪菜', alias: '雪里蕻', group: 'veg', art: 'herb', supply: 'local', origin: '宁波', unit: 'g', price: { v: 6, per: '斤' } }),
    // fruit
    I({ id: 'tangerine', name: '橘子', alias: '蜜橘', group: 'fruit', art: 'tangerine', supply: 'local', origin: '台州黄岩', unit: 'g',
      pick: ['果皮薄而亮，有细密油胞', '手感沉、按压有弹性'], store: [{ way: '常温', text: '通风处 1 周' }], eat: '直接吃；橘皮晒干可泡水。', n: { kcal: 44, p: 0.8, f: 0.1, c: 10.3, fiber: 0.4, vc: 19 }, price: { v: 5, per: '斤' } }),
    I({ id: 'apple', name: '苹果', group: 'fruit', art: 'red-apple', supply: 'outside', origin: '山东烟台', unit: 'g', pick: ['果梗新鲜、果皮有光泽', '拍打声音清脆'], store: [{ way: '冷藏', text: '单独装袋 3 周' }],
      eat: '生吃、拌沙拉；与香蕉分开放。', n: { kcal: 53, p: 0.4, f: 0.2, c: 13.7, fiber: 1.7, vc: 3 }, price: { v: 7, per: '斤' } }),
    I({ id: 'pear', name: '梨', alias: '雪梨', group: 'fruit', art: 'pear', supply: 'outside', origin: '安徽砀山', unit: 'g', n: { kcal: 51, p: 0.3, f: 0.1, c: 13.1, fiber: 2.6, vc: 6 }, price: { v: 5, per: '斤' },
      pick: ['果形端正，表皮细腻'], eat: '冰糖炖梨润燥。' }),
    I({ id: 'kiwi', name: '猕猴桃', group: 'fruit', art: 'kiwi-fruit', supply: 'outside', origin: '陕西周至', unit: 'g', n: { kcal: 61, p: 0.8, f: 0.6, c: 14.5, fiber: 2.6, vc: 62 }, price: { v: 9, per: '斤' } }),
    I({ id: 'persimmon', name: '柿子', group: 'fruit', art: 'x:persimmon', supply: 'local', unit: 'g', n: { kcal: 74, p: 0.4, f: 0.1, c: 18.5, fiber: 1.4, vc: 30 }, price: { v: 6, per: '斤' },
      eat: '空腹不宜多吃，不与螃蟹同食。' }),
    I({ id: 'chestnut', name: '板栗', group: 'fruit', art: 'chestnut', supply: 'local', origin: '浙江淳安', unit: 'g', n: { kcal: 214, p: 4.8, f: 1.5, c: 46.0, fiber: 1.2, vc: 36 }, price: { v: 12, per: '斤' },
      pick: ['外壳红褐有光泽，绒毛少', '捏起来坚实不空'], eat: '炖鸡、糖炒、煮粥。' }),
    I({ id: 'grape', name: '葡萄', group: 'fruit', art: 'grapes', supply: 'outside', unit: 'g', n: { kcal: 45, p: 0.4, f: 0.3, c: 10.3, fiber: 1.0, vc: 4 }, price: { v: 12, per: '斤' } }),
    I({ id: 'strawberry', name: '草莓', group: 'fruit', art: 'strawberry', supply: 'outside', unit: 'g', n: { kcal: 32, p: 1.0, f: 0.2, c: 7.1, fiber: 1.1, vc: 47 }, price: { v: 20, per: '斤' } }),
    I({ id: 'orange', name: '橙子', group: 'fruit', art: 'tangerine', supply: 'outside', origin: '江西赣南', unit: '个', n: { kcal: 48, p: 0.8, f: 0.2, c: 11.1, fiber: 0.6, vc: 33 }, price: { v: 3, per: '个' } }),
    I({ id: 'lemon', name: '柠檬', group: 'fruit', art: 'lemon', supply: 'outside', unit: '个', price: { v: 2, per: '个' } }),
    I({ id: 'banana', name: '香蕉', group: 'fruit', art: 'banana', supply: 'outside', unit: '根', price: { v: 1.2, per: '根' } }),
    I({ id: 'avocado', name: '牛油果', group: 'fruit', art: 'x:avocado', supply: 'outside', unit: '个', price: { v: 6, per: '个' } }),
    // protein
    I({ id: 'egg', name: '鸡蛋', group: 'soy', art: 'egg', supply: 'local', unit: '枚', allergen: '鸡蛋',
      pick: ['蛋壳粗糙有霜感', '轻摇无晃动声'], store: [{ way: '冷藏', text: '大头朝上 3–4 周' }], eat: '炒、蒸、煮。鸡蛋过敏者需避免。', n: { kcal: 139, p: 13.1, f: 8.6, c: 2.4 }, price: { v: 0.9, per: '枚' } }),
    I({ id: 'tofu', name: '豆腐', alias: '北豆腐', group: 'soy', art: 'x:tofu', supply: 'local', unit: 'g', allergen: '大豆',
      pick: ['颜色微黄、有豆香', '盒装看生产日期'], store: [{ way: '冷藏', text: '泡淡盐水 2 天' }], eat: '煎、炖、做汤。', n: { kcal: 82, p: 8.1, f: 3.7, c: 4.2, fiber: 0.4 }, price: { v: 4, per: '斤' } }),
    I({ id: 'chicken', name: '鸡腿', alias: '鸡块', group: 'protein', art: 'poultry-leg', supply: 'local', unit: 'g', n: { kcal: 181, p: 16.0, f: 13.0, c: 0 }, price: { v: 15, per: '斤' },
      pick: ['肉色粉嫩，按压回弹'], store: [{ way: '冷藏', text: '1–2 天' }, { way: '冷冻', text: '分装 3 个月' }], eat: '炖汤、炒丁、白切。' }),
    I({ id: 'chicken-breast', name: '鸡胸肉', group: 'protein', art: 'cut-of-meat', unit: 'g', n: { kcal: 118, p: 24.6, f: 1.9, c: 0.6 }, price: { v: 13, per: '斤' } }),
    I({ id: 'pork', name: '五花肉', group: 'protein', art: 'bacon', unit: 'g', n: { kcal: 349, p: 13.6, f: 30.6, c: 2.2 }, price: { v: 18, per: '斤' } }),
    I({ id: 'pork-lean', name: '猪里脊', group: 'protein', art: 'cut-of-meat', unit: 'g', n: { kcal: 155, p: 20.2, f: 7.9, c: 0.7 }, price: { v: 20, per: '斤' } }),
    I({ id: 'ham', name: '咸肉', group: 'protein', art: 'bacon', unit: 'g', price: { v: 30, per: '斤' } }),
    I({ id: 'sausage', name: '广式腊肠', group: 'protein', art: 'x:sausage', unit: 'g', price: { v: 40, per: '斤' } }),
    I({ id: 'ribs', name: '猪小排', group: 'protein', art: 'meat-on-bone', unit: 'g', n: { kcal: 278, p: 16.7, f: 23.1, c: 0.7 }, price: { v: 28, per: '斤' } }),
    I({ id: 'beef', name: '牛腩', group: 'protein', art: 'cut-of-meat', unit: 'g', n: { kcal: 332, p: 17.1, f: 29.3, c: 0 }, price: { v: 45, per: '斤' } }),
    I({ id: 'lamb', name: '羊肉片', group: 'protein', art: 'cut-of-meat', unit: 'g', price: { v: 48, per: '斤' } }),
    I({ id: 'fish', name: '鲈鱼', group: 'protein', art: 'fish', unit: '条', allergen: '鱼', n: { kcal: 105, p: 18.6, f: 3.4, c: 0 }, price: { v: 22, per: '条' } }),
    I({ id: 'grass-carp', name: '草鱼', group: 'protein', art: 'tropical-fish', unit: '条', allergen: '鱼', price: { v: 26, per: '条' } }),
    I({ id: 'shrimp', name: '河虾仁', group: 'protein', art: 'shrimp', unit: 'g', allergen: '甲壳类', n: { kcal: 87, p: 16.4, f: 2.4, c: 0 }, price: { v: 45, per: '斤' } }),
    I({ id: 'milk', name: '牛奶', group: 'soy', art: 'glass-of-milk', unit: 'ml', allergen: '乳制品', n: { kcal: 65, p: 3.3, f: 3.6, c: 4.9 }, price: { v: 6, per: '盒' } }),
    I({ id: 'cream', name: '淡奶油', group: 'soy', art: 'x:carton', unit: 'ml', allergen: '乳制品', price: { v: 18, per: '盒' } }),
    I({ id: 'cheese', name: '帕玛森芝士', group: 'soy', art: 'cheese-wedge', unit: 'g', allergen: '乳制品', price: { v: 35, per: '块' } }),
    // staples
    I({ id: 'rice', name: '大米', group: 'staple', art: 'cooked-rice', unit: 'g', n: { kcal: 346, p: 7.9, f: 0.9, c: 77.2 }, price: { v: 3.5, per: '斤' } }),
    I({ id: 'glutinous', name: '糯米', group: 'staple', art: 'rice-ball', unit: 'g', price: { v: 5, per: '斤' } }),
    I({ id: 'noodle', name: '鲜面条', group: 'staple', art: 'x:noodles', unit: 'g', allergen: '小麦', n: { kcal: 284, p: 8.5, f: 1.6, c: 59.5 }, price: { v: 4, per: '斤' } }),
    I({ id: 'spaghetti', name: '意大利面', group: 'staple', art: 'spaghetti', unit: 'g', allergen: '小麦', price: { v: 12, per: '包' } }),
    I({ id: 'oats', name: '燕麦片', group: 'staple', art: 'x:oats', unit: 'g', n: { kcal: 338, p: 10.1, f: 0.2, c: 77.4, fiber: 6 }, price: { v: 18, per: '袋' } }),
    I({ id: 'millet', name: '小米', group: 'staple', art: 'x:oats', unit: 'g', price: { v: 6, per: '斤' } }),
    I({ id: 'bread', name: '全麦吐司', group: 'staple', art: 'bread', unit: '片', allergen: '小麦', price: { v: 12, per: '袋' } }),
    I({ id: 'flour', name: '面粉', group: 'staple', art: 'x:flour', unit: 'g', allergen: '小麦', price: { v: 4, per: '斤' } }),
    I({ id: 'vermicelli', name: '粉丝', group: 'staple', art: 'x:noodles', unit: 'g', price: { v: 6, per: '袋' } }),
    I({ id: 'rice-cake', name: '宁波年糕', group: 'staple', art: 'x:ricecake', unit: 'g', price: { v: 8, per: '袋' } }),
    // seasonings
    I({ id: 'oil', name: '食用油', group: 'season', art: 'x:bottle-oil', unit: '瓶', price: { v: 25, per: '瓶' } }),
    I({ id: 'salt', name: '盐', group: 'season', art: 'salt', unit: '包', price: { v: 3, per: '包' } }),
    I({ id: 'sugar', name: '白糖', group: 'season', art: 'x:sugar', unit: 'g', price: { v: 6, per: '袋' } }),
    I({ id: 'rock-sugar', name: '冰糖', group: 'season', art: 'ice', unit: 'g', price: { v: 9, per: '袋' } }),
    I({ id: 'soy-sauce', name: '生抽', group: 'season', art: 'x:bottle-soy', unit: '瓶', allergen: '大豆', price: { v: 12, per: '瓶' } }),
    I({ id: 'dark-soy', name: '老抽', group: 'season', art: 'x:bottle-soy', unit: '瓶', price: { v: 10, per: '瓶' } }),
    I({ id: 'vinegar', name: '香醋', group: 'season', art: 'x:bottle-vinegar', unit: '瓶', price: { v: 8, per: '瓶' } }),
    I({ id: 'wine', name: '黄酒', alias: '料酒', group: 'season', art: 'x:bottle-wine', unit: '瓶', price: { v: 15, per: '瓶' } }),
    I({ id: 'sesame-oil', name: '香油', group: 'season', art: 'x:bottle-oil', unit: '瓶', price: { v: 16, per: '瓶' } }),
    I({ id: 'starch', name: '淀粉', group: 'season', art: 'x:flour', unit: 'g', price: { v: 5, per: '袋' } }),
    I({ id: 'doubanjiang', name: '郫县豆瓣', group: 'season', art: 'jar', unit: 'g', price: { v: 9, per: '袋' } }),
    I({ id: 'sichuan-pepper', name: '花椒', group: 'season', art: 'x:peppercorn', unit: 'g', price: { v: 8, per: '袋' } }),
    I({ id: 'oyster-sauce', name: '蚝油', group: 'season', art: 'x:bottle-soy', unit: '瓶', allergen: '贝类', price: { v: 11, per: '瓶' } }),
    I({ id: 'black-bean', name: '豆豉', group: 'season', art: 'beans', unit: 'g', price: { v: 6, per: '袋' } }),
    I({ id: 'honey', name: '蜂蜜', group: 'season', art: 'honey-pot', unit: 'g', price: { v: 30, per: '瓶' } }),
    I({ id: 'goji', name: '枸杞', group: 'season', art: 'x:goji', unit: 'g', price: { v: 20, per: '袋' } }),
    I({ id: 'red-date', name: '红枣', group: 'season', art: 'x:dates', unit: '颗', price: { v: 15, per: '袋' } }),
    I({ id: 'tremella', name: '银耳', group: 'season', art: 'x:tremella', unit: '朵', price: { v: 12, per: '袋' } }),
    I({ id: 'osmanthus', name: '糖桂花', group: 'season', art: 'honey-pot', unit: 'g', price: { v: 15, per: '瓶' } }),
    I({ id: 'peanut', name: '花生米', group: 'season', art: 'peanuts', unit: 'g', allergen: '花生', price: { v: 10, per: '斤' } }),
    I({ id: 'longjing', name: '龙井茶', group: 'season', art: 'teacup-without-handle', unit: 'g', price: { v: 60, per: '罐' } }),
    I({ id: 'mascarpone', name: '马斯卡彭', group: 'soy', art: 'x:carton', unit: 'g', allergen: '乳制品', price: { v: 38, per: '盒' } }),
    I({ id: 'ladyfinger', name: '手指饼干', group: 'staple', art: 'cookie', unit: 'g', allergen: '小麦', price: { v: 16, per: '袋' } }),
    I({ id: 'coffee', name: '浓缩咖啡', group: 'season', art: 'hot-beverage', unit: 'ml', price: { v: 10, per: '份' } }),
    I({ id: 'croutons', name: '面包丁', group: 'staple', art: 'bread', unit: 'g', allergen: '小麦', price: { v: 8, per: '袋' } }),
    I({ id: 'quinoa', name: '藜麦', group: 'staple', art: 'x:oats', unit: 'g', price: { v: 25, per: '袋' } }),
    I({ id: 'tripe', name: '牛肚', group: 'protein', art: 'cut-of-meat', unit: 'g', price: { v: 35, per: '斤' } }),
    I({ id: 'tofu-skin', name: '豆腐皮', group: 'soy', art: 'x:tofu', unit: 'g', allergen: '大豆', price: { v: 10, per: '斤' } }),
  ].map((x) => [x.id, x]),
)
export const ing = (id: string) => INGREDIENTS[id]

/** Fill the gaps from the detail files (Chinese text; English is applied in i18n/content.ts). Never overrides existing data. */
// New ingredients (spring bamboo, peach, leek) are added before the detail pass so they get the same treatment
for (const x of NEW_INGREDIENTS) INGREDIENTS[x.id] = { id: x.id, name: x.name, group: x.group, art: x.art, supply: x.supply, origin: x.origin, unit: x.unit, price: x.price }
const NEW_DETAILS: Record<string, Detail> = Object.fromEntries(NEW_INGREDIENTS.map((x) => [x.id, { m: x.m, pick: x.pick, store: x.store as Detail['store'], eat: x.eat, pair: x.pair, prep: x.prep, n: x.n, est: true }]))
export const DETAILS: Record<string, Detail> = { ...DETAILS_A, ...DETAILS_B, ...DETAILS_C, ...NEW_DETAILS }
for (const [id, d] of Object.entries(DETAILS)) {
  const i = INGREDIENTS[id]; if (!i) continue
  if (!i.pick && d.pick) i.pick = d.pick.map((x) => x[0])
  if (!i.store && d.store) i.store = d.store.map(([way, zh]) => ({ way, text: zh }))
  if (!i.eat && d.eat) i.eat = d.eat[0]
  if (!i.pair && d.pair) i.pair = d.pair[0]
  if (!i.n && d.n) { i.n = d.n; i.nEst = !!d.est }
  i.prep = d.prep.map((x) => x[0])
  i.months = d.m
}
for (const [id, n] of Object.entries(NUTR_EXTRA)) { const i = INGREDIENTS[id]; if (i && !i.n) { i.n = n; i.nEst = true } }
// Second content pass (Chinese; English in i18n/content.ts)
for (const [id, i] of Object.entries(INGREDIENTS)) {
  const src = SOURCE[id]; if (src) { i.supply ??= src[0]; i.origin ??= src[1] }
  if (MONTH_FIX[id]) i.months = MONTH_FIX[id]
  if (ALLERGEN_FIX[id]) i.allergen = ALLERGEN_FIX[id]
  i.allergens = i.allergen ? i.allergen.split('、') : undefined
  const sf = STORE_FIX[id]; if (sf && i.store) i.store = i.store.map((x) => (sf[x.way] ? { ...x, text: sf[x.way][0] } : x))
  i.story = STORY[id]?.[0]; i.sub = SUBS[id]?.[0]; i.bad = BAD[id]?.[0]
  i.serving = SERVING[id] ? { g: SERVING[id][0], label: SERVING[id][1] } : undefined
  i.minerals = MINERALS[id]; i.tech = TECH[id]
}
