/** English recipe content, keyed by recipe id. Steps mirror the Chinese: [title, text, cue?, safety?]. */
type S = [string, string, string?, string?]
export const EN_RECIPES: Record<string, { n: string; d: string; r?: string; notes?: Record<string, string>; s: S[] }> = {
  'tomato-egg': { n: 'Tomato & Egg Stir-fry', d: 'The first dish every home cook learns: sweet-sour, jammy tomatoes and fluffy eggs. Perfect over rice.', r: 'Ready in 20 min with the wok you use most', notes: { oil: 'about 2 tbsp' }, s: [
    ['Cut the tomatoes', 'Core the tomatoes and roll-cut into 2 cm chunks; slice the scallion.', 'Even-sized chunks; keep the juice on the board to add with them'],
    ['Beat the eggs', 'Add 1 g salt and beat with chopsticks in one direction until frothy.', 'Fine bubbles across the surface, no lumps of white', 'Wash your hands after handling raw egg before touching other food'],
    ['Scramble the eggs', 'Heat 1 tbsp oil until it shimmers, pour in the eggs, push once the edges set and remove at 70% done.', 'Large fluffy curds, still a little wet on top', 'If the oil smokes, take the pan off the heat first'],
    ['Stir-fry the tomatoes', 'Add another 1 tbsp oil, stir-fry the tomatoes over medium heat and press out the juice.', 'Tomatoes soften and break down; the sauce thickens and turns orange-red'],
    ['Combine and season', 'Return the eggs, add 1 g salt and the sugar, and toss so the eggs soak up the sauce.', 'Eggs coated in tomato sauce with a little left in the pan'],
    ['Serve', 'Scatter the scallion, turn off the heat and plate.', 'The scallion turns bright green; serve straight away'],
  ] },
  'bamboo-chicken': { n: 'Winter Bamboo Shoots with Diced Chicken', d: 'Lin\'an winter bamboo shoots diced and stir-fried with tender chicken: savory with a hint of sweetness.', r: 'Winter bamboo shoots are in season locally', s: [
    ['Prepare the shoots', 'Peel and dice the shoots, then blanch in boiling water for 3 minutes to remove bitterness.', 'The shoots turn translucent'],
    ['Marinate the chicken', 'Dice the breast into 1.5 cm cubes, toss with cooking wine and starch, and rest 5 minutes.', undefined, 'Keep raw-meat boards separate from cooked food'],
    ['Flash-fry the chicken', 'Stir the chicken quickly in warm oil until it turns white, then remove.', 'All the chicken is white with no pink'],
    ['Stir-fry together', 'Fry the shoots and green pepper for 1 minute, return the chicken and toss with light soy sauce.', 'Chicken glazed with sauce; pepper just cooked'],
  ] },
  'bokchoy-shiitake': { n: 'Bok Choy with Shiitake', d: 'Frost-sweetened bok choy with savory shiitake: a vegetable dish in ten minutes.', s: [
    ['Wash and cut', 'Halve and wash the bok choy, slice the shiitake and crush the garlic.'],
    ['Fry the mushrooms', 'Fry the garlic in hot oil, add the shiitake and cook until soft and juicy.', 'Mushroom edges lightly browned'],
    ['Add the greens', 'Over high heat add the stems, then the leaves, and toss with oyster sauce for 1 minute.', 'Leaves just wilted and bright green'],
  ] },
  'napa-plain': { n: 'Simple Stir-fried Napa Cabbage', d: 'Thinly sliced napa cabbage flash-fried to keep its crunch: the lightest winter vegetable dish.', s: [
    ['Cut the cabbage', 'Slice the stems thinly on an angle and tear the leaves.'],
    ['Stems before leaves', 'Fry the garlic, cook the stems for 2 minutes, then add the leaves.', 'Stems turn translucent'],
    ['Season', 'Add salt, toss and serve.'],
  ] },
  kungpao: { n: 'Kung Pao Chicken', d: 'Smoky chili with a sweet-sour lychee-style sauce, tender chicken and crunchy peanuts.', s: [
    ['Marinate the chicken', 'Toss the diced chicken with light soy sauce and starch.'],
    ['Mix the sauce', 'Stir vinegar, sugar, soy sauce, starch and water into a sweet-sour sauce.', 'Sugar fully dissolved'],
    ['Bloom the spices', 'Fry dried chilies and Sichuan pepper over low heat, then stir-fry the chicken over high heat.', undefined, 'Chilies burn easily; add the chicken as soon as they smoke'],
    ['Add the sauce', 'Add scallion, pour in the sauce to glaze, then stir in the peanuts.', 'The sauce clings to the chicken and looks glossy'],
  ] },
  'vinegar-napa': { n: 'Vinegar-glazed Napa Cabbage', d: 'Shandong home cooking: tangy, crunchy and great with rice.', s: [
    ['Slice the cabbage', 'Slice the stems thinly on an angle.'],
    ['Flash-fry', 'Fry dried chilies in hot oil and stir-fry the stems over high heat for 1 minute.'],
    ['Glaze', 'Splash vinegar around the wok, add sugar and soy sauce, and thicken lightly.', 'Stems translucent and lightly glazed'],
  ] },
  'longjing-shrimp': { n: 'Longjing Tea Shrimp', d: 'A Hangzhou classic: pearly river shrimp scented with Longjing green tea.', notes: { egg: 'white only' }, s: [
    ['Coat the shrimp', 'Pat the shrimp dry, coat with salt, egg white and starch, and chill 15 minutes.'],
    ['Brew the tea', 'Steep the Longjing in 80℃ water; keep the leaves and a little tea.'],
    ['Flash-fry', 'Slide the shrimp through warm oil until just white, then remove.', 'Shrimp pearly white and curled into a C'],
    ['Toss together', 'Add the tea leaves and tea, return the shrimp and toss with Shaoxing wine.'],
  ] },
  'oyster-lettuce': { n: 'Lettuce with Oyster Sauce', d: 'Cantonese blanched lettuce with oyster sauce, on the table in five minutes.', s: [
    ['Blanch the lettuce', 'Blanch in boiling water with a few drops of oil for 30 seconds and plate.', 'Leaves bright green and just softened'],
    ['Make the sauce', 'Fry minced garlic, add oyster sauce and a little water and bring to a boil.'],
    ['Pour over', 'Spoon the sauce over the lettuce.'],
  ] },
  'pickled-bamboo': { n: 'Pickled Greens with Winter Bamboo', d: 'Hangzhou winter home cooking: salty pickled greens bring out the shoots\' sweetness.', r: 'Pickling season starts with Minor Snow', s: [
    ['Blanch the shoots', 'Slice the shoots and blanch for 3 minutes.'],
    ['Fry the greens', 'Chop the pickled greens and fry in hot oil until fragrant.'],
    ['Combine', 'Add the shoots, a splash of water, cover 2 minutes and reduce.', 'Liquid gone, shoots glossy'],
  ] },
  'tomato-tofu-soup': { n: 'Tomato & Tofu Soup', d: 'Tomatoes fried until rich, then simmered with tofu: a tangy, warming bowl.', s: [
    ['Prep', 'Cut the tomatoes into chunks and the tofu into 2 cm cubes.'],
    ['Fry the tomatoes', 'Fry the tomatoes in a little oil until juicy.', 'Tomatoes soft, broth turning red'],
    ['Simmer', 'Add 600 ml hot water, bring to a boil, add the tofu and simmer 5 minutes.', undefined, 'Stand back when adding water to avoid spatter'],
    ['Season', 'Add salt and scatter scallion.'],
  ] },
  yanduxian: { n: 'Yanduxian (Bamboo & Pork Soup)', d: 'Cured pork, fresh pork and winter shoots simmered into a milky broth: the taste of a Jiangnan winter.', r: 'Winter bamboo shoots are in season locally', s: [
    ['Blanch the meat', 'Start the cured pork and ribs in cold water and blanch off the scum.'],
    ['Simmer the broth', 'Add plenty of hot water, ginger and Shaoxing wine; boil, then simmer 60 minutes.', 'Broth turns milky white', 'Never let the clay pot boil dry'],
    ['Add the shoots', 'Add the bamboo shoots and simmer 20 minutes more.'],
    ['Add tofu-skin knots', 'Simmer the knots 5 minutes; taste before adding any salt.'],
  ] },
  'lotus-rib-soup': { n: 'Lotus Root & Pork Rib Soup', d: 'Starchy lotus root simmered until stringy, ribs falling off the bone: an easy Cantonese slow soup.', s: [
    ['Blanch the ribs', 'Start the ribs in cold water, blanch 5 minutes and rinse.'],
    ['Simmer', 'Add lotus root, ginger, red dates and water; boil, then simmer 80 minutes.'],
    ['Season', 'Salt just before serving.'],
  ] },
  'winter-melon-soup': { n: 'Winter Melon Soup', d: 'A clear, light soup of winter melon with ginger.', s: [
    ['Slice the melon', 'Peel the winter melon and slice thinly.'],
    ['Simmer', 'Add the melon and ginger to boiling water and cook 8 minutes over medium heat.', 'Melon turns translucent'],
    ['Season', 'Add salt and scallion.'],
  ] },
  hulatang: { n: 'Hulatang (Peppery Soup)', d: 'The soul of a Henan breakfast: thick, peppery and warming.', s: [
    ['Wash out the gluten', 'Rest a flour dough, then rinse it to leave the gluten.'],
    ['Make the base', 'Simmer sliced beef, tofu skin and glass noodles for 15 minutes.'],
    ['Thicken', 'Stir in starch slurry in stages and season with ground pepper.', 'The soup coats the back of a spoon'],
  ] },
  'mushroom-cream': { n: 'Cream of Mushroom Soup', d: 'Mushrooms fried, blended and finished with cream for a rich Western soup.', s: [
    ['Fry the mushrooms', 'Soften diced potato in butter, then cook the mushrooms until their liquid evaporates.'],
    ['Simmer', 'Stir in flour, add milk and water and simmer 10 minutes.'],
    ['Blend', 'Off the heat, blend until smooth and stir in the cream.', undefined, 'Cover hot soup when blending so it can\'t splash'],
  ] },
  'napa-tofu-soup': { n: 'Napa Cabbage & Tofu Soup', d: 'A northern winter staple: sweet cabbage and silky tofu.', s: [
    ['Prep', 'Cut the cabbage into pieces and the tofu into cubes.'],
    ['Simmer', 'Add tofu and stems to boiling water, then the leaves, and cook 6 minutes.'],
    ['Season', 'Add salt and serve.'],
  ] },
  'daikon-chicken': { n: 'Daikon & Chicken Stew', d: 'Xiaoshan daikon stewed with chicken legs until it soaks up the broth; clear, golden soup.', r: 'Daikon is in season locally; ready in 35 min', s: [
    ['Blanch the chicken', 'Chop the legs, start in cold water with ginger and wine, and skim.', undefined, 'Rinse in warm water after skimming so the meat stays tender'],
    ['Cut the daikon', 'Peel and roll-cut the daikon.', 'Pieces about the size of the chicken'],
    ['Simmer', 'Add 1 L hot water, bring to a boil, then simmer 15 minutes.', 'Broth pale gold and clear'],
    ['Add the daikon', 'Add the daikon, simmer 10 minutes, then salt and goji berries.', 'Chopsticks slide easily through the daikon'],
  ] },
  'shiitake-chicken': { n: 'Shiitake Chicken Stew', d: 'Qingyuan shiitake perfume the chicken broth: the coziest pot of winter.', s: [
    ['Soak the shiitake', 'Score the caps with a cross and soak; keep the water.'],
    ['Blanch the chicken', 'Start the chicken in cold water, blanch and rinse.'],
    ['Brown', 'Brown the chicken in a little oil, then add the ginger.', 'Skin rendered, edges golden'],
    ['Simmer', 'Add hot water, red dates, shiitake and their soaking water; simmer 20 minutes.', 'A layer of golden oil on the surface', 'Keep the pot at least half full so it never boils dry'],
    ['Season', 'Add salt and simmer 3 more minutes.'],
    ['Serve', 'Skim off excess fat and ladle into bowls.'],
  ] },
  dongpo: { n: 'Dongpo Pork', d: 'Hangzhou\'s famous pork belly braised slowly in Shaoxing wine: meltingly tender, never greasy.', s: [
    ['Blanch the pork', 'Blanch the belly whole for 10 minutes, cut into 5 cm cubes and tie.'],
    ['Line the pot', 'Line a clay pot with scallion and ginger; add the pork skin-side down.'],
    ['Slow braise', 'Add Shaoxing wine, dark soy sauce and rock sugar; braise 90 minutes on low.', undefined, 'Keep at a bare simmer and check the liquid now and then'],
    ['Reduce', 'Turn the pork, braise 20 minutes more and reduce the sauce.', 'Yields to a chopstick; glossy and agate-red'],
  ] },
  mapo: { n: 'Mapo Tofu', d: 'Numbing, spicy, hot, fragrant, crisp, tender and fresh: Sichuan in one dish.', notes: { beef: 'minced' }, s: [
    ['Blanch the tofu', 'Cube the tofu and blanch in lightly salted water for 1 minute.'],
    ['Fry the beef', 'Fry the beef until crisp, add the bean paste and fry until the oil turns red.'],
    ['Simmer the tofu', 'Add water and the tofu; simmer 4 minutes.'],
    ['Thicken', 'Thicken in three additions; finish with Sichuan pepper and scallion.', 'Glossy red sauce clinging to the tofu'],
  ] },
  'hui-yipinguo': { n: 'Huizhou Layered Hot Pot', d: 'Layers of vegetables, pork belly, tofu and eggs: Huizhou\'s winter reunion dish.', s: [
    ['Prep', 'Slice the pork, cut the shoots and pan-fry the tofu golden.'],
    ['Layer the pot', 'Layer from the bottom: cabbage, shoots, pork, tofu, eggs.'],
    ['Braise', 'Add the sauce and braise on low for 60 minutes.'],
  ] },
  'sixi-meatball': { n: 'Four Joy Meatballs', d: 'A Shandong banquet dish: four large meatballs fried then braised, for luck, wealth, long life and happiness.', s: [
    ['Mix the filling', 'Stir the mince with egg and scallion-ginger water in one direction until springy.'],
    ['Fry the meatballs', 'Shape 4 large balls and fry until set.', undefined, 'Lower them gently into the hot oil'],
    ['Braise', 'Add the sauce and braise on low for 30 minutes.'],
  ] },
  'steamed-bass': { n: 'Steamed Sea Bass', d: 'Cantonese-style: eight minutes in the steamer, finished with hot oil and soy.', s: [
    ['Prepare the fish', 'Score the back of the bass and lay ginger on top.', undefined, 'Fins are sharp; wear gloves'],
    ['Steam', 'Steam over boiling water on high for 8 minutes, then rest 2 minutes with the heat off.', 'The eyes bulge and turn white'],
    ['Finish with oil', 'Pour off the liquid, add shredded scallion, then hot oil and seasoned soy sauce.', undefined, 'Hot oil spatters; pour slowly'],
  ] },
  'black-bean-ribs': { n: 'Steamed Ribs with Black Beans', d: 'A dim sum classic: ribs marinated in fermented black beans and garlic, tender and juicy.', s: [
    ['Soak the ribs', 'Chop the ribs small and soak 20 minutes to draw out the blood.'],
    ['Marinate', 'Toss with black beans, garlic, soy sauce and starch.'],
    ['Steam', 'Steam on high for 20 minutes.', 'Ribs shrink and the meat turns white'],
  ] },
  'egg-custard': { n: 'Steamed Egg Custard', d: 'Egg and warm water at 1:1.5, steamed until smooth as glass.', s: [
    ['Make the mixture', 'Beat the eggs with 1.5× warm water and salt, sieve and skim the foam.', 'No bubbles on the surface'],
    ['Steam', 'Cover with a plate and steam over medium-low for 10 minutes.', 'The centre no longer wobbles loose'],
    ['Season', 'Drizzle with soy sauce and sesame oil.'],
  ] },
  'garlic-shrimp': { n: 'Garlic Shrimp on Glass Noodles', d: 'Butterflied shrimp on glass noodles under golden and raw garlic.', s: [
    ['Soak the noodles', 'Soften the noodles in warm water and spread on the plate.'],
    ['Fry the garlic', 'Fry half the garlic golden and mix with the raw half.'],
    ['Steam', 'Lay the shrimp on the noodles, top with garlic and steam 6 minutes.', 'Shrimp fully pink'],
  ] },
  'chopped-chili-fish': { n: 'Fish Head with Chopped Chilies', d: 'Hunan\'s signature: a fish head under bright red chopped chilies, fresh and fiery.', notes: { 'grass-carp': 'head only', chili: 'chopped, pickled' }, s: [
    ['Prepare the head', 'Split the head in half, rinse and rub with cooking wine.'],
    ['Add the chilies', 'Spread the chilies and ginger evenly on top.'],
    ['Steam', 'Steam on high for 12 minutes and finish with hot oil.'],
  ] },
  'steamed-yam-pumpkin': { n: 'Steamed Yam & Pumpkin', d: 'An oil-free whole-food side, drizzled with a little honey.', s: [
    ['Cut', 'Peel the yam and pumpkin and cut into pieces.', undefined, 'Yam sap can itch; wear gloves'],
    ['Steam', 'Steam over boiling water for 15 minutes.', 'Chopsticks slide through easily'],
    ['Plate', 'Drizzle with honey and scatter goji berries.'],
  ] },
  'napa-apple-salad': { n: 'Napa Cabbage & Apple Salad', d: 'Shredded cabbage heart and apple in a lemon-honey dressing: crisp and refreshing.', notes: { napa: 'heart only' }, s: [
    ['Shred', 'Shred the cabbage heart and apple; soak the apple in lightly salted water.'],
    ['Make the dressing', 'Mix lemon juice, honey and a pinch of salt.'],
    ['Toss', 'Drain, toss with the dressing and scatter crushed peanuts.'],
  ] },
  'smashed-cucumber': { n: 'Smashed Cucumber', d: 'Smashed so it soaks up garlic and vinegar: a five-minute cold dish.', s: [
    ['Smash', 'Smash the cucumber with the flat of the knife and cut into pieces.'],
    ['Season', 'Toss with garlic, vinegar, salt and sesame oil.'],
  ] },
  'saliva-chicken': { n: 'Saliva Chicken', d: 'Poached chicken under chili oil dressing: numbing, spicy and savory.', s: [
    ['Poach', 'Lower the chicken into boiling water and poach gently for 15 minutes.', undefined, 'Cut to check there is no pink juice before eating'],
    ['Ice bath', 'Chill in ice water for 10 minutes.'],
    ['Dress', 'Chop and pour over chili oil, soy sauce, vinegar, Sichuan pepper and peanuts.'],
  ] },
  'daikon-shred': { n: 'Daikon Slaw', d: 'Salted daikon shreds dressed with vinegar: crisp, refreshing and a good palate cleanser.', r: 'Daikon is in season locally', s: [
    ['Shred', 'Shred the daikon and salt for 10 minutes.'],
    ['Squeeze', 'Squeeze out the water.', 'Soft but still crunchy'],
    ['Dress', 'Toss with vinegar, sugar and chili oil.'],
  ] },
  caesar: { n: 'Caesar Salad', d: 'Romaine, pan-fried chicken breast, croutons and Parmesan.', s: [
    ['Cook the chicken', 'Pound the breast thin and fry 3 minutes a side.', undefined, 'Cut only when the centre reaches 74℃'],
    ['Dress the leaves', 'Tear the lettuce and toss with dressing.'],
    ['Plate', 'Top with chicken, croutons and shaved cheese.'],
  ] },
  'spinach-peanut': { n: 'Spinach with Aged Vinegar & Peanuts', d: 'Blanched spinach with crunchy peanuts and aged vinegar.', s: [
    ['Blanch', 'Blanch 30 seconds, cool and squeeze dry.', 'Spinach turns deep green'],
    ['Dress', 'Cut and toss with vinegar, sugar and peanuts.'],
  ] },
  'egg-greens-noodle': { n: 'Egg & Greens Noodle Soup', d: 'A one-pot noodle soup with fried eggs and bok choy.', s: [
    ['Fry the eggs', 'Fry two eggs.'],
    ['Cook the noodles', 'Add water, bring to a boil and cook the noodles 4 minutes.'],
    ['Add greens', 'Add the bok choy for 1 minute and season with soy sauce.'],
  ] },
  pianerchuan: { n: 'Pian\'erchuan Noodles', d: 'Hangzhou\'s noodle-shop favorite topped with pickled greens, bamboo and pork.', r: 'Local winter bamboo and pickled greens', s: [
    ['Prep', 'Slice the pork and shoots thinly; chop the pickled greens.'],
    ['Make the topping', 'Fry the pork until white, add shoots and greens, add water and boil.'],
    ['Add the noodles', 'Par-cook the noodles, then simmer them in the topping broth for 1 minute.'],
  ] },
  'claypot-rice': { n: 'Clay Pot Rice with Chinese Sausage', d: 'Cured sausage over rice in a clay pot, with a crispy crust on the bottom.', s: [
    ['Soak the rice', 'Soak the rice for 30 minutes.'],
    ['Cook the rice', 'Oil the pot, add rice and water and cook over medium until absorbed.'],
    ['Add the sausage', 'Top with sausage and an egg, drizzle oil round the edge and cook on low 12 minutes.', 'You hear sizzling and smell toasted rice'],
    ['Sauce', 'Add blanched greens and drizzle with seasoned soy sauce.'],
  ] },
  dandan: { n: 'Dan Dan Noodles', d: 'Crispy pork, chili oil and sesame sauce tossed through every strand.', s: [
    ['Fry the pork', 'Fry the mince until crisp and add preserved greens.'],
    ['Make the base', 'Mix chili oil, soy sauce, vinegar, Sichuan pepper and peanuts in the bowl.'],
    ['Cook the noodles', 'Cook noodles and greens, drain into the bowl and top with the pork.'],
  ] },
  huimian: { n: 'Lamb Huimian', d: 'Zhengzhou\'s hand-pulled wide noodles in lamb broth with glass noodles and tofu skin.', s: [
    ['Make the dough', 'Rest the dough 20 minutes, then pull into wide strips.'],
    ['Heat the broth', 'Bring the lamb broth to a boil and add glass noodles and tofu skin.'],
    ['Cook the noodles', 'Cook the strips 3 minutes; finish with goji and cilantro.'],
  ] },
  bolognese: { n: 'Spaghetti Bolognese', d: 'A slow tomato and beef sauce clinging to every strand.', notes: { beef: 'minced' }, s: [
    ['Make the sauce', 'Brown the beef and carrot, add tomatoes and simmer 20 minutes.'],
    ['Cook the pasta', 'Boil the spaghetti in salted water for 9 minutes.', 'A thin white core when you bite through'],
    ['Toss', 'Toss with the sauce and grate cheese on top.'],
  ] },
  'ham-rice': { n: 'Cured Pork & Greens Rice', d: 'Jiangnan\'s winter one-pot rice: cured pork fat flavors the greens and rice.', r: 'Pickling season', s: [
    ['Fry', 'Render the diced cured pork and soften the bok choy stems.'],
    ['Cook the rice', 'Cook with the rice in the rice cooker as usual.'],
    ['Fold in leaves', 'Fold in the leaves when the rice is done and rest 5 minutes.'],
  ] },
  'oat-milk-bowl': { n: 'Egg, Oat & Milk Bowl', d: 'Oats cooked in milk with a boiled egg and fruit: breakfast in ten minutes.', s: [
    ['Boil the egg', 'Start the egg in cold water and cook 8 minutes.'],
    ['Cook the oats', 'Simmer the oats in milk for 3 minutes.', undefined, 'Milk boils over easily; keep the heat low and stir'],
    ['Assemble', 'Top with sliced banana and the egg; drizzle with honey.'],
  ] },
  'avocado-toast': { n: 'Avocado & Egg Toast', d: 'Whole-wheat toast with smashed avocado and a soft egg.', s: [
    ['Toast', 'Toast the bread golden.'],
    ['Smash', 'Mash the avocado with lemon juice and salt.'],
    ['Fry the egg', 'Fry a soft egg and set it on the toast.'],
  ] },
  'millet-pumpkin': { n: 'Pumpkin Millet Porridge', d: 'Millet simmered until creamy with melting pumpkin: golden and sweet.', s: [
    ['Cut the pumpkin', 'Peel and dice the pumpkin.'],
    ['Simmer', 'Add millet and pumpkin to boiling water and simmer 25 minutes.', 'A creamy film forms on top', 'Stir now and then so it doesn\'t catch'],
  ] },
  'yam-date-congee': { n: 'Yam & Red Date Congee', d: 'A gentle winter breakfast porridge, easy on the stomach.', s: [
    ['Dice the yam', 'Peel and dice the yam.', undefined, 'Wear gloves; the sap can itch'],
    ['Simmer', 'Boil the rice, add yam and dates and simmer 30 minutes.'],
    ['Add goji', 'Add goji berries 2 minutes before serving.'],
  ] },
  'quinoa-chicken': { n: 'Quinoa Chicken Power Bowl', d: 'Quinoa, seared chicken breast, broccoli and mandarin: a high-protein bowl.', s: [
    ['Cook the quinoa', 'Boil the quinoa 12 minutes and drain.'],
    ['Sear the chicken', 'Sear 3 minutes a side and slice.'],
    ['Assemble', 'Bowl up with blanched broccoli and mandarin segments.'],
  ] },
  'rock-sugar-pear': { n: 'Pear Stewed with Rock Sugar', d: 'A soothing sweet soup for dry days, the pear stewed until translucent.', r: 'Minor Snow is dry; this soothes', s: [
    ['Prepare the pear', 'Core and cut the pears.'],
    ['Double-boil', 'Add rock sugar and dates and double-boil for 40 minutes.', 'Pear flesh is translucent'],
  ] },
  'double-skin-milk': { n: 'Double-skin Milk Pudding', d: 'Shunde\'s silky milk pudding with two layers of milk skin.', notes: { egg: 'whites only' }, s: [
    ['First skin', 'Heat milk to just below boiling, pour into a bowl and let a skin form.'],
    ['Add egg white', 'Pour the milk out under the skin, mix with egg white and sugar, sieve and pour back.'],
    ['Steam', 'Cover with film and steam over medium for 15 minutes.', 'Set on top and no longer wobbles loose'],
  ] },
  'basi-digua': { n: 'Candied Sweet Potato', d: 'Shandong\'s spun-sugar technique: crisp outside, soft inside, with golden threads.', s: [
    ['Fry the potato', 'Coat chunks lightly in starch and fry golden.', undefined, 'Hot-oil frying; keep children away'],
    ['Cook the syrup', 'Melt sugar in a little oil over low heat until amber.', 'Big bubbles turn small and the syrup is amber', 'The syrup is extremely hot; never touch it'],
    ['Coat', 'Toss the potato in quickly; dip in cold water as you eat.'],
  ] },
  'tremella-lotus': { n: 'Snow Fungus & Lotus Seed Soup', d: 'Snow fungus simmered until silky with soft lotus seeds: a soothing winter dessert.', s: [
    ['Rehydrate', 'Soak the fungus in cold water for 2 hours and tear small.'],
    ['Simmer', 'Add water and simmer on low for 60 minutes.', 'The liquid turns thick and silky'],
    ['Sweeten', 'Add rock sugar and goji and cook 5 more minutes.'],
  ] },
  'osmanthus-lotus': { n: 'Osmanthus Sticky Rice Lotus Root', d: 'West Lake lotus root stuffed with sticky rice and simmered with sugar and osmanthus.', r: 'West Lake lotus root is in season', s: [
    ['Stuff', 'Cut off one end, pack the holes with soaked sticky rice and pin the end back on.'],
    ['Simmer', 'Simmer with water and rock sugar on low for 90 minutes.'],
    ['Slice', 'Cool, slice and drizzle with osmanthus syrup.'],
  ] },
  'jiuniang-ball': { n: 'Rice Balls in Sweet Wine Soup', d: 'Tiny glutinous rice balls with sweet fermented rice and osmanthus, a winter solstice treat.', notes: { glutinous: 'glutinous rice flour' }, s: [
    ['Roll the balls', 'Knead the flour with warm water and roll small balls.'],
    ['Cook', 'Boil until they float, then add the fermented rice and rock sugar.', 'All the balls are floating'],
    ['Egg ribbons', 'Drizzle in beaten egg and scatter osmanthus.'],
  ] },
  tiramisu: { n: 'Tiramisu', d: 'Coffee-soaked ladyfingers with mascarpone cream; best after a night in the fridge.', s: [
    ['Make the cream', 'Whisk yolks and sugar until pale and fold in the mascarpone.'],
    ['Dip the biscuits', 'Dip ladyfingers quickly in coffee and lay them down.'],
    ['Chill', 'Layer biscuits and cream; chill at least 4 hours.', undefined, 'Contains raw egg; use eggs safe to eat raw'],
  ] },
}

export const EN_TECH: Record<string, { name: string; tag: string; demo: string[]; cue: string; mistakes: string[] }> = {
  'tomato-soft': { name: 'Knowing when tomatoes are cooked down', tag: 'Wok · Heat', demo: ['Add the tomatoes over medium heat and leave them 20 seconds', 'Press with the back of the spatula until juice comes out', 'Keep stir-frying 1–2 minutes until bright red turns orange-red'],
    cue: 'Edges collapse and break down when pressed; the sauce thickens and starts to bubble.', mistakes: ['Heat too high: skins burn while the inside stays firm', 'Salting too early: too much water, it turns into soup', 'Unripe tomatoes: too sour; balance with 2–3 g sugar'] },
  'egg-fluffy': { name: 'Large, fluffy scrambled eggs', tag: 'Wok · Technique', demo: ['Beat the eggs in one direction until frothy', 'Pour into oil at about 180℃ (small bubbles round a chopstick)', 'Once the edges set, push from the outside in'],
    cue: 'Big fluffy curds, lightly golden underneath, still slightly wet on top.', mistakes: ['Oil too cool: eggs soak up oil and turn greasy', 'Stirring too early: eggs break into tiny bits', 'Cooking too long: eggs turn tough and dry'] },
  blanch: { name: 'Blanching away bitterness', tag: 'Stockpot · Prep', demo: ['Bring a large pot of water to a boil, with a little salt', 'Time it from when the food goes in; leave the lid off', 'Drain and rinse under cold water straight away'],
    cue: 'Bamboo shoots turn translucent and no longer taste astringent.', mistakes: ['Starting in cold water: nutrients lost and texture mushy', 'Too short: oxalic acid remains and tastes astringent'] },
}
