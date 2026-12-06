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
  marais:    {x:1650, y:520, icon:'L18-cafe',            cat:'market',  name:'Le Marais'},
  louvre:    {x:1270, y:530, icon:'L02-louvre',          cat:'museum',  name:'The Louvre'},
  chapelle:  {x:1455, y:690, icon:'L04-sainte-chapelle', cat:'sight',   name:'Sainte-Chapelle'},
  leftbank:  {x:1560, y:800, icon:'L03-notre-dame',      cat:'sight',   name:'The Left Bank'},
  cruise:    {x:990,  y:575, icon:'T06-boat',            cat:'cruise',  name:'Dinner cruise'},
  giverny:   {x:130,  y:760, icon:'L16-giverny',         cat:'daytrip', name:'Giverny', later:1},
  market:    {x:840,  y:900, icon:'L13-market',          cat:'market',  name:'Saxe-Breteuil & Rodin', later:1},
  orsay:     {x:1140, y:680, icon:'L06-orsay',           cat:'museum',  name:"Musée d'Orsay"},
  montmartre:{x:1250, y:200, icon:'L05-sacre-coeur',     cat:'sight',   name:'Montmartre'},
  canal:     {x:1780, y:330, icon:'L17-canal',           cat:'sight',   name:'Canal Saint-Martin'},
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
  angelina:  {x:1180, y:470, name:'Angelina'},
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
   skip：方向鍵跳過這一頁（只有點了才進去），想縮短報告時間就加上 skip:1 */
const PAGES = {
  pavillon:  {img:'h1-pavillon', cap:{t:'Pavillon de la Reine', d:'Nights 1–3 · Place des Vosges',
     p:'Named after Queen Anne of Austria. A 17th-century house on Place des Vosges, hidden behind stone arcades.',
     rows:[['Métro', 'Saint-Paul · Chemin Vert'], ['Rooms', '56, every one different']], $:'Deluxe room from €600 a night'}},
  breizh:    {img:'r6-breizh-cafe', rose:5, cap:{t:'Breizh Café', d:'Day 1 · lunch · Le Marais',
     p:'Buckwheat galettes with ham, cheese and egg, and Breton cider. Their first Paris café, opened in 2006.', $:'Mains €7–15'}},
  marais:    {img:'c9-marais-cafe', cap:{t:'Le Marais', d:'Day 1 · afternoon',
     p:'A slow walk under the arcades and through the old streets, then a nap before the music.',
     rows:[['Métro', 'Saint-Paul'], ['Walk', 'Rue des Rosiers · Place des Vosges']], $:'Free to wander'}},
  jazz:      {img:'c11-jazz', cap:{t:'Duc des Lombards', d:'Day 1 · 10 p.m.',
     p:'Open since 1984, with more than 300 concerts a year. Our first night of real Paris jazz.',
     rows:[['Sets', '7:30 and 10 p.m., Mon – Sat'], ['Late', 'Free jam after midnight, Fri & Sat']], $:'€29–41 per person'}},

  louvre:    {img:'c2-louvre', zoom:1.07, cap:{t:'The Louvre', d:'Day 2 · 9 a.m.',
     p:'A royal palace until 1682, a museum since 1793. We go in at 9, before the crowds arrive around 11.',
     rows:[['Open', '9 a.m. – 6 p.m. · closed Tuesdays'], ['Quiet', 'The Sully and Richelieu wings']], $:'€32 per person'}},
  angelina:  {img:'r2-angelina', rose:1, cap:{t:'Angelina', d:'Day 2 · lunch · Rue de Rivoli',
     p:'Since 1903. The hot chocolate is thick enough to eat with a spoon, and the Mont-Blanc is all chestnut.', $:'≈ €80 for two'}},
  orsay:     {img:'c6-orsay', cap:{t:"Musée d'Orsay", d:'Day 2 · afternoon',
     p:'A railway station built for the 1900 World Fair, a museum since 1986. Look out through the giant clock.',
     rows:[['Open', 'Until 9:45 p.m. on Thursdays'], ['Métro', 'Solférino · RER C']], $:'€16 per person online'}},
  plenitude: {img:'r9-plenitude', rose:8, cap:{t:'Plénitude', d:'Day 2 · dinner · Cheval Blanc',
     p:'Three Michelin stars, facing the Seine and the Pont Neuf. Chef Arnaud Donckele is famous for his sauces.',
     rows:[['Open', 'Tue – Sat, from 7:30 p.m.']], $:'Tasting menus €475–495 per person'}},

  chapelle:  {img:'c3-sainte-chapelle', zoom:1.09, cap:{t:'Sainte-Chapelle', d:'Day 3 · 9 a.m.',
     p:'Built by Louis IX for the Crown of Thorns and finished in 1248. More than 1,100 scenes in glass.',
     rows:[['Open', '9 a.m. – 7 p.m. in summer'], ['Next door', 'The flower market, since 1808']], $:'€22 per person'}},
  leftbank:  {img:'c8-seine', cap:{t:'The Left Bank', d:'Day 3 · late morning',
     p:'The green book boxes along the river, and Shakespeare and Company, open since 1951.',
     rows:[['Bookshop', '10 a.m. – 8 p.m.'], ['Heritage', 'The book boxes, since 2019']], $:'Free'}},
  flore:     {img:'r3-cafe-de-flore', rose:2, cap:{t:'Café de Flore', d:'Day 3 · lunch · Saint-Germain',
     p:'Sartre and de Beauvoir used the first floor as their office. Order a coffee and watch Paris walk by.', $:'≈ €40 for two'}},
  herme:     {img:'r4-pierre-herme', rose:3, cap:{t:'Pierre Hermé', d:'Day 3 · Rue Bonaparte',
     p:'"The Picasso of pastry." His first Paris shop, opened in 2001. Try the Ispahan: rose, lychee, raspberry.', $:'≈ €40 a box'}},
  cruise:    {img:'c14-seine-night', cap:{t:'Dinner on the Seine', d:'Day 3 · 7 p.m.',
     p:'Alain Ducasse on a silent electric boat. Two hours on the river, past the tower while it sparkles.',
     rows:[['Boarding', 'Port Debilly, by the tower'], ['Getting there', 'Taxi, about 20 min']], $:'4 courses €175 per person'}},

  shangri:   {img:'h2-shangri-la', cap:{t:'Shangri-La', d:'Nights 4–6 · facing the tower',
     p:"Built for Prince Roland Bonaparte, Napoleon's grand-nephew. Our balcony looks straight at the Eiffel Tower.",
     rows:[['Métro', 'Iéna, line 9'], ['At night', 'The tower sparkles every hour']], $:'Eiffel View Room ≈ €3,430 a night'}},
  versailles:{img:'c4-versailles', cap:{t:'Versailles', d:'Day 4 · Saturday',
     p:'Louis XIV moved here in 1682. The palace by day, and fountains and fireworks after dark.',
     rows:[['Getting there', 'RER C, about 1 hour'], ['Night', 'Fountains 8:30 – 11:05 p.m.'], ['Home', 'A car, not the last train']], $:'Passport €37 · fountains ≈ €35'}},
  ore:       {img:'r11-ore', rose:10, cap:{t:'Ore', d:'Day 4 · lunch · inside Versailles',
     p:'Ducasse inside the palace, looking onto the Royal Courtyard. The lunch ticket includes entry to the château.',
     rows:[['Open', 'Tue – Sun, lunch 12 – 2:45']], $:'Lunch + palace €100 per person'}},

  montmartre:{img:'c7-montmartre', cap:{t:'Montmartre', d:'Day 5 · before 10:30',
     p:'Sacré-Cœur took 44 years to build, from 1875 to 1919. Its white stone gets whiter in the rain.',
     rows:[['Basilica', 'Free · 6:30 a.m. – 10:30 p.m.'], ['Dome', '€8 · about 300 steps, no lift']], $:'Free'}},
  eiffel:    {img:'c1-eiffel', cap:{t:'Eiffel Tower', d:'Day 5 · sunset at Trocadéro',
     p:'Trocadéro was built with a gap in the middle, just for this view of the tower.',
     rows:[['Sparkle', '5 minutes every hour after dark'], ['Summit', '€36.70 by lift']], $:'The view is free'}},
  julesverne:{img:'r1-jules-verne', rose:0, cap:{t:'Le Jules Verne', d:'Day 5 · dinner · Eiffel Tower',
     p:'On the second floor of the tower, 125 m up, with a private lift in the south pillar.',
     rows:[['Stars', 'Two Michelin stars'], ['Chef', 'Frédéric Anton']], $:'5 courses €305 · 7 courses €345'}},

  dupain:    {img:'r5-du-pain', rose:4, cap:{t:'Du Pain et des Idées', d:'Day 6 · breakfast',
     p:'A bakery since 1875, with a painted-glass ceiling. Order the Pain des Amis.',
     rows:[['Open', 'Mon – Fri, 7 a.m. – 7:30 p.m.']], $:'≈ €15'}},
  canal:     {img:'c13-canal', cap:{t:'Canal Saint-Martin', d:'Day 6 · morning',
     p:"Dug on Napoleon's orders and paid for with a tax on wine. Nine locks and green iron bridges.",
     rows:[['Métro', 'République · Jacques Bonsergent'], ['On film', 'Amélie skips stones here']], $:'Free'}},
  fete:      {img:'c12-fete-musique', cap:{t:'Fête de la Musique', d:'Day 6 · 21 June',
     p:'Since 1982, every 21 June, anyone can play music in the street. Today more than 120 countries do it.',
     rows:[['When', 'All day and late into the night'], ['Métro', 'Some lines run all night']], $:'Free'}},
  chartier:  {img:'r12-chartier', rose:11, cap:{t:'Bouillon Chartier', d:'Day 6 · dinner',
     p:'Opened by the Chartier brothers in 1896. Starters from €1, mains from €7, no bookings.',
     rows:[['Open', 'Every day, 11:30 a.m. – midnight']], $:'A full meal under €20'}},

  /* 下次再來：只有點圖釘或玫瑰才進去 */
  giverny:   {later:1, img:'c5-giverny', cap:{t:'Giverny', d:'Another time',
     p:"Monet's water garden, 75 km away. We ran out of days, so this one waits for her.",
     rows:[['Train', 'Saint-Lazare → Vernon-Giverny'], ['Open', 'April – November, 10 a.m. – 6 p.m.']], $:'€13 per person'}},
  market:    {later:1, img:'c10-market', cap:{t:'Saxe-Breteuil', d:'Another time',
     p:"A market with the Eiffel Tower at the end of the street, and Rodin's garden next door.",
     rows:[['Market', 'Thursday and Saturday mornings'], ['Rodin', 'Closed Mondays']], $:'Rodin €14 per person'}},
  trainbleu: {later:1, img:'r7-train-bleu', rose:6, cap:{t:'Le Train Bleu', d:'Another time · Gare de Lyon',
     p:'A gilded dining room above the train platforms, painted from wall to ceiling.',
     rows:[['Open', 'Every day']], $:'Menus €57 · €78 · €120'}},
  laperouse: {later:1, img:'r8-laperouse', rose:7, cap:{t:'Lapérouse', d:'Another time · Left Bank',
     p:'Open since 1766, with tiny private salons once used for secret meetings.',
     rows:[['Open', 'Every day · book ahead']], $:'≈ €135 per person'}},
  baudy:     {later:1, img:'r10-baudy', rose:9, cap:{t:'Restaurant Baudy', d:'Another time · Giverny',
     p:'The old inn where Impressionist painters met. Diners can visit the studio and the rose garden.', $:'From ≈ €38 per person'}},
};

/* ---------- 7 天 ----------
   顏色取自筆記本的 7 個頁籤。stops：照順序走的站和時間；legs：站與站之間怎麼移動（比 stops 少一個）
   plan：寫在筆記本上的行程。交通時間依地址距離和地鐵站數估算，2026 年票價 */
const DAYS = [
  {n:1, date:'Wednesday 16 June', title:'Hello, Paris', c:'#b0444a',
   stops:[['cdg','8:00'], ['pavillon',''], ['breizh','lunch'], ['marais',''], ['jazz','22:00']],
   legs:[['T02-sedan','Driver · 45–60 min'], ['','Walk · 10 min'], ['','Walk'], ['','Walk · 15 min']],
   plan:['8:00 Land, driver to the hotel', 'Check in: Pavillon de la Reine', '13:00 Crêpes at Breizh Café', 'A slow walk in Le Marais', '22:00 Jazz, Duc des Lombards']},
  {n:2, date:'Thursday 17 June', title:'Two museums', c:'#c9837a',
   stops:[['pavillon',''], ['louvre','9:00'], ['angelina','lunch'], ['orsay','afternoon'], ['plenitude','19:30']],
   legs:[['T03-metro','Métro 1 · 20 min'], ['','Walk · 10 min'], ['','Walk over the river · 15 min'], ['','Walk · 20 min']],
   plan:['9:00 The Louvre (Métro 1)', '13:00 Hot chocolate, Angelina', "15:00 Musée d'Orsay", '19:30 Dinner at Plénitude']},
  {n:3, date:'Friday 18 June', title:'Glass, books and the river', c:'#8f9a5c',
   stops:[['pavillon',''], ['chapelle','9:00'], ['leftbank',''], ['flore','lunch'], ['herme',''], ['cruise','19:00']],
   legs:[['T03-metro','Métro 1 + 4 · 20 min'], ['','Walk · 8 min'], ['T03-metro','Métro 4 · 10 min'], ['','Walk · 5 min'], ['T08-taxi','Taxi · 20 min']],
   plan:['9:00 Sainte-Chapelle, flowers', '11:00 Books on the Left Bank', '13:00 Lunch, Café de Flore', 'Macarons, Pierre Hermé', '19:00 Dinner cruise on the Seine']},
  {n:4, date:'Saturday 19 June', title:'A day at the palace', c:'#5d8496',
   stops:[['pavillon',''], ['shangri','luggage'], ['versailles','day'], ['ore','lunch'], ['shangri','midnight']],
   legs:[['T08-taxi','Taxi · 30 min'], ['T04-rer','RER C · 1 hour'], ['','Walk'], ['T02-sedan','Car home · 35 min']],
   plan:['Taxi to the Shangri-La', 'RER C to Versailles', '12:00 Lunch at Ore', 'The palace and gardens', '20:30 Night Fountains', 'Car back to the hotel']},
  {n:5, date:'Sunday 20 June', title:'Up the hill, up the tower', c:'#9a7558',
   stops:[['shangri',''], ['montmartre','before 10:30'], ['trocadero','sunset'], ['julesverne','dinner']],
   legs:[['T03-metro','Métro 6 + 2 · 45 min'], ['T03-metro','Métro 2 + 6 · 40 min'], ['','Walk over the river · 12 min']],
   plan:['Montmartre before 10:30', 'A slow afternoon', 'Sunset at Trocadéro', 'Dinner at Le Jules Verne']},
  {n:6, date:'Monday 21 June', title:'The longest day', c:'#7f7a8e',
   stops:[['shangri',''], ['dupain','breakfast'], ['canal',''], ['fete','all day'], ['chartier','dinner']],
   legs:[['T03-metro','Métro 9 · 35 min'], ['','Walk · 2 min'], ['','Walk · 8 min'], ['T03-metro','Métro 8 · 20 min']],
   plan:['Breakfast, Du Pain et des Idées', 'Canal Saint-Martin', 'Fête de la Musique all day', 'Dinner at Bouillon Chartier']},
  {n:7, date:'Tuesday 22 June', title:'Au revoir', c:'#cdb38f',
   stops:[['shangri','8:00'], ['cdg','11:20']],
   legs:[['T02-sedan','Driver · 45–60 min']],
   plan:['8:00 Driver to the airport', '11:20 EVA Air BR88 home']},
];
const LATER_PLAN = ['Giverny & Restaurant Baudy', 'Saxe-Breteuil market, Rodin', 'Le Train Bleu · Lapérouse', 'The Opéra · the Arc'];

/* 花束：11 朵玫瑰（x, y）＋名牌位置（lx, ly；r = 名牌在左邊、靠右對齊）。Baudy 沒有玫瑰，只有名牌。
   key：對應 PAGES 的哪一頁 */
const ROSES = [
  {key:'julesverne', x:945,  y:130, lx:1250, ly:70,  day:5},
  {key:'angelina',   x:785,  y:150, lx:615,  ly:110, r:1, day:2},
  {key:'flore',      x:1105, y:155, lx:1250, ly:160, day:3},
  {key:'herme',      x:695,  y:270, lx:615,  ly:220, r:1, day:3},
  {key:'dupain',     x:860,  y:275, lx:615,  ly:300, r:1, day:6},
  {key:'breizh',     x:695,  y:400, lx:615,  ly:400, r:1, day:1},
  {key:'trainbleu',  x:1035, y:280, lx:1250, ly:250},
  {key:'laperouse',  x:1200, y:290, lx:1250, ly:330},
  {key:'plenitude',  x:810,  y:425, lx:615,  ly:490, r:1, day:2},
  {key:'baudy', bud:1,              lx:1250, ly:600},
  {key:'ore',        x:965,  y:430, lx:1250, ly:510, day:4},
  {key:'chartier',   x:1115, y:420, lx:1250, ly:420, day:6},
];

/* ---------- 開場和收尾的頁（每天的頁由 DAYS 自動產生）。nav：底部導覽列的名字；plain：不畫路線 ---------- */
const INTRO = [
  {k:'bed0', nav:'Start'},
  {k:'bed1', sub:'8 a.m. The first view of Paris should be this one.'},
  {k:'phone', sub:'Everything we planned is saved in one map.'},
  {k:'map', plain:1, nav:'Map', card:`<h2>Our Paris</h2><p>7 days, 6 nights<br>16–22 June 2027</p>`, mini:1},
  {k:'map', plain:1, nav:'Plan', card:`<h2>The plan</h2>
     <p>Luxury, but slow. Only two or three things a day.</p>
     <p>Museums in the morning, jazz at night, and a date every evening.</p>
     <p><b>Why June?</b> The sun sets around 10 p.m., the roses are in bloom, and on 21 June the whole city plays music for free.</p>`},
  {k:'map', plain:1, card:`<h2>Getting around</h2>
     <div class="row"><img src="assets/web/icons/T01-plane.webp" alt=""><div><b>EVA Air, business</b>Taipei → Paris direct, about 13 h</div></div>
     <div class="row"><img src="assets/web/icons/T02-sedan.webp" alt=""><div><b>Private driver</b>CDG → hotel, €127</div></div>
     <div class="row"><img src="assets/web/icons/T03-metro.webp" alt=""><div><b>Métro &amp; RER</b>€2.55 a ride, even to Versailles</div></div>
     <div class="row"><img src="assets/web/icons/T08-taxi.webp" alt=""><div><b>Taxi or car</b>for late nights</div></div>`},
  {k:'map', overview:1, card:`<h2>Seven days</h2><p>One color for each day.</p>`, mini:1},
  {k:'note', spread:1, nav:'Notebook'},
  {k:'note', spread:2},
];
const OUTRO = [
  {k:'bouquet', nav:'Roses', card:`<h2>Twelve roses</h2><p>Every rose is a table. Nine are in the plan, three wait for next time.</p>`, mini:1, cardStyle:'top:auto;bottom:40px'},
  {k:'slide', id:'budget', nav:'Budget'},
  {k:'slide', id:'team', nav:'Team'},
  {k:'slide', id:'end', nav:'End'},
  {k:'slide', id:'sources', nav:'Sources'},
];

/* 預算（歐元，兩人，7 天）。依 2026 年價格；餐飲、計程車、旅拍為估算 */
const BUDGET = [['Flights', 9156], ['Hotels', 12090], ['Food', 2750], ['Transport', 540], ['Tickets & jazz', 380], ['Photographer', 450], ['10% reserve', 2537]];
const BUDGET_NOTE = '€1 ≈ NT$36.0 (Bank of Taiwan, 5 Dec 2026). Hotels: Pavillon de la Reine 3 nights × €600 + Shangri-La 3 nights × €3,430. Based on 2026 prices; food, taxis and the photographer are estimates.';

/* 來源頁 */
const SOURCES = [
  'Prices and hours: official sites of each venue, 2026 (louvre.fr, musee-orsay.fr, monuments-nationaux.fr, chateauversailles.fr, toureiffel.paris, sacre-coeur-montmartre.com, claudemonetgiverny.fr, guide.michelin.com, ducasse-seine.com, bouillon-chartier.com, dupainetdesidees.com)',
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
  'Photo leftbank-1: Benh LIEU SONG, CC BY-SA 3.0, Wikimedia Commons',
  'Photo leftbank-2: Shadowgate, CC BY 2.0, Wikimedia Commons',
  'Photo leftbank-3: Gerda Arendt, CC0, Wikimedia Commons',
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
