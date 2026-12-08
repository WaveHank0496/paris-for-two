// 從 data.js 產生講稿：node mvp/tools/make_script.js → mvp/講稿.md
// 頁面順序跟簡報一樣：開場 → 每天（地圖，再進當天的重點）→ 花束 → 收尾
const fs = require('fs'), path = require('path'), vm = require('vm');
const MVP = path.resolve(__dirname, '..');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(MVP, 'data.js'), 'utf8') +
  ';Object.assign(this,{CATS,PINS,SPOTS,PAGES,DAYS,SPEAKER,PARTS,INTRO,OUTRO,ROSES});', ctx);
const {PINS, SPOTS, PAGES, DAYS, SPEAKER, PARTS, INTRO, OUTRO} = ctx;

const WPM = 110, MOVE = 2.5;   // 每分鐘英文字數；每次換頁的動畫（秒，邊動邊講可以省掉一半）
const words = t => (t || '').split(/\s+/).filter(Boolean).length;
const secs = t => Math.round(words(t) / WPM * 60);
const pageOf = k => SPOTS[k] && 'page' in SPOTS[k] ? SPOTS[k].page : PAGES[k] ? k : null;
const h2 = c => (c.match(/<h2>(.*?)<\/h2>/) || [, ''])[1];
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
    else flow.push({who: SPEAKER.days[d.n], title: pg.cap.t, say: pg.say, key: pk});
  }
}
for (const [pk, pg] of Object.entries(PAGES)) if (pg.later) extras.push({key: pk, title: pg.cap.t, say: pg.say});
OUTRO.forEach(s => flow.push({who: SPEAKER.outro, title: titleOf(s), say: s.id === 'sources' ? '' : s.say}));

const fmt = t => { t = Math.round(t); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const per = {};
flow.forEach(f => { f.t = secs(f.say) + MOVE; per[f.who] = (per[f.who] || 0) + f.t; });
const total = Object.values(per).reduce((a, b) => a + b, 0);
const span = w => { const d = DAYS.filter(x => SPEAKER.days[x.n] === w).map(x => x.n); return d.length ? (d.length > 1 ? `Day ${d[0]}–${d[d.length - 1]}` : `Day ${d[0]}`) : ''; };
const parts = {}; for (const w of [1, 2, 3, 4]) parts[w] = [w === SPEAKER.intro ? '封面、開場、地圖、交通、筆記本' : '', span(w), w === SPEAKER.outro ? '花束、預算、結尾' : ''].filter(Boolean).join('、');

const who = w => PARTS[w].who || (w === 1 ? '我' : '（認領）');
let md = `# 講稿：Paris, for Two

分成 4 個 part，**Part 1 我講，其他 3 個大家自己認領**。認領後把名字填進 \`data.js\` 的 \`PARTS\`（或直接跟我說）。

全部 ${flow.length} 頁，照每分鐘 ${WPM} 字算是 ${fmt(total)}，加上停頓實際大約 10–11 分鐘（報告限制 10–14 分鐘）。

| Part | 內容 | 頁數 | 時間 | 誰 |
|---|---|---|---|---|
${[1, 2, 3, 4].map(w => `| ${w} | ${parts[w]} | ${flow.filter(f => f.who === w).length} | 約 ${fmt(per[w])} | ${who(w)} |`).join('\n')}

## 簡報怎麼操作

網址：https://wavehank0496.github.io/paris-for-two/ （用電腦瀏覽器開，按 F11 全螢幕）

| 操作 | 按鍵 |
|---|---|
| 下一頁 / 上一頁 | → 或空白鍵 / ← |
| 從景點回地圖或花束 | Esc，或左上角的圓形按鈕 |
| 跳到某一天的地圖 | 數字鍵 1–5 |
| 跳到任何段落 | 滑鼠移到畫面最下面，點導覽列（Plan、Notebook、Day 1–5、Roses、Budget……） |
| 講稿視窗 | 按 N：顯示這頁的講稿、下一頁、計時；在講稿視窗按方向鍵也能換頁 |

- 動畫開始就可以講，不用等畫面停。
- 老師說「回到計畫那頁」：導覽列點 **Plan** 或 **Notebook**。
- 地圖上淡色的圖釘是「下次再來」，方向鍵不會播到，老師問到再點開，講完按 Esc 回來。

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
  md += f.say ? `> ${f.say}\n\n` : `（不用講，停在這頁回答問題）\n\n`;
});
md += `---

## 備用頁：老師問到才點

${extras.map(e => `- **${e.title}**：${e.say || ''}`).join('\n')}
`;
fs.writeFileSync(path.join(MVP, '講稿.md'), md);
console.log(`pages ${flow.length}, ${fmt(total)}`, Object.entries(per).map(([w, t]) => `Part ${w} ${fmt(t)}`).join(' '));
