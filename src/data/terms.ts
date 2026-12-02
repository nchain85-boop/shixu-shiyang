import type { TermId } from '@/lib/solar'

export type Season = 'spring' | 'summer' | 'autumn' | 'winter'
export interface Term {
  id: TermId
  name: string
  pinyin: string
  season: Season
  hint: string            // one-line local seasonal tip (J01 hero)
  intro: string           // 节令短文
  pentads: [string, string][] // 三候: name, explanation
  advice: string          // 食养建议
  icon: string            // emoji asset name
  foods: string[]         // ingredient ids in season
}

export const SEASON_LABEL: Record<Season, string> = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' }
export const SEASON_COLOR: Record<Season, string> = { spring: '#3E8E5E', summer: '#D9622B', autumn: '#BF7F22', winter: '#4D67C9' }

export const TERMS: Record<TermId, Term> = {
  xiaohan: { id: 'xiaohan', name: '小寒', pinyin: 'Xiǎohán', season: 'winter', icon: 'ice', foods: ['napa', 'daikon', 'chestnut'],
    hint: '一年中最冷的开端，宜温补', intro: '小寒标志着进入一年中最寒冷的时段，“冷气积久而寒”。南方有吃菜饭、喝羊肉汤的习俗。',
    pentads: [['雁北乡', '大雁感知阳气，开始向北迁移。'], ['鹊始巢', '喜鹊开始筑巢。'], ['雉始鸲', '野鸡感阳气而鸣。']], advice: '多吃温热熟食，少生冷；根茎类与菌菇搭配，炖煮更易消化。' },
  dahan: { id: 'dahan', name: '大寒', pinyin: 'Dàhán', season: 'winter', icon: 'snowman', foods: ['napa', 'daikon', 'yam'],
    hint: '岁末寒极，年味渐浓', intro: '大寒是二十四节气的最后一个，民间开始“忙年”，蒸年糕、腌腊味、备年货。',
    pentads: [['鸡始乳', '母鸡开始孵小鸡。'], ['征鸟厉疾', '鹰隼盘旋，捕食迅猛。'], ['水泽腹坚', '水域冰冻至中心，最为结实。']], advice: '饮食宜温，适量增加优质蛋白；腊味偏咸，搭配新鲜蔬菜。' },
  lichun: { id: 'lichun', name: '立春', pinyin: 'Lìchūn', season: 'spring', icon: 'seedling', foods: ['spinach', 'bamboo', 'leek'],
    hint: '咬春：春卷春饼正当时', intro: '立春为二十四节气之首，万物复苏。北方“咬春”吃春饼，南方吃春卷。',
    pentads: [['东风解冻', '东风送暖，冰雪消融。'], ['蛰虫始振', '蛰居的虫类开始苏醒。'], ['鱼陟负冰', '鱼儿游到水面，像背着碎冰。']], advice: '多吃辛甘发散的时蔬，如韭菜、春笋、菠菜，少酸助肝气舒展。' },
  yushui: { id: 'yushui', name: '雨水', pinyin: 'Yǔshuǐ', season: 'spring', icon: 'droplet', foods: ['spinach', 'leek', 'bamboo'],
    hint: '春雨渐多，健脾祛湿', intro: '雨水时节降水增多、气温回升，湿气渐重。',
    pentads: [['獭祭鱼', '水獭捕鱼摆在岸边。'], ['鸿雁来', '大雁从南方飞回。'], ['草木萌动', '草木开始抽出嫩芽。']], advice: '健脾为先，可用山药、小米熬粥；少食油腻。' },
  jingzhe: { id: 'jingzhe', name: '惊蛰', pinyin: 'Jīngzhé', season: 'spring', icon: 'cloud', foods: ['leek', 'spinach', 'pear'],
    hint: '春雷始鸣，吃梨润燥', intro: '惊蛰春雷乍动，惊醒蛰伏的虫兽。民间有吃梨的习俗，寓意“离”开害虫。',
    pentads: [['桃始华', '桃花开始盛开。'], ['仓庚鸣', '黄鹂开始鸣叫。'], ['鹰化为鸠', '鹰隐匿，斑鸠出现。']], advice: '气候干燥，宜清淡润燥：梨、银耳、蜂蜜。' },
  chunfen: { id: 'chunfen', name: '春分', pinyin: 'Chūnfēn', season: 'spring', icon: 'cherry-blossom', foods: ['spring-bamboo', 'spinach', 'pea'],
    hint: '昼夜均分，饮食求平衡', intro: '春分昼夜等长，“春分者，阴阳相半也”。江南有吃春菜、粘雀子嘴的习俗。',
    pentads: [['玄鸟至', '燕子从南方飞来。'], ['雷乃发声', '下雨时伴有雷声。'], ['始电', '天空开始出现闪电。']], advice: '寒热均衡，荤素搭配，避免偏寒或偏热的饮食。' },
  qingming: { id: 'qingming', name: '清明', pinyin: 'Qīngmíng', season: 'spring', icon: 'leaf-fluttering-in-wind', foods: ['spring-bamboo', 'pea', 'spinach'],
    hint: '青团飘香，踏青尝鲜', intro: '清明时节气清景明，江南有吃青团的习俗，以艾草汁和糯米粉制成。',
    pentads: [['桐始华', '白桐花开放。'], ['田鼠化为鴽', '田鼠躲回洞穴，鹌鹑类出现。'], ['虹始见', '雨后天空可见彩虹。']], advice: '多吃时令野菜，柔肝养肺；糯米食品适量。' },
  guyu: { id: 'guyu', name: '谷雨', pinyin: 'Gǔyǔ', season: 'spring', icon: 'teacup-without-handle', foods: ['pea', 'spring-bamboo', 'strawberry'],
    hint: '雨生百谷，品一杯谷雨茶', intro: '谷雨是春季最后一个节气，雨水滋润谷物生长。南方有喝谷雨茶、北方有吃香椿的习俗。',
    pentads: [['萍始生', '浮萍开始生长。'], ['鸣鸠拂其羽', '布谷鸟提醒播种。'], ['戴胜降于桑', '戴胜鸟落在桑树上。']], advice: '祛湿健脾：薏米、赤小豆、冬瓜都是好选择。' },
  lixia: { id: 'lixia', name: '立夏', pinyin: 'Lìxià', season: 'summer', icon: 'sun', foods: ['pea', 'cucumber', 'tomato'],
    hint: '尝三鲜，吃立夏蛋', intro: '立夏为夏季之始，江南有“立夏吃蛋，石头踩烂”的说法，并尝樱桃、青梅、蚕豆“三鲜”。',
    pentads: [['蝼蝈鸣', '蝼蛄开始鸣叫。'], ['蚯蚓出', '蚯蚓钻出地面。'], ['王瓜生', '王瓜蔓藤快速生长。']], advice: '养心为主，清淡饮食，多吃新鲜豆类与瓜果。' },
  xiaoman: { id: 'xiaoman', name: '小满', pinyin: 'Xiǎomǎn', season: 'summer', icon: 'sheaf-of-rice', foods: ['cucumber', 'tomato', 'winter-melon'],
    hint: '麦粒渐满，苦菜正嫩', intro: '小满时麦类籽粒渐饱满。古人有“小满吃苦菜”的习惯，清热解暑。',
    pentads: [['苦菜秀', '苦菜枝叶繁茂。'], ['靡草死', '喜阴的细草枯死。'], ['麦秋至', '麦子即将成熟。']], advice: '清利湿热，可吃苦瓜、冬瓜、绿豆。' },
  mangzhong: { id: 'mangzhong', name: '芒种', pinyin: 'Mángzhòng', season: 'summer', icon: 'sheaf-of-rice', foods: ['cucumber', 'tomato', 'peach'],
    hint: '忙收忙种，青梅煮酒', intro: '芒种是有芒作物成熟、夏播开始的时节，南方有煮青梅的习俗。',
    pentads: [['螳螂生', '螳螂破壳而出。'], ['鵙始鸣', '伯劳鸟开始鸣叫。'], ['反舌无声', '反舌鸟停止鸣叫。']], advice: '天气湿热，饮食清淡，多喝水，适量补充盐分。' },
  xiazhi: { id: 'xiazhi', name: '夏至', pinyin: 'Xiàzhì', season: 'summer', icon: 'sun', foods: ['cucumber', 'tomato', 'winter-melon'],
    hint: '冬至饺子夏至面', intro: '夏至白昼最长，北方有“冬至饺子夏至面”的说法，吃凉面消暑。',
    pentads: [['鹿角解', '鹿角开始脱落。'], ['蝉始鸣', '知了开始鸣叫。'], ['半夏生', '半夏在沼泽田里出生。']], advice: '清补为主，少冰饮；凉面配黄瓜、绿豆芽清爽开胃。' },
  xiaoshu: { id: 'xiaoshu', name: '小暑', pinyin: 'Xiǎoshǔ', season: 'summer', icon: 'fire', foods: ['winter-melon', 'cucumber', 'peach'],
    hint: '温风至，食新米', intro: '小暑开始进入伏天，民间有“食新”习俗，品尝新收的稻米。',
    pentads: [['温风至', '风中带着热浪。'], ['蟋蟀居宇', '蟋蟀躲到庭院墙角。'], ['鹰始鸷', '老鹰在高空翱翔。']], advice: '健脾消暑：冬瓜汤、绿豆粥，搭配适量瘦肉补蛋白。' },
  dashu: { id: 'dashu', name: '大暑', pinyin: 'Dàshǔ', season: 'summer', icon: 'fire', foods: ['winter-melon', 'cucumber', 'tomato'],
    hint: '一年最热，喝伏茶', intro: '大暑是一年中最热的时期，浙江台州有吃姜汁调蛋、喝伏茶的习俗。',
    pentads: [['腐草为萤', '萤火虫在草丛中出现。'], ['土润溽暑', '土地潮湿闷热。'], ['大雨时行', '时常有大雷雨。']], advice: '防暑祛湿，补充水分和电解质，少食过于寒凉。' },
  liqiu: { id: 'liqiu', name: '立秋', pinyin: 'Lìqiū', season: 'autumn', icon: 'fallen-leaf', foods: ['lotus-root', 'pear', 'grape'],
    hint: '贴秋膘，啃秋瓜', intro: '立秋暑去凉来，北方有“贴秋膘”、南方有“啃秋”吃西瓜的习俗。',
    pentads: [['凉风至', '刮风时人们感到凉爽。'], ['白露降', '早晨大地上有雾气。'], ['寒蝉鸣', '寒蝉开始鸣叫。']], advice: '润燥养肺，增酸减辛：梨、葡萄、莲藕。' },
  chushu: { id: 'chushu', name: '处暑', pinyin: 'Chǔshǔ', season: 'autumn', icon: 'leaf-fluttering-in-wind', foods: ['lotus-root', 'pear', 'grape'],
    hint: '出暑入秋，吃鸭正当时', intro: '处暑即“出暑”，炎热离开。民间有吃鸭子、放河灯的习俗。',
    pentads: [['鹰乃祭鸟', '老鹰大量捕猎鸟类。'], ['天地始肃', '万物开始凋零。'], ['禾乃登', '谷物成熟。']], advice: '早晚温差加大，饮食宜清润，可吃鸭肉、百合、银耳。' },
  bailu: { id: 'bailu', name: '白露', pinyin: 'Báilù', season: 'autumn', icon: 'droplet', foods: ['pear', 'lotus-root', 'sweet-potato'],
    hint: '露凝而白，喝白露茶', intro: '白露时天气转凉，清晨草木上可见露水。福州有吃龙眼、苏浙有饮白露米酒的习俗。',
    pentads: [['鸿雁来', '大雁南飞避寒。'], ['玄鸟归', '燕子南飞。'], ['群鸟养羞', '百鸟储备干果粮食过冬。']], advice: '防秋燥，多吃润肺食物；早晚添衣，少食寒凉。' },
  qiufen: { id: 'qiufen', name: '秋分', pinyin: 'Qiūfēn', season: 'autumn', icon: 'maple-leaf', foods: ['sweet-potato', 'chestnut', 'pear'],
    hint: '丰收时节，吃秋菜', intro: '秋分昼夜均分，也是中国农民丰收节。岭南有“吃秋菜”的习俗。',
    pentads: [['雷始收声', '雷声渐止。'], ['蛰虫坯户', '小虫藏入穴中。'], ['水始涸', '降雨减少，水汽干涸。']], advice: '阴阳平衡，多吃应季杂粮与根茎。' },
  hanlu: { id: 'hanlu', name: '寒露', pinyin: 'Hánlù', season: 'autumn', icon: 'fallen-leaf', foods: ['chestnut', 'sweet-potato', 'persimmon'],
    hint: '露寒将凝，登高吃花糕', intro: '寒露时露水更凉，常逢重阳，有登高、吃重阳糕、饮菊花茶的习俗。',
    pentads: [['鸿雁来宾', '大雁排成队列南迁。'], ['雀入大水为蛤', '雀鸟少见，海边多蛤蜊。'], ['菊有黄华', '菊花普遍开放。']], advice: '养阴防燥，芝麻、核桃、银耳和应季栗子都适合。' },
  shuangjiang: { id: 'shuangjiang', name: '霜降', pinyin: 'Shuāngjiàng', season: 'autumn', icon: 'maple-leaf', foods: ['persimmon', 'chestnut', 'daikon'],
    hint: '霜降吃柿子，不会流鼻涕', intro: '霜降是秋季最后一个节气，天气渐冷开始有霜。民间有吃柿子、进补的习俗。',
    pentads: [['豺乃祭兽', '豺狼储备食物过冬。'], ['草木黄落', '树叶枯黄掉落。'], ['蛰虫咸俯', '虫类进入冬眠。']], advice: '平补为主，萝卜、山药、栗子健脾养胃。' },
  lidong: { id: 'lidong', name: '立冬', pinyin: 'Lìdōng', season: 'winter', icon: 'cloud-with-snow', foods: ['daikon', 'napa', 'chestnut'],
    hint: '立冬补冬，补嘴空', intro: '立冬是冬季的开始，北方吃饺子，南方有“补冬”吃鸡鸭鱼肉的习俗。',
    pentads: [['水始冰', '水面开始结冰。'], ['地始冻', '土地开始冻结。'], ['雉入大水为蜃', '野鸡少见，海边多大蛤。']], advice: '温补适度，先从炖汤开始，避免一下子大补油腻。' },
  xiaoxue: { id: 'xiaoxue', name: '小雪', pinyin: 'Xiǎoxuě', season: 'winter', icon: 'snowflake', foods: ['daikon', 'bamboo', 'napa', 'shiitake', 'tangerine', 'apple', 'chestnut'],
    hint: '萝卜当季，适合炖汤', intro: '小雪时节寒潮频繁，北方开始降雪，江南湿冷。“小雪腌菜，大雪腌肉”，杭州人家此时开始晒酱鸭、腌雪菜，餐桌上多了一碗热汤。',
    pentads: [['虹藏不见', '阴气渐盛，雨不成虹，故彩虹不再出现。'], ['天气上升地气下降', '天地阴阳之气各归其位，万物失去生机。'], ['闭塞而成冬', '天地闭塞，转入严寒的冬天。']], advice: '温润为主：萝卜、冬笋、白菜清甜应季，炖汤更易消化；天气干燥，配橘子、苹果补充维生素 C。' },
  daxue: { id: 'daxue', name: '大雪', pinyin: 'Dàxuě', season: 'winter', icon: 'cloud-with-snow', foods: ['napa', 'daikon', 'yam'],
    hint: '腌肉晒腊，进补正当时', intro: '大雪时降雪量增多，南京有“小雪腌菜，大雪腌肉”的谚语。',
    pentads: [['鹖鴠不鸣', '寒号鸟也不再鸣叫。'], ['虎始交', '老虎开始求偶。'], ['荔挺出', '马兰草抽出新芽。']], advice: '温补为主，羊肉、牛肉配萝卜，平衡燥热。' },
  dongzhi: { id: 'dongzhi', name: '冬至', pinyin: 'Dōngzhì', season: 'winter', icon: 'dumpling', foods: ['napa', 'daikon', 'yam'],
    hint: '冬至大如年，饺子汤圆', intro: '冬至白昼最短，古称“亚岁”。北方吃饺子，南方吃汤圆，江浙有冬至夜饭。',
    pentads: [['蚯蚓结', '蚯蚓蜷缩身体。'], ['麋角解', '麋鹿角开始脱落。'], ['水泉动', '山中泉水开始流动。']], advice: '一阳生，适合温补；饺子馅多放白菜萝卜，荤素搭配。' },
}

/** 小雪 — regional food customs (J05). */
export const CUSTOMS: Record<string, { title: string; text: string; modern: string; source: string }[]> = {
  杭州: [
    { title: '晒酱鸭、腌雪菜', text: '小雪前后，杭州人家把酱鸭挂在阳台风干，用雪里蕻腌成“倒笃菜”。', modern: '家庭少量腌制可用保鲜盒冷藏 5–7 天即食，盐量减半。', source: '《杭州市志·民俗卷》' },
    { title: '冬笋上市', text: '天目山冬笋开始上市，“冬笋炒雪菜”是杭帮菜冬季的家常味道。', modern: '冬笋焯水 3 分钟去涩，再炒更清甜。', source: '杭州农业农村局时令发布' },
  ],
  上海: [
    { title: '腌咸肉、做塌棵菜', text: '上海人家在小雪腌制咸肉，塌棵菜（乌塌菜）经霜后最甜。', modern: '塌棵菜冬笋炒年糕，是快手的冬季一餐。', source: '《上海风俗志》' },
  ],
  广州: [
    { title: '腊味上市', text: '广州小雪前后开始制作腊肠腊肉，“秋风起，食腊味”。', modern: '腊味煲仔饭控制咸度，可配大量菜心。', source: '《广州民俗》' },
  ],
  成都: [
    { title: '灌香肠、熏腊肉', text: '成都的小雪是“灌香肠”的季节，家家户户熏制麻辣香肠。', modern: '家庭香肠选择低盐配方，熏制后冷冻保存。', source: '《成都民俗》' },
  ],
  北京: [
    { title: '吃涮羊肉、储大白菜', text: '老北京在入冬后吃涮羊肉，并储存大白菜过冬。', modern: '白菜豆腐汤是清淡的入冬选择。', source: '《北京岁时风物》' },
  ],
}
