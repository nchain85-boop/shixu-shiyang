export const DEMO_NOW = new Date('2026-11-28T18:40:00+08:00')
export const TODAY = '2026-11-28'

export const PROVINCES: { p: string; cities: string[] }[] = [
  { p: '浙江省', cities: ['杭州', '宁波', '温州', '绍兴', '湖州', '嘉兴', '金华', '台州'] },
  { p: '上海市', cities: ['上海'] },
  { p: '北京市', cities: ['北京'] },
  { p: '广东省', cities: ['广州', '深圳', '佛山', '珠海'] },
  { p: '四川省', cities: ['成都', '绵阳', '乐山'] },
  { p: '江苏省', cities: ['南京', '苏州', '无锡', '扬州'] },
  { p: '河南省', cities: ['郑州', '洛阳', '开封'] },
  { p: '安徽省', cities: ['合肥', '黄山', '芜湖'] },
  { p: '山东省', cities: ['济南', '青岛', '烟台'] },
  { p: '海外', cities: ['新加坡', '伦敦', '温哥华'] },
]
export const cityProvince = (c: string) => PROVINCES.find((p) => p.cities.includes(c))?.p ?? ''
/** Cities with local seasonal produce data (others fall back to national data). */
export const LOCAL_DATA = new Set(['杭州', '上海', '宁波', '绍兴', '苏州', '南京', '广州', '成都', '北京'])

export const STORY = {
  id: 'xiaoxue-soup', title: '小雪的一碗汤', term: '小雪', region: '杭州', category: '食材文化', source: '整理自《清嘉录》与杭州民间口述',
  scenes: [
    { art: ['x:daikon', 'snowflake'], quote: '“小雪腌菜，大雪腌肉。”', text: '小雪这天，外婆总会去菜场挑几根最沉的萧山白萝卜。她说，经过第一场寒潮的萝卜，辣味退了，只剩清甜。', alt: '菜篮里几根带叶的白萝卜，背景飘着细雪' },
    { art: ['pot-of-food', 'fire'], quote: '“冬吃萝卜夏吃姜。”', text: '萝卜切滚刀块，和鸡块一起在砂锅里慢慢咕嘟。厨房的窗玻璃起了雾，屋里飘着鸡汤混着萝卜的甜香。', alt: '砂锅里炖着萝卜和鸡块，热气升腾' },
    { art: ['steaming-bowl', 'poultry-leg'], quote: '“一碗热汤下肚，冬天就不冷了。”', text: '一家人围坐，一人一碗。萝卜软得用勺子一压就碎，汤是清亮的金黄色。这碗汤，是江南人迎接冬天的方式。', alt: '餐桌上几碗热汤，家人围坐' },
  ],
  ingredients: ['daikon', 'chicken'], recipes: ['daikon-chicken', 'shiitake-chicken'],
}

export const AVATAR_COLORS = ['rgb(var(--c-primary))', 'rgb(var(--c-accent))', '#FFC72C']
