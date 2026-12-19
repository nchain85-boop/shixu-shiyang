/** Saved cooking records (做过记录). D01–D12 are the IA's verification set (design doc §9);
 *  H-records are older history (Aug–Oct) so the 90-day and seasonal views have depth. */
export type Group5 = '蔬菜' | '蛋白质类' | '主食' | '水果' | '奶类'
export interface CookRecord {
  id: string
  date: string          // YYYY-MM-DD (cooking day, Asia/Shanghai)
  recipeId: string
  name: string
  cat: string           // 主类别 as saved
  minutes: number | null
  /** v2: true when `minutes` was measured by the cooking screen (not estimated). */
  measured?: boolean
  /** v2: the recipe's estimate at the time, so personal timing can compare. */
  estMinutes?: number
  groups: Group5[] | null
  tags: string[]        // 常做食材 tags
  serves: number
  note?: string
  taste?: string
  photo?: boolean
  term?: string
  /** Who can see the record when shared: private (default) or public. */
  visibility?: 'private' | 'public'
  /** Date the record was published as a share (poster / share sheet), if ever. */
  sharedAt?: string
}
const R = (id: string, date: string, recipeId: string, name: string, cat: string, minutes: number | null, groups: Group5[] | null, tags: string[] = [], extra: Partial<CookRecord> = {}): CookRecord =>
  ({ id, date, recipeId, name, cat, minutes, groups, tags, serves: 2, photo: true, ...extra })

export const RECORDS: CookRecord[] = [
  R('D01', '2026-11-28', 'tomato-egg', '番茄炒蛋', '家常炒菜', 20, ['蔬菜', '蛋白质类'], ['鸡蛋', '番茄'], { note: '下次少放一点盐，番茄再多炒一会儿更出沙。', taste: '偏咸', term: '小雪' }),
  R('D02', '2026-11-26', 'daikon-chicken', '白萝卜炖鸡', '汤炖', 26, ['蔬菜', '蛋白质类'], ['鸡肉', '白萝卜'], { note: '萝卜吸满汤汁，家人都说比上次好。', taste: '刚好', term: '小雪', visibility: 'public', sharedAt: '2026-11-26' }),
  R('D03', '2026-11-25', 'bamboo-chicken', '冬笋鸡丁配饭', '家常炒菜', 18, ['蔬菜', '蛋白质类', '主食'], ['鸡肉'], { note: '冬笋焯水后完全不涩。', term: '小雪' }),
  R('D04', '2026-11-23', 'shiitake-chicken', '香菇炖鸡', '汤炖', 32, ['蔬菜', '蛋白质类'], ['鸡肉', '香菇'], { note: '泡菇水一起下锅，香味更浓。', term: '小雪', visibility: 'public', sharedAt: '2026-11-23' }),
  R('D05', '2026-11-22', 'egg-greens-noodle', '青菜面配橙子', '主食', null, ['蔬菜', '主食', '水果'], [], { photo: false, term: '小雪' }),
  R('D06', '2026-11-20', 'egg-greens-noodle', '鸡蛋青菜面', '主食', 24, ['蔬菜', '蛋白质类', '主食'], ['鸡蛋'], { term: '立冬' }),
  R('D07', '2026-11-16', 'tomato-egg', '番茄炒蛋', '家常炒菜', 28, ['蔬菜', '蛋白质类'], ['鸡蛋', '番茄'], { note: '第一次试着先炒番茄，汁更多。', term: '立冬' }),
  R('D08', '2026-11-16', 'oat-milk-bowl', '鸡蛋燕麦牛奶碗', '主食', 22, ['主食', '蛋白质类', '奶类'], ['鸡蛋'], { serves: 1, term: '立冬' }),
  R('D09', '2026-11-13', 'napa-apple-salad', '白菜苹果沙拉', '凉拌', 35, ['蔬菜', '水果'], [], { term: '立冬' }),
  R('D10', '2026-11-09', 'bokchoy-shiitake', '青菜炒香菇', '家常炒菜', 20, null, ['香菇'], { photo: false, term: '立冬' }),
  R('D11', '2026-11-04', 'winter-melon-soup', '冬瓜汤', '汤炖', 25, null, [], { photo: false, term: '霜降' }),
  R('D12', '2026-10-31', 'napa-plain', '清炒白菜', '家常炒菜', null, null, [], { photo: false, term: '霜降' }),
  // older history
  R('H01', '2026-10-27', 'lotus-rib-soup', '莲藕排骨汤', '汤炖', 95, ['蔬菜', '蛋白质类'], ['排骨'], { term: '霜降' }),
  R('H02', '2026-10-24', 'tomato-egg', '番茄炒蛋', '家常炒菜', 22, ['蔬菜', '蛋白质类'], ['鸡蛋', '番茄'], { term: '霜降' }),
  R('H03', '2026-10-19', 'millet-pumpkin', '南瓜小米粥', '主食', 30, ['蔬菜', '主食'], [], { term: '寒露' }),
  R('H04', '2026-10-18', 'steamed-bass', '清蒸鲈鱼', '蒸菜', 21, ['蛋白质类'], ['鱼'], { term: '寒露' }),
  R('H05', '2026-10-12', 'mapo', '麻婆豆腐', '家常炒菜', 19, ['蛋白质类'], ['豆腐'], { term: '寒露' }),
  R('H06', '2026-10-06', 'basi-digua', '拔丝地瓜', '甜品', 28, ['主食'], [], { term: '秋分' }),
  R('H07', '2026-10-03', 'tomato-tofu-soup', '番茄豆腐汤', '汤炖', 18, ['蔬菜', '蛋白质类'], ['番茄', '豆腐'], { term: '秋分' }),
  R('H08', '2026-09-27', 'kungpao', '宫保鸡丁', '家常炒菜', 26, ['蛋白质类'], ['鸡肉'], { term: '秋分' }),
  R('H09', '2026-09-20', 'rock-sugar-pear', '冰糖炖雪梨', '甜品', 45, ['水果'], [], { term: '白露' }),
  R('H10', '2026-09-14', 'smashed-cucumber', '拍黄瓜', '凉拌', 6, ['蔬菜'], [], { term: '白露' }),
  R('H11', '2026-09-08', 'egg-custard', '鸡蛋羹', '蒸菜', 15, ['蛋白质类'], ['鸡蛋'], { term: '白露' }),
  R('H12', '2026-09-03', 'oat-milk-bowl', '鸡蛋燕麦牛奶碗', '主食', 11, ['主食', '奶类', '蛋白质类'], ['鸡蛋'], { term: '处暑' }),
  R('H13', '2026-08-29', 'saliva-chicken', '口水鸡', '凉拌', 34, ['蛋白质类'], ['鸡肉'], { term: '处暑' }),
  R('H14', '2026-08-22', 'winter-melon-soup', '冬瓜汤', '汤炖', 16, ['蔬菜'], [], { term: '立秋' }),
  R('H15', '2026-08-15', 'smashed-cucumber', '拍黄瓜', '凉拌', 5, ['蔬菜'], [], { term: '立秋' }),
  R('H16', '2026-08-09', 'tomato-egg', '番茄炒蛋', '家常炒菜', 19, ['蔬菜', '蛋白质类'], ['鸡蛋', '番茄'], { term: '立秋' }),
]

/** Monthly cooking counts by category for the seasonal heat-map (Jan–Nov 2026). */
export const SEASONAL_MATRIX: { cat: string; counts: number[] }[] = [
  { cat: '汤炖', counts: [6, 5, 3, 2, 1, 1, 0, 1, 1, 2, 4] },
  { cat: '家常炒菜', counts: [4, 3, 4, 5, 4, 3, 3, 2, 1, 3, 5] },
  { cat: '凉拌', counts: [0, 0, 1, 2, 3, 5, 6, 4, 2, 0, 1] },
  { cat: '蒸菜', counts: [2, 2, 2, 1, 1, 1, 0, 0, 1, 1, 0] },
  { cat: '主食', counts: [3, 4, 3, 3, 3, 2, 2, 2, 1, 1, 3] },
  { cat: '甜品', counts: [1, 2, 0, 0, 1, 1, 2, 0, 1, 1, 0] },
]
