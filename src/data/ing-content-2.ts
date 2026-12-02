import { r, type L } from './ing-detail-types'

/**
 * Second content pass on the ingredient pages (see docs in the content review):
 * where it comes from, why it is seasonal, what to use instead, how to tell it has gone off,
 * a realistic serving for dried goods and condiments, sodium and key minerals, allergen fixes.
 * Values marked ≈ are reference estimates; origins are typical Hangzhou market sources.
 */

/** Supply ('local' = Zhejiang, 'outside' = elsewhere) and typical origin, only where ingredients.ts had none. */
export const SOURCE: Record<string, ['local' | 'outside', string, string]> = {
  spinach: ['local', '杭州近郊', 'Hangzhou outskirts'], carrot: ['local', '杭州余杭', 'Yuhang, Hangzhou'], potato: ['outside', '内蒙古、云南', 'Inner Mongolia, Yunnan'],
  broccoli: ['local', '浙江台州', 'Taizhou, Zhejiang'], cucumber: ['outside', '山东寿光（大棚）', 'Shouguang, Shandong (greenhouse)'], eggplant: ['outside', '海南（冬季）', 'Hainan (in winter)'],
  'winter-melon': ['outside', '广东、广西', 'Guangdong, Guangxi'], pea: ['outside', '云南', 'Yunnan'], leek: ['local', '杭州近郊', 'Hangzhou outskirts'],
  scallion: ['local', '杭州近郊', 'Hangzhou outskirts'], ginger: ['local', '浙江临安', "Lin'an, Zhejiang"], garlic: ['outside', '山东金乡', 'Jinxiang, Shandong'],
  pepper: ['outside', '海南（冬季）', 'Hainan (in winter)'], chili: ['outside', '四川、贵州', 'Sichuan, Guizhou'], corn: ['outside', '东北', 'Northeast China'],
  'sweet-potato': ['local', '浙江临安', "Lin'an, Zhejiang"], pumpkin: ['local', '浙江', 'Zhejiang'], lettuce: ['local', '杭州近郊', 'Hangzhou outskirts'],
  persimmon: ['local', '浙江', 'Zhejiang'], grape: ['local', '浙江嘉兴', 'Jiaxing, Zhejiang'], strawberry: ['local', '浙江建德', 'Jiande, Zhejiang'],
  lemon: ['outside', '四川安岳', 'Anyue, Sichuan'], banana: ['outside', '海南、广西', 'Hainan, Guangxi'], avocado: ['outside', '进口（墨西哥、秘鲁）', 'Imported (Mexico, Peru)'],
  egg: ['local', '浙江', 'Zhejiang'], tofu: ['local', '杭州本地豆腐坊', 'Local Hangzhou tofu makers'], chicken: ['local', '浙江', 'Zhejiang'],
  'chicken-breast': ['local', '浙江', 'Zhejiang'], pork: ['local', '浙江金华', 'Jinhua, Zhejiang'], 'pork-lean': ['local', '浙江金华', 'Jinhua, Zhejiang'],
  ham: ['local', '浙江金华、湖州', 'Jinhua and Huzhou, Zhejiang'], sausage: ['outside', '广东', 'Guangdong'], ribs: ['local', '浙江', 'Zhejiang'],
  beef: ['outside', '内蒙古', 'Inner Mongolia'], lamb: ['outside', '内蒙古', 'Inner Mongolia'], fish: ['local', '浙江舟山（养殖）', 'Zhoushan, Zhejiang (farmed)'],
  'grass-carp': ['local', '杭州千岛湖', 'Qiandao Lake, Hangzhou'], shrimp: ['local', '杭州周边水乡', 'Waterways around Hangzhou'], tripe: ['outside', '内蒙古', 'Inner Mongolia'],
  milk: ['outside', '内蒙古、宁夏', 'Inner Mongolia, Ningxia'], cream: ['outside', '进口（新西兰）', 'Imported (New Zealand)'], cheese: ['outside', '进口（意大利）', 'Imported (Italy)'],
  mascarpone: ['outside', '进口（意大利）', 'Imported (Italy)'], 'tofu-skin': ['local', '浙江富阳', 'Fuyang, Zhejiang'], rice: ['outside', '东北五常', 'Wuchang, Northeast China'],
  glutinous: ['local', '浙江', 'Zhejiang'], noodle: ['local', '杭州面馆和菜场', 'Hangzhou noodle shops and markets'], spaghetti: ['outside', '进口（意大利）', 'Imported (Italy)'],
  oats: ['outside', '内蒙古、进口', 'Inner Mongolia, imported'], millet: ['outside', '山西沁州', 'Qinzhou, Shanxi'], bread: ['local', '杭州烘焙店', 'Hangzhou bakeries'],
  flour: ['outside', '河南、山东', 'Henan, Shandong'], vermicelli: ['outside', '山东龙口', 'Longkou, Shandong'], 'rice-cake': ['local', '浙江宁波', 'Ningbo, Zhejiang'],
  oil: ['local', '浙江（菜籽油）', 'Zhejiang (rapeseed oil)'], salt: ['outside', '国家定点盐企', 'Licensed salt producers'], sugar: ['outside', '广西', 'Guangxi'],
  'rock-sugar': ['outside', '广西、云南', 'Guangxi, Yunnan'], 'soy-sauce': ['outside', '广东', 'Guangdong'], 'dark-soy': ['outside', '广东', 'Guangdong'],
  vinegar: ['outside', '江苏镇江', 'Zhenjiang, Jiangsu'], wine: ['local', '浙江绍兴', 'Shaoxing, Zhejiang'], 'sesame-oil': ['outside', '河南、山东', 'Henan, Shandong'],
  starch: ['outside', '东北', 'Northeast China'], doubanjiang: ['outside', '四川郫都', 'Pidu, Sichuan'], 'sichuan-pepper': ['outside', '四川汉源、茂县', 'Hanyuan and Maoxian, Sichuan'],
  'oyster-sauce': ['outside', '广东', 'Guangdong'], 'black-bean': ['outside', '广东阳江', 'Yangjiang, Guangdong'], honey: ['local', '浙江江山', 'Jiangshan, Zhejiang'],
  goji: ['outside', '宁夏中宁', 'Zhongning, Ningxia'], 'red-date': ['outside', '新疆、河北沧州', 'Xinjiang; Cangzhou, Hebei'], tremella: ['outside', '福建古田', 'Gutian, Fujian'],
  osmanthus: ['local', '杭州满觉陇', 'Manjuelong, Hangzhou'], peanut: ['outside', '山东', 'Shandong'], longjing: ['local', '杭州西湖', 'West Lake, Hangzhou'],
  ladyfinger: ['outside', '进口（意大利）', 'Imported (Italy)'], coffee: ['outside', '云南普洱、进口', "Pu'er, Yunnan; imported"], croutons: ['local', '自制或烘焙店', 'Homemade or bakery'],
  quinoa: ['outside', '青海、进口', 'Qinghai, imported'],
}

/** Why it is eaten at this time of year, with the Hangzhou angle where there is one. */
export const STORY: Record<string, L> = {
  daikon: ['"冬吃萝卜夏吃姜"。霜后的萧山萝卜糖分最高，杭州人冬天炖汤、晒萝卜干都离不开它。', '"Daikon in winter, ginger in summer." After the frosts Xiaoshan daikon is at its sweetest; Hangzhou families stew it and sun-dry it.'],
  bamboo: ['冬笋是还没出土的毛竹笋，小雪前后临安山里挖出来最嫩最甜，是杭州冬季的当家菜。', "Winter shoots are dug before they break the soil. Around Minor Snow, Lin'an's are at their sweetest: the star of Hangzhou's winter table."],
  'spring-bamboo': ['"尝鲜无不道春笋"。清明前后春笋破土，杭州人用它做油焖春笋和腌笃鲜。', 'Spring shoots push up around Qingming; Hangzhou braises them in oil and cooks them in yanduxian soup.'],
  napa: ['霜打过的大白菜更甜。老杭州冬天要囤白菜，醋溜、炖豆腐、包馅都用它。', 'Frost makes napa cabbage sweeter. Old Hangzhou households stocked up for winter.'],
  bokchoy: ['经霜的小青菜叫"霜打菜"，叶厚味甜，是江南冬天最常见的绿叶菜。', 'Frost-touched bok choy has thicker, sweeter leaves: the everyday winter green of Jiangnan.'],
  spinach: ['"春菠"最嫩：立春前后的菠菜根红叶嫩，正是吃的时候。', 'Early-spring spinach, with red roots and tender leaves, is the best of the year.'],
  leek: ['"春韭秋菘"。头茬春韭最香，立春吃春饼要卷韭菜。', '"Spring chives, autumn cabbage." The first spring cut is the most fragrant, rolled into spring pancakes.'],
  'green-onion': ['大葱冬天最甜，北方人用来葱爆羊肉、蘸酱生吃。', 'Leeks are sweetest in winter; in the north they are stir-fried with lamb or eaten raw with sauce.'],
  pea: ['豌豆是春末的时令，立夏"尝三新"里就有它。', 'Peas belong to late spring and are one of the "three new tastes" of the Start of Summer.'],
  tomato: ['露天番茄夏天最好吃，沙瓤多汁，酸甜分明。', 'Field tomatoes are best in summer: floury, juicy, sweet and sharp.'],
  cucumber: ['夏天的黄瓜清爽解暑，拍黄瓜是消暑凉菜的首选。', 'Summer cucumbers cool you down; smashed cucumber is the go-to cold dish.'],
  'winter-melon': ['名为冬瓜，却是盛夏的菜：表面一层白霜像冬天，熬汤消暑。', 'Called "winter melon" for its frosty white bloom, it is really a midsummer soup vegetable.'],
  peach: ['夏至前后水蜜桃上市，杭州周边奉化、桐乡的桃子最有名。', 'Juicy peaches arrive around the Summer Solstice; Fenghua and Tongxiang near Hangzhou are famous for them.'],
  'lotus-root': ['立秋后新藕上市，西湖藕粉和桂花糖藕都是杭州名物。', 'New lotus root comes after the Start of Autumn; West Lake lotus-root starch and osmanthus stuffed lotus root are Hangzhou classics.'],
  pear: ['秋燥时吃梨润喉，惊蛰吃梨也是老习俗，意为"与害虫别离"。', 'Pears soothe the dry autumn throat; eating pear at Insects Awaken is an old custom ("pear" sounds like "parting" with pests).'],
  chestnut: ['秋天新栗上市，到冬天街头糖炒栗子的香味一直飘到小寒。', 'New chestnuts arrive in autumn, and roasted chestnuts scent the streets right through Minor Cold.'],
  persimmon: ['"霜降吃柿子，不会流鼻涕"，是霜降最有名的应节食物。', '"Eat persimmons at Frost\'s Descent and you won\'t catch a cold": the best-known food of the term.'],
  'sweet-potato': ['秋收的红薯放一段时间更甜，烤红薯是秋冬的街头味道。', 'Autumn-harvested sweet potatoes get sweeter in storage; roasted ones are a street snack of autumn and winter.'],
  tangerine: ['黄岩蜜橘入冬最甜，台州黄岩是中国蜜橘的故乡。', 'Huangyan tangerines are sweetest in early winter; Huangyan in Taizhou is the home of the mandarin orange.'],
  shiitake: ['冬菇（冬天长的香菇）肉厚味浓，丽水庆元是香菇的发源地。', 'Winter-grown shiitake are thick and rich; Qingyuan in Lishui is where shiitake cultivation began.'],
  yam: ['山药秋冬收获，大雪、冬至时节用来煮粥炖汤，口感粉糯。', 'Harvested in autumn and winter, yam goes into congee and soups around Major Snow and the Winter Solstice.'],
  pickled: ['"小雪腌菜，大雪腌肉"。雪里蕻在小雪前后腌好，开春正好吃。', '"Pickle greens at Minor Snow, cure meat at Major Snow." Snow vegetable pickled now is ready by spring.'],
  ham: ['大雪前后家家腌咸肉、晒酱肉，是江南年味的开始。', 'Around Major Snow every household salts pork: the start of the New Year flavours in Jiangnan.'],
  sausage: ['腊月风干的腊肠最香，煲仔饭是秋冬的广式暖饭。', 'Sausages dried in the cold twelfth month are the most fragrant; claypot rice is Cantonese winter comfort food.'],
  lamb: ['"冬至羊肉赛人参"（传统说法），冬天涮羊肉、羊肉汤最受欢迎。', 'Lamb is a traditional winter warmer, in hotpot or soup.'],
  'grass-carp': ['千岛湖的鱼秋冬最肥，剁椒鱼头和鱼头汤都适合天冷时吃。', 'Qiandao Lake fish are fattest in autumn and winter: perfect for chilli fish head or fish-head soup.'],
  fish: ['"秋风起，鲈鱼肥"，秋天的鲈鱼最适合清蒸。', '"When the autumn wind blows, the bass grow fat": the best time to steam it.'],
  shrimp: ['夏天的河虾最鲜活，杭州名菜龙井虾仁用的就是它。', 'River shrimp are liveliest in summer; they are the shrimp in Hangzhou\'s Longjing shrimp.'],
  osmanthus: ['杭州市花。秋分前后满觉陇桂花盛开，糖腌成糖桂花可以吃一整年。', "Hangzhou's city flower. Manjuelong's osmanthus blooms around the Autumn Equinox and is preserved in syrup for the year."],
  longjing: ['西湖龙井清明前采的"明前茶"最珍贵，也是龙井虾仁的灵魂。', 'West Lake Longjing picked before Qingming is the most prized, and the soul of Longjing shrimp.'],
  'rice-cake': ['宁波水磨年糕"年年高"，冬至到春节家家都要备一些。', 'Ningbo rice cakes sound like "higher every year"; households stock them from the Winter Solstice to New Year.'],
  wine: ['绍兴黄酒冬天酿造（"冬酿"），杭州做菜去腥离不开它。', 'Shaoxing wine is brewed in winter; Hangzhou cooks rely on it to remove fishiness.'],
  'tofu-skin': ['富阳是豆腐皮之乡，"富阳豆腐皮"是杭帮菜干炸响铃的原料。', 'Fuyang is the home of tofu skin, used in Hangzhou\'s crispy "bell" rolls.'],
  strawberry: ['建德草莓冬春上市，是杭州人春节前后最爱的水果之一。', 'Jiande strawberries arrive in winter and spring, a favourite around New Year.'],
  'red-date': ['冬天煮粥、炖汤常放几颗红枣，增添甜味。', 'A few red dates sweeten winter congee and soups.'],
  millet: ['新小米秋天上市，熬出来有一层厚厚的"米油"。', 'New-crop millet arrives in autumn and cooks up with a thick creamy layer.'],
  peanut: ['秋天新花生上市，可以煮着吃，也可以炸成下酒菜。', 'New peanuts arrive in autumn: boiled in the shell or fried as a snack.'],
}

/** What to use when it cannot be found. */
export const SUBS: Record<string, L> = {
  bamboo: ['春笋、茭白或罐装笋', 'spring bamboo, water bamboo or tinned shoots'], 'spring-bamboo': ['冬笋或茭白', 'winter bamboo or water bamboo'],
  napa: ['娃娃菜或卷心菜', 'baby napa or white cabbage'], bokchoy: ['菜心、菠菜或油麦菜', 'choy sum, spinach or Indian lettuce'], spinach: ['小青菜或空心菜', 'bok choy or water spinach'],
  shiitake: ['干香菇泡发、口蘑或平菇', 'soaked dried shiitake, button or oyster mushrooms'], daikon: ['青萝卜或冬瓜（炖汤）', 'green radish or winter melon (in soup)'],
  'lotus-root': ['山药或土豆（口感不同）', 'yam or potato (different texture)'], 'winter-melon': ['白萝卜或丝瓜', 'daikon or luffa'], pea: ['毛豆或冷冻豌豆', 'edamame or frozen peas'],
  leek: ['蒜苗或小葱', 'garlic shoots or scallions'], 'green-onion': ['小葱（多放一些）', 'more scallions'], pepper: ['彩椒或尖椒', 'bell pepper or long chilli'],
  yam: ['芋头或土豆', 'taro or potato'], pumpkin: ['红薯或胡萝卜', 'sweet potato or carrot'], lettuce: ['油麦菜或菜心', 'Indian lettuce or choy sum'],
  pickled: ['榨菜或梅干菜（少放）', 'zhacai or meigan cai (use less)'], chestnut: ['莲子或芋头', 'lotus seeds or taro'],
  'chicken-breast': ['鸡腿肉（更嫩，热量略高）', 'chicken thigh (juicier, slightly more calories)'], 'pork-lean': ['鸡胸或猪梅花肉', 'chicken breast or pork shoulder'],
  ham: ['培根（少放盐）', 'bacon (cut back the salt)'], sausage: ['腊肉或培根', 'cured pork belly or bacon'], fish: ['鳜鱼、鲈鱼或鳕鱼', 'mandarin fish, sea bass or cod'],
  'grass-carp': ['鲢鱼头或鲈鱼', 'bighead carp or sea bass'], shrimp: ['冷冻虾仁', 'frozen peeled shrimp'], beef: ['牛腱或牛肋条', 'beef shank or short rib'],
  milk: ['无糖豆浆（双皮奶除外）', 'unsweetened soy milk (not for double-skin milk)'], cream: ['全脂牛奶加少许黄油', 'whole milk with a little butter'],
  cheese: ['格拉娜帕达诺或佩科里诺', 'Grana Padano or Pecorino'], mascarpone: ['奶油奶酪加淡奶油', 'cream cheese loosened with cream'],
  rice: ['任意粳米', 'any japonica rice'], noodle: ['挂面', 'dried noodles'], spaghetti: ['任意长条意面', 'any long pasta'], oats: ['小米或藜麦', 'millet or quinoa'],
  quinoa: ['糙米或小米', 'brown rice or millet'], vermicelli: ['红薯粉丝', 'sweet-potato noodles'], 'rice-cake': ['韩式年糕条', 'Korean rice cake sticks'],
  'dark-soy': ['生抽加少许糖色', 'light soy with a little caramel'], vinegar: ['米醋（香味淡一些）', 'rice vinegar (milder)'], wine: ['干雪莉酒或米酒', 'dry sherry or rice wine'],
  doubanjiang: ['辣椒酱加少许黄豆酱', 'chilli sauce with a little bean paste'], 'oyster-sauce': ['生抽加少许糖', 'light soy with a pinch of sugar'], 'black-bean': ['豆瓣酱（少放）', 'doubanjiang (use less)'],
  'rock-sugar': ['白砂糖', 'white sugar'], starch: ['土豆淀粉或玉米淀粉', 'potato or corn starch'], osmanthus: ['蜂蜜（无桂花香）', 'honey (without the floral note)'],
  longjing: ['其他绿茶', 'another green tea'], ladyfinger: ['海绵蛋糕切条', 'strips of sponge cake'], coffee: ['速溶黑咖啡', 'instant black coffee'],
  avocado: ['不推荐替代，可省略', 'no good substitute; leave it out'], lemon: ['青柠或米醋', 'lime or rice vinegar'], tripe: ['毛肚或省略', 'omasum, or leave it out'],
  'tofu-skin': ['千张或腐竹（泡发）', 'thin tofu sheets or soaked yuba sticks'], glutinous: ['不宜替代', 'no substitute'], tremella: ['桃胶或省略', 'peach gum, or leave it out'],
}

/** How to tell it has gone off (fresh items). */
export const BAD: Record<string, L> = {
  daikon: ['变软、发糠（切开有空心）或有黑斑', 'Soft, spongy (hollow inside) or dark spots'], bamboo: ['笋肉发黑发软、有酸臭味', 'Dark, soft flesh or a sour smell'], 'spring-bamboo': ['笋肉发黑发软、有酸臭味', 'Dark, soft flesh or a sour smell'],
  napa: ['叶片发黑腐烂或黏滑', 'Black, rotting or slimy leaves'], bokchoy: ['叶子发黄、烂叶或出水', 'Yellow, rotting or wet leaves'], spinach: ['叶片发黑、黏滑、有异味', 'Dark, slimy or smelly leaves'],
  shiitake: ['表面黏滑、发黑或有霉味', 'Slimy, dark or mouldy-smelling'], carrot: ['变软、长白毛或发黑', 'Soft, hairy white mould or black patches'], tomato: ['破皮流汁、长霉或发酸', 'Split, mouldy or sour'],
  potato: ['发芽、变绿（含龙葵素，不能吃）', 'Sprouted or green: contains solanine, do not eat'], broccoli: ['花球发黄或有黑点', 'Yellowing florets or black spots'], cucumber: ['变软、发黏或一头发黄', 'Soft, slimy or yellow at one end'],
  eggplant: ['表皮发皱、按下有凹坑或籽发黑', 'Wrinkled, dented, or dark seeds'], 'lotus-root': ['切面发黑发红、有酸味', 'Cut surface turning black or red, sour smell'], 'winter-melon': ['切面发黏、变色或有异味', 'Slimy, discoloured or smelly cut surface'],
  pea: ['豆荚发黄发黑、豆粒干瘪', 'Yellow or black pods, shrivelled peas'], leek: ['叶片发黄、腐烂出水', 'Yellow, rotting, wet leaves'], 'green-onion': ['葱白变软或腐烂', 'Soft or rotting white part'], scallion: ['叶片发黄发烂', 'Yellow, rotting leaves'],
  ginger: ['长霉或腐烂（有毒素，整块扔掉）', 'Mouldy or rotting: discard the whole piece'], garlic: ['长霉或干瘪变软', 'Mouldy, shrivelled or soft'], pepper: ['表皮起皱变软、出现黑斑', 'Wrinkled, soft or black spots'],
  corn: ['籽粒干瘪或发霉', 'Shrivelled or mouldy kernels'], 'sweet-potato': ['出现黑斑（黑斑病，不能吃）或发软', 'Black spots (black rot, do not eat) or soft'], yam: ['切面发红变软、长霉', 'Red, soft or mouldy flesh'],
  pumpkin: ['切面发黏、长霉或发软', 'Slimy, mouldy or soft at the cut'], lettuce: ['叶片发锈、腐烂出水', 'Rusty, rotting or wet leaves'], tangerine: ['发软、长青霉', 'Soft or blue-green mould'],
  apple: ['果肉发褐变软、有酒味', 'Brown, soft flesh with a boozy smell'], pear: ['果肉发褐变软', 'Brown, soft flesh'], kiwi: ['过软出水、有酒味', 'Mushy, weeping, boozy smell'], persimmon: ['破皮、发酸或长霉', 'Split, sour or mouldy'],
  chestnut: ['果仁发黑、长霉或有虫', 'Black, mouldy or worm-eaten kernels'], grape: ['掉粒、发软出水或长霉', 'Dropping, soft, weeping or mouldy'], strawberry: ['出现白毛或软烂', 'White mould or mushy berries'],
  orange: ['长霉或发软', 'Mould or soft patches'], lemon: ['发硬干缩或长霉', 'Hard and shrivelled or mouldy'], banana: ['果肉发黑出水、有酒味', 'Black, weeping flesh with a boozy smell'], avocado: ['果肉大面积发黑、有异味', 'Mostly black flesh or an off smell'],
  egg: ['放进清水浮起、或打开有异味', 'Floats in water, or smells when cracked'], tofu: ['表面黏滑、发酸', 'Slimy surface or sour smell'], 'tofu-skin': ['发黏、发酸或长霉', 'Sticky, sour or mouldy'],
  chicken: ['颜色发灰、表面黏滑、有异味', 'Grey colour, slimy surface, off smell'], 'chicken-breast': ['颜色发灰、表面黏滑、有异味', 'Grey colour, slimy surface, off smell'],
  pork: ['颜色发暗、黏手、有酸臭味', 'Dull colour, sticky, sour smell'], 'pork-lean': ['颜色发暗、黏手、有酸臭味', 'Dull colour, sticky, sour smell'], ribs: ['颜色发暗、黏手、有异味', 'Dull, sticky, off smell'],
  beef: ['颜色发褐发绿、黏手、有异味', 'Brown or green tinge, sticky, off smell'], lamb: ['解冻后发黏、颜色发暗', 'Sticky or dull once thawed'], fish: ['眼睛浑浊、鳃发暗、肉软有腥臭', 'Cloudy eyes, dark gills, soft flesh, strong smell'],
  'grass-carp': ['眼睛浑浊、鳃发暗、肉软有腥臭', 'Cloudy eyes, dark gills, soft flesh, strong smell'], shrimp: ['发白发黏、虾头发黑、有氨味', 'Chalky, slimy, black heads or an ammonia smell'], tripe: ['发黏、有臭味', 'Sticky or foul-smelling'],
  ham: ['表面发黏、有哈喇味或长绿霉', 'Sticky, rancid or green mould'], sausage: ['发黏、长霉或有哈喇味', 'Sticky, mouldy or rancid'],
  milk: ['结块、发酸', 'Lumpy or sour'], cream: ['结块、发酸', 'Lumpy or sour'], mascarpone: ['发酸、出水或长霉', 'Sour, weeping or mouldy'], cheese: ['长出非本身的霉斑', 'Mould that is not part of the cheese'],
  noodle: ['发黏、发酸或长霉', 'Sticky, sour or mouldy'], bread: ['长霉（整袋扔掉）', 'Any mould: discard the whole bag'], 'rice-cake': ['发酸、发黏或长霉点', 'Sour, slimy or mould spots'],
  peanut: ['发霉、有哈喇味（黄曲霉毒素，整把扔掉）', 'Mouldy or rancid (aflatoxin): discard them all'], rice: ['发霉、结块或有虫', 'Mouldy, clumped or insects'], oats: ['有哈喇味或生虫', 'Rancid smell or insects'],
}

/** A realistic serving where "per 100 g" would mislead (dried goods, condiments, aromatics). */
export const SERVING: Record<string, [g: number, zh: string, en: string]> = {
  goji: [10, '一小把', 'a small handful'], 'red-date': [15, '3 颗', '3 dates'], tremella: [5, '半朵（干）', 'half a head (dried)'], longjing: [3, '一杯茶的茶叶，冲泡后几乎无热量', "a cup's worth of leaves; almost no calories once brewed"],
  'sichuan-pepper': [2, '一小撮', 'a pinch'], chili: [5, '一小把', 'a small handful'], honey: [15, '一汤匙', 'a tablespoon'], sugar: [10, '一勺', 'a spoonful'], 'rock-sugar': [10, '一小块', 'a small lump'],
  salt: [5, '全天建议上限', 'the daily upper limit'], oil: [10, '一汤匙', 'a tablespoon'], 'sesame-oil': [5, '一小勺', 'a teaspoon'], 'soy-sauce': [15, '一汤匙', 'a tablespoon'], 'dark-soy': [5, '一小勺', 'a teaspoon'],
  vinegar: [15, '一汤匙', 'a tablespoon'], wine: [15, '一汤匙', 'a tablespoon'], starch: [10, '一勺', 'a spoonful'], doubanjiang: [15, '一汤匙', 'a tablespoon'], 'oyster-sauce': [15, '一汤匙', 'a tablespoon'],
  'black-bean': [10, '一勺', 'a spoonful'], osmanthus: [10, '一勺', 'a spoonful'], peanut: [20, '一小把', 'a small handful'], cheese: [10, '一勺芝士粉', 'a spoonful, grated'], coffee: [30, '一杯浓缩', 'one espresso'],
  cream: [30, '两汤匙', 'two tablespoons'], mascarpone: [50, '一份甜点用量', 'one dessert portion'], garlic: [10, '3 瓣', '3 cloves'], ginger: [10, '3 片', '3 slices'], scallion: [10, '一根', 'one stalk'], pickled: [30, '一小碟', 'a small dish'],
  ham: [30, '几片', 'a few slices'], sausage: [30, '半根', 'half a sausage'], ladyfinger: [24, '3 根', '3 biscuits'], croutons: [15, '一小把', 'a small handful'],
}

/** Extra nutrients per 100 g (≈ reference values): sodium for salty items, calcium / potassium where they matter. */
export const MINERALS: Record<string, { na?: number; ca?: number; k?: number }> = {
  salt: { na: 39311 }, 'soy-sauce': { na: 5757 }, 'dark-soy': { na: 6000 }, 'oyster-sauce': { na: 4500 }, doubanjiang: { na: 6000 }, 'black-bean': { na: 2900 },
  pickled: { na: 3300 }, ham: { na: 2400 }, sausage: { na: 1400 }, cheese: { na: 1600, ca: 1184 }, vinegar: { na: 260 }, bread: { na: 400 }, noodle: { na: 120 },
  tofu: { ca: 164 }, 'tofu-skin': { ca: 116 }, milk: { ca: 104 }, egg: { ca: 56 }, shrimp: { ca: 325 }, spinach: { ca: 66, k: 311 }, bokchoy: { ca: 90 },
  banana: { k: 256 }, potato: { k: 342 }, avocado: { k: 485 }, 'sweet-potato': { k: 130 }, tomato: { k: 163 }, yam: { k: 213 }, 'red-date': { k: 524 }, goji: { k: 434 },
}

/** Allergen tags missing or incomplete in ingredients.ts (must match the profile list in M02). */
export const ALLERGEN_FIX: Record<string, string> = {
  'soy-sauce': '大豆、小麦', 'dark-soy': '大豆、小麦', doubanjiang: '大豆、小麦', 'black-bean': '大豆', wine: '小麦', 'sesame-oil': '芝麻', ladyfinger: '小麦、鸡蛋', croutons: '小麦', noodle: '小麦',
}

/** Season corrections so the solar-term recommendations and the month strip agree. */
export const MONTH_FIX: Record<string, number[]> = {
  chestnut: r(9, 1), leek: r(2, 5), pear: r(8, 3), pea: r(3, 5), tomato: r(5, 9), 'winter-melon': r(5, 9), 'lotus-root': r(7, 2),
}

/** Link to a technique page where one exists. */
export const TECH: Record<string, string> = { bamboo: 'blanch', 'spring-bamboo': 'blanch', spinach: 'blanch', tomato: 'tomato-soft', egg: 'egg-fluffy' }

/** Tidier storage text where the original was terse (zh, en), by ingredient and method. */
export const STORE_FIX: Record<string, Record<string, L>> = {
  bokchoy: { 冷藏: ['保鲜袋装好冷藏 3 天，根朝下', 'Bagged, roots down, 3 days chilled'] },
  spinach: { 冷藏: ['纸巾包好装袋，3 天内吃完', 'Wrapped in paper towel and bagged; eat within 3 days'] },
  shiitake: { 冷藏: ['装纸袋冷藏 5 天，别用塑料袋', 'In a paper bag for 5 days; not plastic'] },
  carrot: { 冷藏: ['去掉叶子，装袋冷藏 2 周', 'Remove leaves; bagged, 2 weeks chilled'] },
  tomato: { 常温: ['蒂朝下放在阴凉处 3 天，熟透再冷藏', 'Stem side down somewhere cool for 3 days; chill only once ripe'] },
  tangerine: { 常温: ['通风处摊开放 1 周，别闷在袋里', 'Spread out somewhere airy for a week; not in a closed bag'] },
  apple: { 冷藏: ['单独装袋冷藏 3 周，避免催熟其他水果', 'Bag separately, 3 weeks chilled; it ripens other fruit'] },
  tofu: { 冷藏: ['泡在淡盐水里冷藏 2 天，每天换水', 'Submerged in lightly salted water for 2 days; change daily'] },
  chicken: { 冷藏: ['原包装冷藏，1–2 天内做完', 'In its pack, chilled; cook within 1–2 days'], 冷冻: ['按一次用量分装冷冻，3 个月内吃完', 'Portioned for one meal; use within 3 months'] },
}

/** New ingredients needed by the solar-term recommendations and the leek photo. */
export const NEW_INGREDIENTS = [
  { id: 'spring-bamboo', name: '春笋', group: 'veg' as const, art: 'x:bamboo', supply: 'local' as const, origin: '杭州临安', unit: 'g', price: { v: 8, per: '斤' }, allergen: undefined,
    en: { n: 'Spring bamboo shoots', o: "Lin'an, Hangzhou" }, m: r(3, 5),
    pick: [['笋壳嫩黄带紫、笋形短粗', 'Pale yellow-purple husks; short, stout shoots'], ['底部切口白嫩、湿润', 'Moist, white cut base'], ['掂着沉、节间紧密', 'Heavy, with tightly spaced nodes']] as L[],
    store: [['冷藏', '带壳冷藏 3 天；剥好焯水后可放 5 天', 'In the husk, 3 days; peeled and blanched, 5 days']] as [string, string, string][],
    eat: ['油焖春笋、腌笃鲜、春笋炒肉。', 'Braised in oil, in yanduxian soup, or stir-fried with pork.'] as L, pair: ['咸肉、鲜肉、雪菜、香菇', 'salt pork, fresh pork, snow vegetable, shiitake'] as L,
    prep: [['剥壳切滚刀块，冷水下锅焯 5 分钟去涩', 'Peel, roll-cut and blanch from cold water for 5 min'], ['油焖时多放一点糖和老抽，焖到入味', 'For braising, use a little more sugar and dark soy and cook until glossy']] as L[],
    n: { kcal: 25, p: 2.4, f: 0.1, c: 5.1, fiber: 2.8, vc: 5 } },
  { id: 'peach', name: '水蜜桃', group: 'fruit' as const, art: 'peach', supply: 'local' as const, origin: '浙江奉化、桐乡', unit: '个', price: { v: 10, per: '斤' }, allergen: undefined,
    en: { n: 'White peach', o: 'Fenghua and Tongxiang, Zhejiang' }, m: r(6, 8),
    pick: [['果皮白里透红、绒毛均匀', 'Creamy skin blushed with red, even fuzz'], ['闻着香甜、轻按微软', 'Sweet-smelling and slightly soft'], ['没有磕碰和褐斑', 'No bruises or brown spots']] as L[],
    store: [['常温', '未熟的常温放 1–2 天', 'Unripe, 1–2 days at room temperature'], ['冷藏', '熟桃冷藏 2–3 天，吃前回温', 'Ripe, 2–3 days chilled; bring back to room temperature']] as [string, string, string][],
    eat: ['直接吃、做桃子酸奶杯、糖水。', 'Fresh, with yoghurt, or in a light syrup.'] as L, pair: ['酸奶、燕麦、乌龙茶', 'yoghurt, oats, oolong tea'] as L,
    prep: [['用清水加少许盐轻搓去绒毛', 'Rub gently in salted water to remove the fuzz'], ['熟透的水蜜桃可直接撕皮', 'A ripe white peach peels by hand']] as L[],
    n: { kcal: 46, p: 0.6, f: 0.1, c: 11.0, fiber: 1.0, vc: 10 } },
  { id: 'green-onion', name: '大葱', group: 'veg' as const, art: 'onion', supply: 'outside' as const, origin: '山东章丘', unit: 'g', price: { v: 4, per: '斤' }, allergen: undefined,
    en: { n: 'Leek (Chinese)', o: 'Zhangqiu, Shandong' }, m: r(11, 3),
    pick: [['葱白长而粗、紧实', 'Long, thick, firm white part'], ['葱叶翠绿、不发黄', 'Green leaves without yellowing'], ['掂着沉、水分足', 'Heavy and juicy']] as L[],
    store: [['常温', '竖着放在阴凉通风处 1–2 周', 'Upright somewhere cool and airy for 1–2 weeks']] as [string, string, string][],
    eat: ['葱爆羊肉、葱烧豆腐、炖肉去腥。', 'Stir-fried with lamb, braised with tofu, or to freshen stews.'] as L, pair: ['羊肉、牛肉、豆腐、鸡蛋', 'lamb, beef, tofu, egg'] as L,
    prep: [['剥掉外层老皮，冲洗夹在叶间的泥沙', 'Peel off the outer layer and rinse out the grit between leaves'], ['葱白切段爆香，葱叶切丝做点缀', 'Fry the white for aroma; shred the green for garnish']] as L[],
    n: { kcal: 33, p: 1.6, f: 0.3, c: 6.5, fiber: 2.2, vc: 3 } },
]
