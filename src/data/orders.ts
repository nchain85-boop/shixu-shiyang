/**
 * Shopping account — DEMONSTRATION DATA (V2).
 * One centralized model for orders, after-sales, addresses, the support chat and activities. Order lists, details,
 * badges and the after-sales page all read these same records from the store (store/app.ts). Nothing here talks to a
 * payment, logistics or customer-service system: every action changes local demo data only.
 */
export type OrderStatus = 'ship' | 'receive' | 'review' | 'done' | 'cancelled'
export interface OrderItem { ing: string; qty: number; unit: string; price: number }
export interface Review { stars: number; text: string; at: string }
export interface Order {
  id: string; no: string; date: string; items: OrderItem[]; status: OrderStatus; addressId: string
  /** Simulated logistics events, newest first. */
  track: { t: string; text: string }[]
  review?: Review; remindedAt?: string; cancelledAt?: string
}
export type AfterSaleStatus = 'pending' | 'processing' | 'done'
export interface AfterSale {
  id: string; orderId: string; kind: '仅退款' | '退货退款' | '换货'; reason: string; note: string; amount: number
  status: AfterSaleStatus; createdAt: string; steps: { t: string; text: string }[]
}
export interface Address { id: string; name: string; phone: string; region: string; detail: string; tag?: string; isDefault: boolean }
export interface ChatMsg { id: string; from: 'me' | 'cs'; text: string; t: string; orderId?: string }

export const orderTotal = (o: Pick<Order, 'items'>) => Math.round(o.items.reduce((s, x) => s + x.price, 0) * 10) / 10
/** Mask a phone number for display: 138****1234. Demo numbers are already fictional. */
export const maskTel = (p: string) => (p.length >= 7 ? p.slice(0, 3) + '****' + p.slice(-4) : p)

export const SEED_ADDRESSES: Address[] = [
  { id: 'a-home', name: '林一（示例）', phone: '13800001234', region: '浙江省 杭州市 西湖区', detail: '文三路 示例小区 3 幢 2 单元 501', tag: '家', isDefault: true },
  { id: 'a-work', name: '林一（示例）', phone: '13800001234', region: '浙江省 杭州市 滨江区', detail: '江南大道 示例大厦 12 层', tag: '公司', isDefault: false },
]

const tr = (t: string, text: string) => ({ t, text })
export const SEED_ORDERS: Order[] = [
  { id: 'o-1129', no: 'SX20261128091', date: '2026-11-28 10:12', status: 'ship', addressId: 'a-home',
    items: [{ ing: 'daikon', qty: 1000, unit: 'g', price: 3.6 }, { ing: 'chicken', qty: 500, unit: 'g', price: 16 }, { ing: 'ginger', qty: 100, unit: 'g', price: 1.5 }],
    track: [tr('2026-11-28 10:12', '订单已提交，等待商家发货')] },
  { id: 'o-1127', no: 'SX20261127045', date: '2026-11-27 18:40', status: 'ship', addressId: 'a-work',
    items: [{ ing: 'bamboo', qty: 500, unit: 'g', price: 12 }, { ing: 'pickled', qty: 200, unit: 'g', price: 4 }],
    track: [tr('2026-11-27 18:40', '订单已提交，等待商家发货')] },
  { id: 'o-1126', no: 'SX20261126032', date: '2026-11-26 08:55', status: 'receive', addressId: 'a-home',
    items: [{ ing: 'napa', qty: 1500, unit: 'g', price: 4.5 }, { ing: 'tofu', qty: 400, unit: 'g', price: 3.2 }, { ing: 'shiitake', qty: 250, unit: 'g', price: 7.5 }],
    track: [tr('2026-11-28 07:30', '快递员正在派送（示例），预计今天 12:00 前送达'), tr('2026-11-27 21:10', '已到达杭州西湖区分拣中心'), tr('2026-11-26 16:02', '商家已发货'), tr('2026-11-26 08:55', '订单已提交')] },
  { id: 'o-1124', no: 'SX20261124018', date: '2026-11-24 19:20', status: 'review', addressId: 'a-home',
    items: [{ ing: 'tangerine', qty: 1500, unit: 'g', price: 9 }, { ing: 'chestnut', qty: 500, unit: 'g', price: 11 }],
    track: [tr('2026-11-25 17:45', '已签收（示例）'), tr('2026-11-25 09:20', '快递员正在派送'), tr('2026-11-24 22:00', '商家已发货'), tr('2026-11-24 19:20', '订单已提交')] },
  { id: 'o-1121', no: 'SX20261121007', date: '2026-11-21 12:05', status: 'review', addressId: 'a-work',
    items: [{ ing: 'pork', qty: 500, unit: 'g', price: 18 }, { ing: 'soy-sauce', qty: 1, unit: '瓶', price: 12.8 }],
    track: [tr('2026-11-22 15:30', '已签收（示例）'), tr('2026-11-21 20:10', '商家已发货'), tr('2026-11-21 12:05', '订单已提交')] },
  { id: 'o-1118', no: 'SX20261118063', date: '2026-11-18 20:31', status: 'done', addressId: 'a-home',
    items: [{ ing: 'yam', qty: 500, unit: 'g', price: 7 }, { ing: 'red-date', qty: 1, unit: '袋', price: 15 }, { ing: 'millet', qty: 500, unit: 'g', price: 6 }],
    track: [tr('2026-11-19 18:02', '已签收'), tr('2026-11-19 08:40', '商家已发货'), tr('2026-11-18 20:31', '订单已提交')],
    review: { stars: 5, text: '山药很新鲜，红枣肉厚，熬粥很香。（示例评价）', at: '2026-11-20' } },
  { id: 'o-1112', no: 'SX20261112029', date: '2026-11-12 09:14', status: 'done', addressId: 'a-home',
    items: [{ ing: 'tomato', qty: 1000, unit: 'g', price: 8 }, { ing: 'egg', qty: 10, unit: '枚', price: 9 }],
    track: [tr('2026-11-12 17:30', '已签收'), tr('2026-11-12 10:20', '商家已发货'), tr('2026-11-12 09:14', '订单已提交')],
    review: { stars: 4, text: '番茄沙瓤，有两个略软。（示例评价）', at: '2026-11-13' } },
  { id: 'o-1105', no: 'SX20261105051', date: '2026-11-05 18:48', status: 'done', addressId: 'a-work',
    items: [{ ing: 'lotus-root', qty: 1000, unit: 'g', price: 9 }, { ing: 'ribs', qty: 500, unit: 'g', price: 24 }],
    track: [tr('2026-11-06 16:00', '已签收'), tr('2026-11-06 08:12', '商家已发货'), tr('2026-11-05 18:48', '订单已提交')],
    review: { stars: 5, text: '莲藕粉糯，炖汤很合适。（示例评价）', at: '2026-11-07' } },
  { id: 'o-1029', no: 'SX20261029012', date: '2026-10-29 11:02', status: 'done', addressId: 'a-home',
    items: [{ ing: 'persimmon', qty: 1000, unit: 'g', price: 10 }, { ing: 'pear', qty: 1000, unit: 'g', price: 8 }],
    track: [tr('2026-10-30 14:20', '已签收'), tr('2026-10-29 16:00', '商家已发货'), tr('2026-10-29 11:02', '订单已提交')] },
]

export const SEED_AFTERSALES: AfterSale[] = [
  { id: 'as-1', orderId: 'o-1112', kind: '仅退款', reason: '商品破损或变质', note: '有两个番茄压坏。（示例）', amount: 1.6, status: 'done', createdAt: '2026-11-13 09:30',
    steps: [tr('2026-11-14 10:05', '退款 ¥1.6 已原路退回（模拟）'), tr('2026-11-13 15:20', '商家已同意'), tr('2026-11-13 09:30', '已提交申请')] },
  { id: 'as-2', orderId: 'o-1121', kind: '退货退款', reason: '与描述不符', note: '酱油不是下单的规格。（示例）', amount: 12.8, status: 'processing', createdAt: '2026-11-23 20:12',
    steps: [tr('2026-11-24 09:00', '商家处理中，请等待上门取件（模拟）'), tr('2026-11-23 20:12', '已提交申请')] },
]

export const SEED_CHAT: ChatMsg[] = [
  { id: 'c1', from: 'cs', text: '您好，我是时序食养的演示客服「小时」。这是本地模拟对话，不会连接真人客服。有什么可以帮您？', t: '2026-11-25 17:50' },
  { id: 'c2', from: 'me', text: '橘子和板栗收到了，怎么评价？', t: '2026-11-25 17:51' },
  { id: 'c3', from: 'cs', text: '在「购物车 → 待评价」里找到这笔订单，点「评价」即可打星和写评价。', t: '2026-11-25 17:51' },
]

/** Predefined replies for the simulated support chat (keyword → answer). */
export const CS_REPLIES: [RegExp, string][] = [
  [/退|售后|坏|变质|破损|少/, '很抱歉给您带来不便。您可以在「购物车 → 退款/售后」里选择订单申请，演示环境会模拟处理进度。'],
  [/快递|物流|到哪|派送|送达|发货/, '您可以在「待收货」里打开订单查看物流进度（示例数据）。如还没发货，可在「待发货」里提醒发货。'],
  [/评价|评分|打星/, '在「待评价」里打开订单，选择星级、写几句评价后提交即可。'],
  [/地址|改地址/, '点购物车右上角的地址即可管理地址，未发货的订单使用的是下单时的地址。'],
  [/取消/, '未发货的订单可以在「待发货」里打开订单，点「取消订单」。'],
  [/人工|真人|电话/, '这是演示环境，没有接入真人客服。上线后会在这里提供人工客服入口。'],
]
export const CS_FALLBACK = '收到，我记下了。这是演示客服，以上是预设回复；如需处理订单问题，可以在下方选择相关订单。'

export interface Activity { id: string; title: string; desc: string; rules: string[]; start: string; end: string; target: number; unit: string; cover: string }
/** 活动中心 — demo activities. Progress (joined, check-ins) lives in the store. */
export const ACTIVITIES: Activity[] = [
  { id: 'act-term', title: '节气下厨挑战', desc: '小雪到大雪之间，做 3 道当季菜。', rules: ['每做完一道当季菜，打卡一次', '3 次打卡即完成挑战', '演示活动：不发放真实奖励'], start: '2026-11-22', end: '2026-12-06', target: 3, unit: '道', cover: 'r:daikon-chicken' },
  { id: 'act-produce', title: '当季食材体验', desc: '本周尝试 2 种没做过的当季食材。', rules: ['每尝试一种新的当季食材，打卡一次', '2 次打卡即完成', '演示活动'], start: '2026-11-24', end: '2026-11-30', target: 2, unit: '种', cover: 'i:bamboo' },
  { id: 'act-week', title: '一周健康饮食打卡', desc: '连续 7 天，每天一顿少油少盐的家常饭。', rules: ['每天打卡一次', '满 7 天即完成', '演示活动'], start: '2026-11-25', end: '2026-12-01', target: 7, unit: '天', cover: 'r:egg-greens-noodle' },
  { id: 'act-copy', title: '节气食谱复刻', desc: '照着「今日主推」复刻一次，上传你的成品。', rules: ['完成一次跟做并保存记录即可打卡', '1 次完成', '演示活动'], start: '2026-11-15', end: '2026-12-15', target: 1, unit: '次', cover: 'r:yanduxian' },
]
export interface ActivityState { joined: boolean; checkins: string[] }
/** The demo account already joined two activities; one is finished. */
export const SEED_ACTIVITY_STATE: Record<string, ActivityState> = {
  'act-term': { joined: true, checkins: ['2026-11-23', '2026-11-26'] },
  'act-copy': { joined: true, checkins: ['2026-11-20'] },
}

export interface Complaint { id: string; cat: string; desc: string; images: number; at: string; status: '已记录（本地）' }
export const SEED_COMPLAINTS: Complaint[] = [
  { id: 'cp-1', cat: '功能问题', desc: '计时器在后台时提醒声音偏小。（示例反馈）', images: 0, at: '2026-11-20 21:14', status: '已记录（本地）' },
]
