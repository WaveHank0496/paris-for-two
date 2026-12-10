// 從 data.js 產生講稿：node mvp/tools/make_script.js → mvp/講稿.md
// 頁面順序跟簡報一樣：開場 → 每天（地圖，再進當天的重點）→ 花束 → 收尾
const fs = require('fs'), path = require('path'), vm = require('vm');
const MVP = path.resolve(__dirname, '..');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(MVP, 'data.js'), 'utf8') +
  ';Object.assign(this,{CATS,PINS,SPOTS,PAGES,DAYS,SPEAKER,PARTS,INTRO,OUTRO,ROSES});', ctx);
const {PINS, SPOTS, PAGES, DAYS, SPEAKER, PARTS, INTRO, OUTRO, ROSES} = ctx;

const WPM = 110, MOVE = 2.5;   // 每分鐘英文字數；每次換頁的動畫（秒，邊動邊講可以省掉一半）
const words = t => (t || '').split(/\s+/).filter(Boolean).length;
const secs = t => Math.round(words(t) / WPM * 60);
const pageOf = k => SPOTS[k] && 'page' in SPOTS[k] ? SPOTS[k].page : PAGES[k] ? k : null;
const h2 = c => (c.match(/<h2>(.*?)<\/h2>/) || [, ''])[1].replace(/<br>/g, ' ');
const titleOf = s => ({bed0: 'The bedroom', bed1: 'The window', phone: 'The phone', bouquet: 'Twelve roses'})[s.k]
  || (s.k === 'map' ? h2(s.card) : s.k === 'note' ? `Notebook, pages ${s.spread * 2 - 1}–${s.spread * 2}`
  : {cover: 'Cover', budget: 'What it costs', team: 'Who did what', end: 'Ending', sources: 'Sources'}[s.id]);

// 主線：方向鍵會走過的頁
const flow = [];
INTRO.forEach(s => flow.push({who: SPEAKER.intro, title: titleOf(s), say: s.say}));
const extras = [];
for (const d of DAYS){
  flow.push({who: SPEAKER.days[d.n], title: `Day ${d.n} map`, say: d.say, day: d});
  const seen = new Set();
  for (const [k] of d.stops){
    const pk = pageOf(k);
    if (!pk || seen.has(pk)) continue;
    seen.add(pk);
    const pg = PAGES[pk];
    if (pg.later || flow.some(f => f.key === pk) || extras.some(e => e.key === pk)) continue;
    if (pg.skip) extras.push({key: pk, title: pg.cap.t, say: pg.say, day: d.n});
    else flow.push({who: SPEAKER.days[d.n], title: pg.cap.t + (pg.cap.fr ? ` (${pg.cap.fr})` : ''), say: pg.say, key: pk});
  }
}
for (const [pk, pg] of Object.entries(PAGES)) if (pg.later) extras.push({key: pk, title: pg.cap.t, say: pg.say});
const tTitle = pg => pg.cap.t + (pg.cap.fr ? ` (${pg.cap.fr})` : '');
OUTRO.forEach(s => {
  flow.push({who: SPEAKER.outro, title: titleOf(s), say: s.id === 'sources' ? '' : s.say});
  // 花束：12 朵都不自動播，講的人自己挑；講稿只列名字和發音（在下面輸出時接在花束頁後面）
  if (s.k === 'bouquet') flow[flow.length - 1].roses = 1;
});

// 法文怎麼念：講稿裡出現就在那一頁下面標出來（大寫＝重音，法文重音都在最後一個音節）
const PRON = [
  ['Carette', 'kah-RET'], ['Bir-Hakeim', 'beer-ah-KEM'], ["Temple de l'Amour", 'TAHM-pluh duh lah-MOOR'], ['Trianon', 'tree-ah-NOHN'],
  ['Ladurée', 'lah-dew-RAY'], ['Mariage Frères', 'mah-ree-AHZH FRAIR'], ['Mariage', 'mah-ree-AHZH'], ['Berthillon', 'bair-tee-YON'],
  ['Saint-Louis', 'san loo-EE'], ['Bouquinistes', 'boo-kee-NEEST'], ['Pont des Arts', 'pohn day-ZAR'], ['Buly', 'bew-LEE'],
  ['Bonaparte', 'boh-nah-PART'], ['Diptyque', 'deep-TEEK'], ['Mont-Blanc', 'mohn BLAHN'], ['Marie Antoinette', 'mah-REE ahn-twah-NET'],
  ['Pavillon de la Reine', 'pa-vee-YON duh lah REN'], ['Place des Vosges', 'plahs day VOHZH'],
  ['Trocadéro', 'troh-kah-day-ROH'], ['Le Jules Verne', 'luh zhool VERN'], ['Jules Verne', 'zhool VERN'], ['Versailles', 'vehr-SIGH'],
  ['Ore', 'OR（法文的「金」）'], ['Sainte-Chapelle', 'sant shah-PELL'], ['Café de Flore', 'kah-FAY duh FLOR'],
  ['Flore', 'FLOR'], ['Saint-Germain', 'san zher-MAN'], ['Seine', 'SEN'], ['Alain Ducasse', 'ah-LAN dew-KAHSS'],
  ['Louvre', 'LOO-vruh'], ['Richelieu', 'ree-shuh-LYUH'], ['Sully', 'sew-LEE'], ['Angelina', 'ahn-zhay-lee-NAH'],
  ['Rue de Rivoli', 'rew duh ree-voh-LEE'], ['Fête de la Musique', 'FET duh lah mew-ZEEK'],
  ['Duc des Lombards', 'dewk day lohm-BAR'], ['Métro', 'may-TROH'], ['RER', 'air-uh-air（照法文字母念，或直接 R-E-R）'],
  ['Marais', 'mah-RAY'], ["d'Orsay", 'dor-SAY'], ['Montmartre', 'mohn-MAR-truh'], ['Chartier', 'shar-TYAY'],
  ['Bouillon', 'boo-YOHN'], ['Giverny', 'zhee-vehr-NEE'], ['Plénitude', 'play-nee-TEWD'], ['Arnaud Donckele', 'ar-NOH don-KEL'],
  ['Pont Neuf', 'pohn NUHF'], ['Cheval Blanc', 'shuh-VAL BLAHN'], ['Pierre Hermé', 'pyehr ehr-MAY'],
  ['Du Pain et des Idées', 'dew PAN ay dayz ee-DAY'], ['Breizh', 'BREZH'], ['Canal Saint-Martin', 'kah-NAHL san mar-TAN'],
  ['Train Bleu', 'tran BLUH'], ['Lapérouse', 'lah-pay-ROOZ'], ['Baudy', 'boh-DEE'], ['Saxe-Breteuil', 'saks bruh-TUH-y'],
  ['Notre-Dame', 'noh-truh DAHM'], ['Au revoir', 'oh ruh-VWAR'], ['Merci', 'mehr-SEE'],
];
const pronOf = t => { const seen = []; let rest = t || '';
  for (const [w, r] of PRON) if (rest.includes(w)){ seen.push(`${w} = ${r}`); rest = rest.split(w).join(' '); }
  return seen.length ? `　發音：${seen.join('；')}

` : ''; };

const fmt = t => { t = Math.round(t); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const per = {};
flow.forEach(f => { f.t = secs(f.say) + MOVE; per[f.who] = (per[f.who] || 0) + f.t; });
const total = Object.values(per).reduce((a, b) => a + b, 0);
const span = w => { const d = DAYS.filter(x => SPEAKER.days[x.n] === w).map(x => x.n); return d.length ? (d.length > 1 ? `Day ${d[0]}–${d[d.length - 1]}` : `Day ${d[0]}`) : ''; };
const parts = {}; for (const w of [1, 2, 3, 4]) parts[w] = [w === SPEAKER.intro ? '封面、開場、地圖、交通、筆記本' : '', span(w), w === SPEAKER.outro ? '花束（小驚喜）、預算、結尾' : ''].filter(Boolean).join('、');

const who = w => PARTS[w].who || (w === 1 ? '我' : '（認領）');
let md = `# 講稿：Paris, for Two

## 30 秒學會操作

1. 用電腦瀏覽器打開 https://wavehank0496.github.io/paris-for-two/ ，按 **F11** 全螢幕。
2. **→ 下一頁、← 上一頁**。動畫一開始就可以講，不用等它停。
3. 到了景點頁，**點一下畫面**會跑出拍立得照片，再點一下收起來（沒時間就直接按 →）。
4. 迷路了：**滑鼠移到畫面最下面**，會出現導覽列，點 Day 1–5、Roses、Budget 直接跳過去；或按 **Esc** 回地圖。
5. 想看講稿：按 **N** 開講稿視窗，裡面有這頁要講的話、下一頁是什麼、計時。

---

分成 4 個 part，**Part 1 我講，其他 3 個大家自己認領**。認領後把名字填進 \`data.js\` 的 \`PARTS\`（或直接跟我說）。

全部 ${flow.length} 頁，照每分鐘 ${WPM} 字算是 ${fmt(total)}，加上停頓實際大約 10–11 分鐘（報告限制 10–14 分鐘）。

| Part | 內容 | 頁數 | 時間 | 誰 |
|---|---|---|---|---|
${[1, 2, 3, 4].map(w => `| ${w} | ${parts[w]} | ${flow.filter(f => f.who === w).length} | 約 ${fmt(per[w])} | ${who(w)} |`).join('\n')}

## 名字怎麼念

有名的地方畫面上寫「英文（法文）」，講英文名字就好，例如 The Louvre、Palace of Versailles。比較特別的店和飯店只有法文名字，每頁講稿下面有「發音」，大寫的音節念重一點（法文重音都在最後一個音節）。

## 完整操作表

| 操作 | 按鍵 |
|---|---|
| 下一頁 / 上一頁 | → 或空白鍵 / ← |
| 景點的拍立得照片 | 在景點頁點一下畫面（或按 P）照片才會滑出來，再點一下收起來；換頁照樣用方向鍵 |
| 從景點回地圖或花束 | Esc，或左上角的圓形按鈕 |
| 跳到某一天的地圖 | 數字鍵 1–5 |
| 跳到任何段落 | 滑鼠移到畫面最下面，點導覽列（Plan、Notebook、Day 1–5、Roses、Budget……） |
| 講稿視窗 | 按 N：顯示這頁的講稿、下一頁、計時；在講稿視窗按方向鍵也能換頁 |

- 動畫開始就可以講，不用等畫面停。
- 老師說「回到計畫那頁」：導覽列點 **Plan** 或 **Notebook**。
- 名字：有英文名的景點直接講英文（the Louvre、the Holy Chapel、Notre-Dame Cathedral、the Palace of Versailles、Music Day），餐廳和飯店名字講不順可以說「a famous café」「our second hotel」帶過。
- 地圖上淡色的圖釘是「下次再來」，方向鍵不會播到，老師問到再點開，講完按 Esc 回來。
- **玫瑰花束**：按 → 不會自動播玫瑰，講的人自己挑想講的那幾朵點進去，講完按 Esc 回花束，最後按 → 到預算。

## 要改內容

Repo：https://github.com/WaveHank0496/paris-for-two （要寫入權限跟我說 GitHub 帳號，或 fork 發 PR）

- **所有文字都在 \`data.js\`**，\`index.html\` 不用動。
  - 講稿：每一頁的 \`say\`
  - 畫面上的字：\`PAGES\` 的 \`cap\`（標題、介紹、資訊列、價錢）
  - 行程：\`DAYS\`（站、時間、交通、筆記本上的字）
  - 名字：\`NAMES\`（封面）、\`PARTS\`（分工頁和講稿視窗）；哪幾天屬於哪個 part：\`SPEAKER\`
  - 預算：\`BUDGET\`
- 改完講稿要重新產生這份檔：\`node tools/make_script.js\`
- 本機預覽：直接用瀏覽器開 \`index.html\`；網址後面加 \`#12\` 可以直接跳到第 12 頁。
- push 到 \`main\` 之後，GitHub Pages 大約 1 分鐘會更新。

---
`;
let cur = 0;
flow.forEach((f, i) => {
  if (f.who !== cur){ cur = f.who; md += `\n## Part ${cur} · ${parts[cur]}（約 ${fmt(per[cur])}）\n\n`; }
  md += `**${i + 1}. ${f.title}**（${Math.round(f.t)} 秒）\n`;
  md += f.say ? `> ${f.say}\n\n` + pronOf(f.say) :`（不用講，停在這頁回答問題）\n\n`;
  if (f.roses) md += `**🌹 玫瑰花：自己挑想講的**，不用 12 朵全講，也沒有固定講稿。點那朵花就會進去，畫面上的介紹可以照著念；講完按 Esc 回花束，講夠了按 → 到預算。預留大約 1 分鐘。

${ROSES.map(r => { const pg = PAGES[r.key], pr = pronOf(pg.cap.t + ' ' + (pg.cap.fr || '')).trim().replace(/^發音：/, '');
    return `- Day ${r.day}・${({sweet: '甜點', photo: '拍照', gift: '小禮物'})[r.type]}：**${r.name || pg.cap.t}**${pr ? `（${pr}）` : ''}`; }).join('\n')}

`;
});
md += `---

## 備用頁：老師問到才點

${extras.map(e => `- **${e.title}**：${e.say || ''}` + (pronOf(e.say) ? '\n  ' + pronOf(e.say).trim() : '')).join('\n')}
`;
fs.writeFileSync(path.join(MVP, '講稿.md'), md);
console.log(`pages ${flow.length}, ${fmt(total)}`, Object.entries(per).map(([w, t]) => `Part ${w} ${fmt(t)}`).join(' '));
