/* 簡報內容：要改文字、行程、價錢都改這個檔，不用動 index.html。
   座標：地圖是 world 座標（2400 x 1350），花束是舞台座標（1600 x 900）。
   頁面順序由 DAYS 自動排：每天先看地圖，再照順序進每一站。 */

/* 地點種類：每種一個顏色和一種卡片樣式 */
const CATS = {
  stay:   {c:'#b08a3e', name:'Where we stay'},
  sight:  {c:'#1f1b1d', name:'Sights'},
  museum: {c:'#4f7186', name:'Museums'},
  market: {c:'#62804f', name:'Markets'},
  jazz:   {c:'#5a4170', name:'Jazz'},
  cruise: {c:'#8fb0c4', name:'On the river'},
  daytrip:{c:'#a8a04a', name:'Day trips'},
  fest:   {c:'#c4313b', name:'Festival'},
  food:   {c:'#8f1f2a', name:'Restaurants'},
};

/* 地圖上的地標（有圖示）。later：這次不排，但留在地圖上「下次再來」 */
const PINS = {
  pavillon:  {x:1770, y:600, icon:'L10-pavillon',        cat:'stay',    name:'Pavillon de la Reine'},
  shangri:   {x:590,  y:640, icon:'L11-shangri-la',      cat:'stay',    name:'Shangri-La'},
  marais:    {x:1650, y:520, icon:'L18-cafe',            cat:'market',  name:'Le Marais', later:1},
  louvre:    {x:1270, y:530, icon:'L02-louvre',          cat:'museum',  name:'The Louvre'},
  chapelle:  {x:1455, y:690, icon:'L04-sainte-chapelle', cat:'sight',   name:'Sainte-Chapelle'},
  notredame: {x:1530, y:718, icon:'L03-notre-dame',      cat:'sight',   name:'Notre-Dame'},
  cruise:    {x:990,  y:575, icon:'T06-boat',            cat:'cruise',  name:'Dinner cruise'},
  giverny:   {x:130,  y:760, icon:'L16-giverny',         cat:'daytrip', name:'Giverny', later:1},
  market:    {x:840,  y:900, icon:'L13-market',          cat:'market',  name:'Saxe-Breteuil & Rodin', later:1},
  orsay:     {x:1140, y:680, icon:'L06-orsay',           cat:'museum',  name:"Musée d'Orsay", later:1},
  montmartre:{x:1250, y:200, icon:'L05-sacre-coeur',     cat:'sight',   name:'Montmartre', later:1},
  canal:     {x:1780, y:330, icon:'L17-canal',           cat:'sight',   name:'Canal Saint-Martin', later:1},
  jazz:      {x:1430, y:590, icon:'L12-jazz',            cat:'jazz',    name:'Duc des Lombards'},
  versailles:{x:200,  y:1190,icon:'L15-versailles',      cat:'daytrip', name:'Versailles'},
  eiffel:    {x:720,  y:780, icon:'L01-eiffel',          cat:'sight',   name:'Eiffel Tower'},
  fete:      {x:1240, y:420, icon:'L19-table',           cat:'fest',    name:'Fête de la Musique'},
  arc:       {x:720,  y:390, icon:'L07-arc',             cat:'sight',   name:'Arc de Triomphe', later:1},
  garnier:   {x:1120, y:330, icon:'L08-garnier',         cat:'sight',   name:'Palais Garnier', later:1},
};

/* 沒有圖示的站：餐廳、機場、觀景點。page：點進去要開哪一頁（預設同名） */
const SPOTS = {
  cdg:       {x:2250, y:90,  name:'CDG airport ↗', page:null},
  breizh:    {x:1700, y:470, name:'Breizh Café'},
  plenitude: {x:1350, y:565, name:'Plénitude'},
  flore:     {x:1320, y:790, name:'Café de Flore'},
  herme:     {x:1390, y:875, name:'Pierre Hermé'},
  trocadero: {x:580,  y:715, name:'Trocadéro', page:'eiffel'},
  julesverne:{x:770,  y:735, name:'Le Jules Verne'},
  dupain:    {x:1720, y:410, name:'Du Pain et des Idées'},
  chartier:  {x:1185, y:290, name:'Bouillon Chartier'},
  ore:       {x:290,  y:1140,name:'Ore'},
};

/* ---------- 每一站的介紹頁 ----------
   cap：t 標題、d 日期、p 介紹、rows 資訊列、$ 價錢；rose：花束上第幾朵（餐廳才有）
   say：講稿（講稿模式和講稿.md 都從這裡來）
   later:1：這次沒排進行程，點圖釘或玫瑰才進去（下次再來）。skip:1：方向鍵跳過這一頁 */
const PAGES = {
  pavillon:  {say:"Our second hotel is named after Queen Anne of Austria. It's a 17th-century house on Place des Vosges, and you walk in through stone arcades into a quiet courtyard. Every one of its 56 rooms is different, about €840 a night.", img:'h1-pavillon', cap:{t:'Pavillon de la Reine', d:'Nights 3–4 · Place des Vosges',
     p:'Named after Queen Anne of Austria. A 17th-century house on Place des Vosges, hidden behind stone arcades.',
     rows:[['Métro', 'Saint-Paul · Chemin Vert'], ['Rooms', '56, every one different']], $:'Deluxe room ≈ €844 a night'}},
  breizh:    {later:1, say:"Breizh Café: buckwheat galettes and Breton cider. Mains are €7 to €15.", img:'r6-breizh-cafe', rose:5, cap:{t:'Breizh Café', d:'Another time · Le Marais',
     p:'Buckwheat galettes with ham, cheese and egg, and Breton cider. Their first Paris café, opened in 2006.', $:'Mains €7–15'}},
  marais:    {later:1, say:"The Marais: old streets and stone arcades. It's free to wander.", img:'c9-marais-cafe', cap:{t:'Le Marais', d:'Another time',
     p:'A slow walk under the arcades and through the old streets, then a nap before the music.',
     rows:[['Métro', 'Saint-Paul'], ['Walk', 'Rue des Rosiers · Place des Vosges']], $:'Free to wander'}},
  jazz:      {say:"Our last night ends with real Paris jazz. Duc des Lombards opened in 1984 and has more than 300 concerts a year. The late set starts at 10. Tickets are €29 to €41.", img:'c11-jazz', cap:{t:'Duc des Lombards', d:'Day 4 · 10 p.m.',
     p:'Open since 1984, with more than 300 concerts a year. Our last night ends with real Paris jazz.',
     rows:[['Sets', '7:30 and 10 p.m., Mon – Sat'], ['Late', 'Free jam after midnight, Fri & Sat']], $:'€29–41 per person'}},

  louvre:    {say:"The Louvre was a royal palace until 1682, and it became a museum in 1793. We go in at 9, because the crowds arrive around 11. The museum says the Sully and Richelieu wings are quieter. A ticket is €32.", img:'c2-louvre', zoom:1.07, cap:{t:'The Louvre', fr:'Musée du Louvre', d:'Day 4 · 9 a.m.',
     p:'A royal palace until 1682, a museum since 1793. We go in at 9, before the crowds arrive around 11.',
     rows:[['Open', '9 a.m. – 6 p.m. · closed Tuesdays'], ['Quiet', 'The Sully and Richelieu wings']], $:'€32 per person'}},
  orsay:     {later:1, say:"Orsay was a train station built for the 1900 World Fair. You can look out through the giant clock. €16 a ticket.", img:'c6-orsay', cap:{t:'Orsay Museum', fr:"Musée d'Orsay", d:'Another time',
     p:'A railway station built for the 1900 World Fair, a museum since 1986. Look out through the giant clock.',
     rows:[['Open', 'Until 9:45 p.m. on Thursdays'], ['Métro', 'Solférino · RER C']], $:'€16 per person online'}},
  plenitude: {later:1, say:"Dinner is Plénitude, three Michelin stars, facing the Seine and the Pont Neuf. Chef Arnaud Donckele is famous for his sauces. It's our most expensive meal: €475 per person.", img:'r9-plenitude', rose:8, cap:{t:'Plénitude', d:'Another time · Cheval Blanc',
     p:'Three Michelin stars, facing the Seine and the Pont Neuf. Chef Arnaud Donckele is famous for his sauces.',
     rows:[['Open', 'Tue – Sat, from 7:30 p.m.']], $:'Tasting menus €475–495 per person'}},

  chapelle:  {say:"King Louis IX built this chapel for the Crown of Thorns, and it was finished in 1248. The windows show more than 1,100 scenes in glass. Book a time online: the security line is the real wait. A ticket is €22.", img:'c3-sainte-chapelle', zoom:1.09, cap:{t:'The Holy Chapel', fr:'Sainte-Chapelle', d:'Day 3 · 11 a.m.',
     p:'Built by Louis IX for the Crown of Thorns and finished in 1248. More than 1,100 scenes in glass.',
     rows:[['Open', '9 a.m. – 7 p.m. in summer'], ['Next door', 'The flower market, since 1808']], $:'€22 per person'}},
  notredame: {say:"Five minutes away is Notre-Dame. After the fire in 2019, it opened again in December 2024, and entry is free. The Crown of Thorns, the reason Sainte-Chapelle was built, is kept here today.", img:'c15-notre-dame', cap:{t:'Notre-Dame Cathedral', fr:'Notre-Dame de Paris', d:'Day 3 · noon',
     p:'Rebuilt after the 2019 fire and open again since December 2024. The Crown of Thorns is kept here.',
     rows:[['Open', 'Sunday 8:15 a.m. – 7:30 p.m. (2026)'], ['Towers', 'Book ahead, €16']], $:'Free · book a time online'}},
  flore:     {say:"Lunch is at Café de Flore. Sartre and Simone de Beauvoir used the first floor as their office. We order a coffee and watch Paris walk by. About €40 for two.", img:'r3-cafe-de-flore', rose:2, cap:{t:'Café de Flore', d:'Day 3 · lunch · Saint-Germain',
     p:'Sartre and de Beauvoir used the first floor as their office. Order a coffee and watch Paris walk by.', $:'≈ €40 for two'}},
  herme:     {later:1, say:"Pierre Hermé is called the Picasso of pastry. Try the Ispahan: rose, lychee and raspberry.", img:'r4-pierre-herme', rose:3, cap:{t:'Pierre Hermé', d:'Another time',
     p:'"The Picasso of pastry." His first Paris shop, opened in 2001. Try the Ispahan: rose, lychee, raspberry.', $:'≈ €40 a box'}},
  cruise:    {say:"Dinner is on Alain Ducasse's electric boat, so it's very quiet. We board near the Eiffel Tower at 7 and spend two hours on the river, and the tower sparkles as we pass. Four courses cost €175 per person.", img:'c14-seine-night', cap:{t:'Dinner on the Seine', fr:'Ducasse sur Seine', d:'Day 3 · 7 p.m.',
     p:'Alain Ducasse on a silent electric boat. Two hours on the river, past the tower while it sparkles.',
     rows:[['Boarding', 'Port Debilly, by the tower'], ['Getting there', 'Taxi, about 20 min']], $:'4 courses €175 per person'}},

  shangri:   {say:"Our first hotel was built for Prince Roland Bonaparte, Napoleon's grand-nephew. Our balcony looks straight at the Eiffel Tower, and after dark the tower sparkles for five minutes every hour. It's our biggest cost: about €4,000 a night.", img:'h2-shangri-la', cap:{t:'Shangri-La', d:'Nights 1–2 · facing the tower',
     p:"Built for Prince Roland Bonaparte, Napoleon's grand-nephew. Our balcony looks straight at the Eiffel Tower.",
     rows:[['Métro', 'Iéna, line 9'], ['At night', 'The tower sparkles every hour']], $:'Terrace Eiffel View Room ≈ €4,000 a night'}},
  versailles:{say:"Louis XIV moved here in 1682. We see the palace and the gardens by day. On summer Saturdays there are the Night Fountains, from 8:30 to 11 p.m., with music and fireworks at the end. The night show is about €35.", img:'c4-versailles', cap:{t:'Palace of Versailles', fr:'Château de Versailles', d:'Day 2 · Saturday',
     p:'Louis XIV moved here in 1682. The palace by day, and fountains and fireworks after dark.',
     rows:[['Getting there', 'RER C, about 1 hour'], ['Night', 'Fountains 8:30 – 11:05 p.m.'], ['Home', 'A car, not the last train']], $:'Passport €37 · fountains ≈ €35'}},
  ore:       {say:"Lunch is Ore, Alain Ducasse's restaurant inside the palace. It looks onto the Royal Courtyard, and the €100 lunch ticket includes entry to the château.", img:'r11-ore', rose:10, cap:{t:'Ore', d:'Day 2 · lunch · inside Versailles',
     p:'Ducasse inside the palace, looking onto the Royal Courtyard. The lunch ticket includes entry to the château.',
     rows:[['Open', 'Tue – Sun, lunch 12 – 2:45']], $:'Lunch + palace €100 per person'}},

  montmartre:{later:1, say:"Sacré-Cœur took 44 years to build. The church is free; the dome is €8 and about 300 steps.", img:'c7-montmartre', cap:{t:'Montmartre', d:'Another time',
     p:'Sacré-Cœur took 44 years to build, from 1875 to 1919. Its white stone gets whiter in the rain.',
     rows:[['Basilica', 'Free · 6:30 a.m. – 10:30 p.m.'], ['Dome', '€8 · about 300 steps, no lift']], $:'Free'}},
  eiffel:    {say:"Trocadéro is a five-minute walk from our hotel. It was built with a gap in the middle, just for this view of the tower. We come at sunset and wait for the lights: after dark, the tower sparkles for five minutes every hour.", img:'c1-eiffel', cap:{t:'Eiffel Tower', fr:'Tour Eiffel', d:'Day 1 · sunset at Trocadéro',
     p:'Trocadéro was built with a gap in the middle, just for this view of the tower.',
     rows:[['Sparkle', '5 minutes every hour after dark'], ['Summit', '€36.70 by lift']], $:'The view is free'}},
  julesverne:{say:"Then we walk across the river to dinner inside the tower. Le Jules Verne is 125 meters up, with a private lift in the south pillar. Two Michelin stars, and seven courses for €345 per person.", img:'r1-jules-verne', rose:0, cap:{t:'Le Jules Verne', d:'Day 1 · dinner · Eiffel Tower',
     p:'On the second floor of the tower, 125 m up, with a private lift in the south pillar.',
     rows:[['Stars', 'Two Michelin stars'], ['Chef', 'Frédéric Anton']], $:'5 courses €305 · 7 courses €345'}},

  dupain:    {later:1, say:"A bakery since 1875, with a painted-glass ceiling. It's only open Monday to Friday.", img:'r5-du-pain', rose:4, cap:{t:'Du Pain et des Idées', d:'Another time',
     p:'A bakery since 1875, with a painted-glass ceiling. Order the Pain des Amis.',
     rows:[['Open', 'Mon – Fri, 7 a.m. – 7:30 p.m.']], $:'≈ €15'}},
  canal:     {later:1, say:"Napoleon ordered this canal, and it was paid for with a tax on wine. Amélie skips stones here.", img:'c13-canal', cap:{t:'Canal Saint-Martin', d:'Another time',
     p:"Dug on Napoleon's orders and paid for with a tax on wine. Nine locks and green iron bridges.",
     rows:[['Métro', 'République · Jacques Bonsergent'], ['On film', 'Amélie skips stones here']], $:'Free'}},
  fete:      {say:"It's the 21st of June. Since 1982, on this day, anyone can play music in the street, for free. Today more than 120 countries do it. We just walk and listen.", img:'c12-fete-musique', cap:{t:'Music Day', fr:'Fête de la Musique', d:'Day 4 · 21 June',
     p:'Since 1982, every 21 June, anyone can play music in the street. Today more than 120 countries do it.',
     rows:[['When', 'All day and late into the night'], ['Métro', 'Some lines run all night']], $:'Free'}},
  chartier:  {later:1, say:"Dinner is the cheapest of the trip. Bouillon Chartier opened in 1896: starters from €1, mains from €7, and no bookings. A full meal is under €20.", img:'r12-chartier', rose:11, cap:{t:'Bouillon Chartier', d:'Another time',
     p:'Opened by the Chartier brothers in 1896. Starters from €1, mains from €7, no bookings.',
     rows:[['Open', 'Every day, 11:30 a.m. – midnight']], $:'A full meal under €20'}},

  /* 下次再來：只有點圖釘或玫瑰才進去 */
  giverny:   {say:"Monet's water garden. We ran out of days, so this one waits for her.", later:1, img:'c5-giverny', cap:{t:'Giverny', d:'Another time',
     p:"Monet's water garden, 75 km away. We ran out of days, so this one waits for her.",
     rows:[['Train', 'Saint-Lazare → Vernon-Giverny'], ['Open', 'April – November, 10 a.m. – 6 p.m.']], $:'€13 per person'}},
  market:    {say:"A market with the Eiffel Tower at the end of the street, and Rodin's garden next door.", later:1, img:'c10-market', cap:{t:'Saxe-Breteuil', d:'Another time',
     p:"A market with the Eiffel Tower at the end of the street, and Rodin's garden next door.",
     rows:[['Market', 'Thursday and Saturday mornings'], ['Rodin', 'Closed Mondays']], $:'Rodin €14 per person'}},
  trainbleu: {say:"Le Train Bleu: a gilded dining room above the platforms of Gare de Lyon.", later:1, img:'r7-train-bleu', rose:6, cap:{t:'Le Train Bleu', d:'Another time · Gare de Lyon',
     p:'A gilded dining room above the train platforms, painted from wall to ceiling.',
     rows:[['Open', 'Every day']], $:'Menus €57 · €78 · €120'}},
  laperouse: {say:"Lapérouse has been open since 1766, with tiny private rooms.", later:1, img:'r8-laperouse', rose:7, cap:{t:'Lapérouse', d:'Another time · Left Bank',
     p:'Open since 1766, with tiny private salons once used for secret meetings.',
     rows:[['Open', 'Every day · book ahead']], $:'≈ €135 per person'}},
  baudy:     {say:"Restaurant Baudy: the old inn in Giverny where Impressionist painters met.", later:1, img:'r10-baudy', rose:9, cap:{t:'Restaurant Baudy', d:'Another time · Giverny',
     p:'The old inn where Impressionist painters met. Diners can visit the studio and the rose garden.', $:'From ≈ €38 per person'}},
};

/* ---------- 花束：12 個小驚喜（甜點、拍照點、小禮物）。地圖放景點，花束放點綴 ----------
   營業時間是 2026 年的資料；2027 年 6 月出發前要再確認。圖還沒生好的先借用別張（img） */
const TOUCHES = {
  carette:     {say:"Day 1. Before the sunset, we buy macarons at Carette, a tea room on Trocadéro since 1927, and eat them while we watch the tower.",
    img:'t1-carette', cap:{t:'Carette', d:'Day 1 · something sweet · Trocadéro', p:'A tea room on Place du Trocadéro since 1927. A box of macarons for the sunset.', rows:[['Open', 'Every day, from 7:30 a.m. (2026)']]}},
  birhakeim:   {say:"Five minutes away is Bir-Hakeim Bridge, the bridge from the film Inception, with the tower right behind us.",
    img:'t2-bir-hakeim', cap:{t:'Bir-Hakeim Bridge', fr:'Pont de Bir-Hakeim', d:'Day 1 · a photo · near the tower', p:'A two-level bridge from 1905, with the Métro on top. You may know it from the film Inception.', rows:[['Open', 'Always']], $:'Free'}},
  temple:      {say:"Day 2. In her garden at Versailles, Marie Antoinette had a Temple of Love on a little island, built in 1778. This is our photo of the day.",
    img:'t3-temple-amour', cap:{t:'Temple of Love', fr:"Temple de l'Amour", d:'Day 2 · a photo · Trianon, Versailles', p:"Marie Antoinette's little temple on an island, finished in 1778. Cupid stands in the middle.", rows:[['Open', 'Tue–Sun from noon (2026)']], $:'Trianon €17 · Passport €27'}},
  laduree:     {say:"On the way out of the palace, a Ladurée carriage sells macarons. Ladurée made the cakes for the film Marie Antoinette.",
    img:'t4-laduree', cap:{t:'Ladurée carriage', fr:'Carrosse Ladurée', d:'Day 2 · something sweet · Versailles', p:'Macarons from a carriage at the palace exit. Ladurée has been in Paris since 1862.', rows:[['Open', 'Every day except Monday (2026)']]}},
  mariage:     {say:"Day 3. We move to the Marais, near Mariage Frères, a tea house from 1854. Mariage means wedding in French, so a tin of tea is our first gift.",
    img:'t5-mariage-freres', cap:{t:'Mariage Frères', d:'Day 3 · a little gift · Le Marais', p:'A tea house since 1854, with a small tea museum upstairs. Mariage means “wedding”.', rows:[['Open', 'Every day, 10:30–19:30 (2026)']]}},
  berthillon:  {say:"Berthillon, on the little island of Saint-Louis, has made ice cream since 1954. It closes on Mondays and Tuesdays, so Sunday is our day.",
    img:'t6-berthillon', cap:{t:'Berthillon', d:'Day 3 · something sweet · Île Saint-Louis', p:'Ice cream and sorbet since 1954. One cone each, and a walk along the river.', rows:[['Open', 'Wed–Sun, 10:00–20:00 (2026)']], $:'Half a litre to take away €13'}},
  shakespeare: {say:"Across the river is Shakespeare and Company, the bookshop facing Notre-Dame. No photos inside, so we take ours at the green door.",
    img:'t7-shakespeare', cap:{t:'Shakespeare and Company', d:'Day 3 · a photo · Left Bank', p:'The English bookshop facing Notre-Dame, open since 1951. Photos at the door only.', rows:[['Open', 'Sunday 12:00–19:00 (2026)']], $:'Free'}},
  bouquinistes:{say:"Along the river are the green boxes of the booksellers, more than two hundred of them. We buy one old print of Paris.",
    img:'t8-bouquinistes', cap:{t:'The Seine booksellers', fr:'Les Bouquinistes', d:'Day 3 · a little gift · on the quays', p:'More than 200 booksellers in green boxes on the river walls. We take home an old print of Paris.', rows:[['Open', 'Most days, sunrise to sunset']]}},
  angelina:    {say:"Day 4. After the Louvre we cross the street to Angelina, open since 1903. The hot chocolate is thick enough to eat with a spoon.",
    img:'r2-angelina', cap:{t:'Angelina', d:'Day 4 · something sweet · Rue de Rivoli', p:'A tea room since 1903. Very thick hot chocolate and the chestnut Mont-Blanc.', rows:[['Open', 'Monday 8:00–19:00 (2026)']], $:'Mont-Blanc ≈ €8'}},
  pontdesarts: {say:"Pont des Arts was the love-lock bridge. The locks were taken off in 2015, so we leave no lock. We just take a photo.",
    img:'t9-pont-des-arts', cap:{t:'Pont des Arts', d:'Day 4 · a photo · in front of the Louvre', p:'The old love-lock bridge. The locks were removed in 2015; the view of the island is still the best.', rows:[['Open', 'Always']], $:'Free'}},
  buly:        {say:"On Rue Bonaparte, Buly looks like a 19th-century pharmacy. We buy a soap or a perfume there.",
    img:'t10-buly', cap:{t:'Buly', fr:'Officine Universelle Buly', d:'Day 4 · a little gift · Saint-Germain', p:'A perfume shop that looks like an old pharmacy. Call before going: the hours change.', rows:[['Open', 'Mon–Sat (2026, not official)']]}},
  diptyque:    {say:"And Diptyque opened its first shop on Boulevard Saint-Germain in 1961. We take home a candle that smells like Paris.",
    img:'t11-diptyque', cap:{t:'Diptyque', d:'Day 4 · a little gift · Saint-Germain', p:'The first Diptyque shop, opened in 1961. A candle that smells like Paris.', rows:[['Open', 'Mon–Sat, 10:00–19:00 (2026)']]}},
};
Object.assign(PAGES, TOUCHES);

/* ---------- 5 天 ----------
   顏色取自筆記本的頁籤。stops：照順序走的站和時間；legs：站與站之間怎麼移動（比 stops 少一個）
   plan：寫在筆記本上的行程。交通時間依地址距離和地鐵站數估算，2026 年票價
   營業日：爵士週一到週六、羅浮宮週二休館、凡爾賽夜間噴泉只有週六 */
const DAYS = [
  {n:1, say:"Day 1: we land at 8, and a driver takes us to the Shangri-La. We rest, walk to Trocadéro for sunset, and cross the river to dinner.", date:'Friday 18 June', title:'Hello, Paris', c:'#b0444a',
   stops:[['cdg','8:00'], ['shangri','check in'], ['trocadero','sunset'], ['julesverne','dinner']],
   legs:[['T02-sedan','Driver · 45–60 min'], ['','Walk · 5 min'], ['','Walk over the river · 12 min']],
   plan:['8:00 Land, driver to hotel', 'Rest, the tower outside', 'Sunset at Trocadéro', 'Dinner, Le Jules Verne']},
  {n:2, say:"Day 2 starts with the window you saw at the beginning. Then we take the RER C to Versailles, about one hour. The show ends after 11, so we book a car home.", date:'Saturday 19 June', title:'A day at the palace', c:'#c9837a',
   stops:[['shangri','8:00'], ['versailles','day'], ['ore','lunch'], ['shangri','midnight']],
   legs:[['T04-rer','RER C · 1 hour'], ['','Walk'], ['T02-sedan','Car home · 35 min']],
   plan:['RER C to Versailles', '12:00 Lunch at Ore', 'The palace and gardens', '20:30 Night Fountains', 'Car back to the hotel']},
  {n:3, say:"Day 3: we move to our second hotel, in the Marais. Then stained glass, Notre-Dame, lunch on the Left Bank, and dinner on the river.", date:'Sunday 20 June', title:'Glass and the river', c:'#8f9a5c',
   stops:[['shangri','10:00'], ['pavillon','luggage'], ['chapelle','11:00'], ['notredame','12:00'], ['flore','lunch'], ['cruise','19:00']],
   legs:[['T08-taxi','Taxi · 30 min'], ['T03-metro','Métro 1 + 4 · 20 min'], ['','Walk · 5 min'], ['','Walk over the river · 20 min'], ['T08-taxi','Taxi · 20 min']],
   plan:['Taxi to Pavillon de la Reine', '11:00 Sainte-Chapelle', '12:00 Notre-Dame', '13:30 Lunch, Café de Flore', '19:00 Dinner on the Seine']},
  {n:4, say:"Day 4 is the 21st of June, the longest day of the year: a museum in the morning, music all afternoon, and jazz at night.", date:'Monday 21 June', title:'The longest day', c:'#5d8496',
   stops:[['pavillon',''], ['louvre','9:00'], ['fete','afternoon'], ['jazz','22:00']],
   legs:[['T03-metro','Métro 1 · 20 min'], ['','Walk'], ['','Follow the music']],
   plan:['9:00 The Louvre (Métro 1)', 'Afternoon: walk and listen', 'Fête de la Musique', '22:00 Jazz, Duc des Lombards']},
  {n:5, say:"Day 5: the driver picks us up at 8, and EVA Air BR88 leaves at 11:20. But before we go home, one more thing.", date:'Tuesday 22 June', title:'Au revoir', c:'#9a7558',
   stops:[['pavillon','8:00'], ['cdg','11:20']],
   legs:[['T02-sedan','Driver · 45–60 min']],
   plan:['8:00 Driver to the airport', '11:20 EVA Air BR88 home']},
];
/* 哪幾天是第幾個 part */
const SPEAKER = {intro:1, days:{1:2, 2:2, 3:3, 4:3, 5:4}, outro:4};
/* 封面上的名字 */
const NAMES = ['梁敬翰', '陳威廷', '劉竑毅', '許良宏'];
/* 4 個 part：誰認領了就把名字填進 who，分工頁和講稿模式會自動顯示 */
const PARTS = {
  1: {who:'梁敬翰', what:'The idea and the opening: the morning in Paris, the map, getting around, the notebook'},
  2: {who:'', what:'Days 1–2: the Shangri-La, the Eiffel Tower, Versailles'},
  3: {who:'', what:'Days 3–4: Pavillon de la Reine, Sainte-Chapelle, Notre-Dame, the Seine, the Louvre, the music festival, jazz'},
  4: {who:'', what:'Day 5 and the ending: the twelve small surprises, the budget, the last page'},
};
const partName = n => 'Part ' + n + (PARTS[n].who ? ' · ' + PARTS[n].who : '');
/* 筆記本 4 頁：每頁放哪幾天；'later' = 下次再來，'art' = 貼上的拍立得 */
const NOTE_PAGES = [[1, 2], [3], [4, 5], ['later', 'art']];
const LATER_PLAN = ["Orsay · Montmartre · the canal", 'Giverny & Restaurant Baudy', 'Plénitude · Le Train Bleu', 'Saxe-Breteuil market, Rodin'];

/* 花束：11 朵玫瑰（x, y）＋名牌位置（lx, ly；r = 名牌在左邊、靠右對齊）。最後一個沒有玫瑰，只有名牌。
   key：對應 PAGES 的哪一頁；type：sweet 甜點、photo 拍照、gift 小禮物；main：方向鍵會播到（每天一個），其他點了才進去 */
const ROSES = [
  {key:'carette',      x:945,  y:130, lx:1222, ly:70,  day:1, type:'sweet', main:1},
  {key:'birhakeim',    x:785,  y:150, lx:615,  ly:110, r:1, day:1, type:'photo'},
  {key:'temple',       x:1105, y:155, lx:1222, ly:160, day:2, type:'photo', main:1},
  {key:'laduree',      x:695,  y:270, lx:615,  ly:220, r:1, day:2, type:'sweet'},
  {key:'mariage',      x:860,  y:275, lx:615,  ly:300, r:1, day:3, type:'gift', main:1},
  {key:'berthillon',   x:1035, y:280, lx:1222, ly:250, day:3, type:'sweet'},
  {key:'shakespeare',  x:695,  y:400, lx:615,  ly:400, r:1, day:3, type:'photo'},
  {key:'bouquinistes', x:1200, y:290, lx:1222, ly:330, day:3, type:'gift', name:'Booksellers'},
  {key:'angelina',     x:810,  y:425, lx:615,  ly:490, r:1, day:4, type:'sweet', main:1},
  {key:'pontdesarts',  x:1115, y:420, lx:1222, ly:420, day:4, type:'photo'},
  {key:'buly',         x:965,  y:430, lx:1222, ly:510, day:4, type:'gift'},
  {key:'diptyque', bud:1,             lx:1222, ly:600, day:4, type:'gift'},
];

/* ---------- 開場和收尾的頁（每天的頁由 DAYS 自動產生）。nav：底部導覽列的名字；plain：不畫路線 ---------- */
const INTRO = [
  {k:'slide', id:'cover', nav:'Start', say:"Good morning. We are Group 9, and this is “Paris, for Two”: a luxury trip for two. Well, the second person is still loading."},
  {k:'bed0', say:"It's 8 a.m. on our second day in Paris. We arrived yesterday, and this is the view we wake up to.", sub:'8 a.m. Our second morning in Paris.'},
  {k:'bed1', say:"If you go to Paris, this should be your first morning view.", sub:'The first view of Paris should be this one.'},
  {k:'phone', say:"Everything we planned is in one map. Let us show you.", sub:'Everything we planned is saved in one map.'},
  {k:'map', plain:1, nav:'Map', say:"Five days, four nights, from the 18th to the 22nd of June, 2027. The pale places are for next time.", card:`<h2>Our Paris</h2><p>5 days, 4 nights<br>18–22 June 2027</p>`, mini:1},
  {k:'map', plain:1, nav:'Plan', say:"Our style is luxury, but slow. Only two or three things a day, and a date every evening: a sunset, a palace, the river at night.", card:`<h2>Luxury,<br>but slow</h2>
     <p>Only two or three things a day, and a date every evening.</p>
     <figure class="pic"><img src="assets/web/plan-date.webp" alt=""><figcaption>Every evening is a date.</figcaption></figure>`},
  {k:'map', plain:1, say:"Why June? Three reasons. The sun sets at about 10 p.m., so the evenings are very long. The roses are in bloom. And on the 21st, the whole city plays music for free.", card:`<h2>Why June?</h2>
     <div class="why"><img src="assets/web/her-sunset-eiffel.webp" alt=""><div><b>Sunset ≈ 10 p.m.</b>The longest evenings of the year</div></div>
     <div class="why"><img src="assets/web/plan-roses.webp" alt=""><div><b>Roses in bloom</b>Parks and gardens at their best</div></div>
     <div class="why"><img src="assets/web/plan-fete.webp" alt=""><div><b>21 June: Music Day</b><i>Fête de la Musique</i>, free music everywhere</div></div>`},
  {k:'map', plain:1, wide:1, say:"We fly EVA Air business class, direct, overnight. A driver meets us at the airport. In the city we take the Métro, only €2.55 a ride, and a taxi late at night.", card:`<h2>Getting around</h2>
     <div class="pass">
       <div class="pass-top"><b>EVA AIR</b><span>BOARDING PASS · ROUND TRIP · 2 PASSENGERS · BUSINESS</span></div>
       <div class="pass-main">
         <div class="pass-leg"><em>OUTBOUND</em><div class="pass-route"><div><big>TPE</big>Taipei</div><img src="assets/web/icons/T01-plane.webp" alt=""><div><big>CDG</big>Paris</div></div>
           <div class="pass-info"><div><small>Flight</small>BR 87</div><div><small>Date</small>17 JUN 2027</div><div><small>Arrive</small>18 JUN · 08:00</div></div></div>
         <div class="pass-leg"><em>RETURN</em><div class="pass-route"><div><big>CDG</big>Paris</div><img class="back" src="assets/web/icons/T01-plane.webp" alt=""><div><big>TPE</big>Taipei</div></div>
           <div class="pass-info"><div><small>Flight</small>BR 88</div><div><small>Date</small>22 JUN 2027</div><div><small>Depart</small>11:20</div></div></div>
       </div>
     </div>
     <div class="grid">
       <div class="row"><img src="assets/web/icons/T02-sedan.webp" alt=""><div><b>Private driver</b>Airport ↔ hotel, €127</div></div>
       <div class="row"><img src="assets/web/icons/T03-metro.webp" alt=""><div><b>Métro &amp; RER</b>€2.55 a ride, even to Versailles</div></div>
       <div class="row"><img src="assets/web/icons/T08-taxi.webp" alt=""><div><b>Taxi or car</b>For late nights</div></div>
       <div class="row"><img src="assets/web/icons/T06-boat.webp" alt=""><div><b>On the Seine</b>Dinner cruise, Day 3</div></div>
     </div>`},
  {k:'map', overview:1, say:"Each color is one day. Day 1 is the Eiffel Tower, Day 2 is Versailles, Day 3 is old Paris and the Seine, Day 4 is the Louvre and the music festival, and on Day 5 we fly home.", card:`<h2>Five days</h2><p>One color for each day.</p>`, mini:1},
  {k:'note', spread:1, nav:'Notebook', say:"And here is the same plan on paper. Day 1: we land at 8, rest at the Shangri-La, watch the sunset at Trocadéro, and have dinner at Le Jules Verne. Day 2: Versailles, lunch at Ore, and the night fountains. Day 3: we move to Pavillon de la Reine, see Sainte-Chapelle and Notre-Dame, have lunch at Café de Flore, and dinner on the Seine."},
  {k:'note', spread:2, say:"Day 4: the Louvre in the morning, the Fête de la Musique in the afternoon, and jazz at Duc des Lombards at night. Day 5: a driver takes us to the airport. The last page is for next time. Let's start with Day 1."},
];
const OUTRO = [
  {k:'bouquet', nav:'Roses', say:"The map shows the big sights. The bouquet is for the small surprises: four sweets, four photo spots and four little gifts, at least one every day. We will show you one from each day. The other eight are on the bouquet if you want to ask.", card:`<h2>Twelve roses</h2><p>The small surprises: 4 sweets, 4 photos, 4 little gifts. At least one every day.</p>`, mini:1, cardStyle:'top:auto;bottom:40px'},
  {k:'slide', id:'budget', nav:'Budget', say:"For two people, five days: about €24,000, or 870,000 Taiwan dollars. Flights and hotels are most of it."},
  {k:'slide', id:'team', nav:'Team', say:"This is how we shared the work."},
  {k:'slide', id:'end', nav:'End', say:"Everything is booked. The flights, the hotels, the restaurants. Everything except her. Thank you."},
  {k:'slide', id:'sources', nav:'Sources', say:"(No need to speak. Stay on the last page for questions.)"},
];

/* 預算（歐元，兩人，5 天）。依 2026 年價格；機票沿用 2026 年同航線票價，餐飲、交通、旅拍為估算
   餐飲：Jules Verne 690＋Ore 200＋遊船 350＋Flore 40＋Angelina 等甜點 80＋其他餐約 400
   交通：機場接送 2 × €127＋地鐵、計程車、凡爾賽叫車　門票：羅浮宮、聖禮拜堂、夜間噴泉、爵士 */
const BUDGET = [['Flights', 9156], ['Hotels', 9688], ['Food', 1800], ['Transport', 500], ['Tickets & jazz', 250], ['Photographer', 450], ['10% reserve', 2184]];
const BUDGET_NOTE = '€1 ≈ NT$36.0 (Bank of Taiwan, 5 Dec 2026). Hotels: Shangri-La Terrace Eiffel View 2 nights × €4,000 + Pavillon de la Reine Deluxe 2 nights × €844 (Booking.com rates for April 2027; June is not open yet). Other prices are 2026; food, transport and the photographer are estimates.';

/* 來源頁 */
const SOURCES = [
  'Prices and hours: official sites of each venue, 2026 (louvre.fr, musee-orsay.fr, monuments-nationaux.fr, chateauversailles.fr, toureiffel.paris, sacre-coeur-montmartre.com, claudemonetgiverny.fr, guide.michelin.com, ducasse-seine.com, bouillon-chartier.com, dupainetdesidees.com)',
  'Hotel rates: booking.com/hotel/fr/shangri-la-paris.html and booking.com/hotel/fr/le-pavillon-de-la-reine.html, checked Dec 2026 for April 2027 (June 2027 not open yet).',
  'Métro and RER fares: ratp.fr, iledefrance-mobilites.fr, 2026. Travel times between stops are estimated from distance and number of stations.',
  'Night Fountains: chateauversailles-spectacles.fr (2026 season). Fête de la Musique: culture.gouv.fr. Exchange rate: Bank of Taiwan, 5 Dec 2026.',
  'Illustrations are AI-generated in our own style. Snapshot photos are AI redraws of these Wikimedia Commons photos:',
  'Photo pavillon-1: Miguel Hermoso Cuesta, CC BY-SA 3.0, Wikimedia Commons',
  'Photo pavillon-2: GFreihalter, CC BY-SA 3.0, Wikimedia Commons',
  'Photo pavillon-3: Zairon, CC BY-SA 4.0, Wikimedia Commons',
  'Photo shangri-1: FLLL, CC BY-SA 4.0, Wikimedia Commons',
  'Photo shangri-2: GFreihalter, CC BY-SA 4.0, Wikimedia Commons',
  'Photo shangri-3: FLLL, CC BY-SA 4.0, Wikimedia Commons',
  'Photo marais-1: ayustety, CC BY-SA 2.0, Wikimedia Commons',
  'Photo marais-2: Guilhem Vellut, CC BY 2.0, Wikimedia Commons',
  'Photo marais-3: Guilhem Vellut, CC BY 2.0, Wikimedia Commons',
  'Photo louvre-1: Benh LIEU SONG, CC BY-SA 3.0, Wikimedia Commons',
  'Photo louvre-2: Cheng-en Cheng, CC BY-SA 2.0, Wikimedia Commons',
  'Photo louvre-3: Moonik, CC BY-SA 3.0, Wikimedia Commons',
  'Photo chapelle-1: Guilhem Vellut, CC BY 2.0, Wikimedia Commons',
  'Photo chapelle-2: Phyrexian, CC BY-SA 4.0, Wikimedia Commons',
  'Photo chapelle-3: Alexander Baranov, CC BY 2.0, Wikimedia Commons',
  'Photo bouquinistes-1: Benh LIEU SONG, CC BY-SA 3.0, Wikimedia Commons',
  'Photo shakespeare-1: Shadowgate, CC BY 2.0, Wikimedia Commons',
  'Photo cruise-1: Nicolas Le Calife, CC BY 4.0, Wikimedia Commons',
  'Photo cruise-2: Chabe01, CC BY-SA 4.0, Wikimedia Commons',
  'Photo cruise-3: corinne potet, CC BY 3.0, Wikimedia Commons',
  'Photo giverny-1: Chris Light, CC BY-SA 4.0, Wikimedia Commons',
  'Photo giverny-2: Avi1111 dr. avishai teicher, CC BY-SA 4.0, Wikimedia Commons',
  'Photo giverny-3: Jean-Pierre Dalbéra, CC BY 2.0, Wikimedia Commons',
  'Photo market-1: Robert Dimov, CC BY-SA 3.0, Wikimedia Commons',
  'Photo market-2: Shadowgate, CC BY 2.0, Wikimedia Commons',
  'Photo market-3: Jean-Pierre Dalbéra, CC BY 2.0, Wikimedia Commons',
  'Photo orsay-1: Yann Caradec, CC BY-SA 2.0, Wikimedia Commons',
  'Photo orsay-2: xiquinhosilva, CC BY 2.0, Wikimedia Commons',
  'Photo orsay-3: Guilhem Vellut, CC BY 2.0, Wikimedia Commons',
  'Photo montmartre-1: Bobo Boom, CC BY 2.0, Wikimedia Commons',
  'Photo montmartre-2: palm z, CC BY 2.0, Wikimedia Commons',
  'Photo montmartre-3: Chris Waits, CC BY 2.0, Wikimedia Commons',
  'Photo canal-1: Steve from Austin, CC BY-SA 2.0, Wikimedia Commons',
  'Photo canal-2: Francisco Anzola, CC BY 2.0, Wikimedia Commons',
  'Photo canal-3: André Alliot, CC0, Wikimedia Commons',
  'Photo jazz-1: Peter Potrowl, CC BY 3.0, Wikimedia Commons',
  'Photo jazz-2: GodefroyParis, CC BY-SA 4.0, Wikimedia Commons',
  'Photo jazz-3: Chabe01, CC BY-SA 4.0, Wikimedia Commons',
  'Photo versailles-1: Myrabella, CC BY-SA 3.0, Wikimedia Commons',
  'Photo versailles-2: Basile Morin, CC BY-SA 4.0, Wikimedia Commons',
  'Photo versailles-3: Crochet.david, CC BY-SA 3.0, Wikimedia Commons',
  'Photo eiffel-1: NonOmnisMoriar, CC BY-SA 3.0, Wikimedia Commons',
  'Photo eiffel-2: Erik Drost, CC BY 2.0, Wikimedia Commons',
  'Photo eiffel-3: Getfunky Paris, CC BY 2.0, Wikimedia Commons',
  'Photo fete-1: Dennis G. Jarvis, CC BY-SA 2.0, Wikimedia Commons',
  'Photo fete-2: Syced, CC0, Wikimedia Commons',
  'Photo fete-3: Jean-Pierre Dalbéra, CC BY 2.0, Wikimedia Commons',
];
