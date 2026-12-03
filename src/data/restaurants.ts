import type { Cuisine } from './recipes'

/**
 * 热门地方餐厅推荐 — DEMONSTRATION DATA.
 * The app has no restaurant backend. These are fictional sample restaurants that group the app's own regional
 * recipes under a restaurant name so the module can be shown. They carry no ratings, addresses, phone numbers
 * or opening hours, and every screen that shows them labels them 示例 / demo. Replace with a real data source.
 */
export interface Restaurant {
  id: string; name: string; nameEn: string; cuisine: Cuisine; region: string; regionEn: string
  intro: string; introEn: string
  /** Signature dishes: ids of the app's own recipes. The first one is the card photo. */
  dishes: string[]
}
export const RESTAURANTS: Restaurant[] = [
  { id: 'demo-hangbang', name: '湖畔杭帮小馆（示例）', nameEn: 'Lakeside Hangzhou Kitchen (demo)', cuisine: 'zhe', region: '杭州 · 浙菜', regionEn: 'Hangzhou · Zhejiang cuisine',
    intro: '示例餐厅：以杭帮家常菜为主，冬季主打冬笋、咸肉和砂锅炖菜。', introEn: 'Sample restaurant: Hangzhou home cooking, with winter bamboo, salt pork and claypot stews in winter.',
    dishes: ['dongpo', 'yanduxian', 'longjing-shrimp', 'pianerchuan'] },
  { id: 'demo-yuecai', name: '岭南茶楼（示例）', nameEn: 'Lingnan Teahouse (demo)', cuisine: 'yue', region: '广州 · 粤菜', regionEn: 'Guangzhou · Cantonese',
    intro: '示例餐厅：清蒸、煲仔和老火汤，讲究原汁原味。', introEn: 'Sample restaurant: steamed dishes, claypot rice and slow soups that keep the natural flavour.',
    dishes: ['claypot-rice', 'steamed-bass', 'black-bean-ribs', 'lotus-rib-soup'] },
  { id: 'demo-chuancai', name: '蜀味小厨（示例）', nameEn: 'Sichuan Corner (demo)', cuisine: 'chuan', region: '成都 · 川菜', regionEn: 'Chengdu · Sichuan',
    intro: '示例餐厅：麻辣鲜香的家常川菜，冬天适合一锅热乎的麻婆豆腐。', introEn: 'Sample restaurant: numbing, spicy Sichuan home cooking; mapo tofu for a cold night.',
    dishes: ['mapo', 'kungpao', 'dandan', 'saliva-chicken'] },
  { id: 'demo-lucai', name: '齐鲁家宴（示例）', nameEn: 'Qilu Family Table (demo)', cuisine: 'lu', region: '济南 · 鲁菜', regionEn: 'Jinan · Shandong',
    intro: '示例餐厅：咸鲜醇厚的鲁菜，四喜丸子和醋溜白菜是冬季常点。', introEn: 'Sample restaurant: rich, savoury Shandong cooking; four-joy meatballs and vinegar cabbage in winter.',
    dishes: ['sixi-meatball', 'vinegar-napa', 'napa-tofu-soup', 'basi-digua'] },
]
export const RESTAURANT = Object.fromEntries(RESTAURANTS.map((r) => [r.id, r])) as Record<string, Restaurant>
