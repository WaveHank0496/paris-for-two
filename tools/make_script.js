// 從 data.js 產生講稿：node mvp/tools/make_script.js → mvp/講稿.md
// 頁面順序跟簡報一樣：開場 → 每天（地圖，再進當天的重點）→ 花束 → 收尾
const fs = require('fs'), path = require('path'), vm = require('vm');
const MVP = path.resolve(__dirname, '..');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(MVP, 'data.js'), 'utf8') +
  ';Object.assign(this,{CATS,PINS,SPOTS,PAGES,DAYS,SPEAKER,MEMBERS,INTRO,OUTRO,ROSES});', ctx);
const {PINS, SPOTS, PAGES, DAYS, SPEAKER, MEMBERS, INTRO, OUTRO} = ctx;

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

let md = `# 講稿：Paris, for Two

> 這份是用 \`node tools/make_script.js\` 從 \`data.js\` 自動產生的，**要改講稿請改 data.js 的 say**，再跑一次這個指令。

**方向鍵會走過 ${flow.length} 頁，估計 ${fmt(total)}**（每分鐘 ${WPM} 個英文字，每頁加 ${MOVE} 秒換頁動畫）。報告上限 14 分鐘，剩下的時間是緩衝。

## 怎麼準備

1. 打開簡報：https://wavehank0496.github.io/paris-for-two/
2. **按 N**（或滑鼠移到最下面點 Notes）會開一個講稿視窗：顯示這一頁誰講（名字）、要講的英文、下一頁是什麼，還有計時。在講稿視窗裡按方向鍵也能換頁。
3. 只看自己那一段就好。每一頁講一兩句，**動畫一開始就可以講**，不用等畫面停。
4. 每天的地圖頁左邊會列出當天行程，接著照順序一站一站介紹。

| 誰 | 負責 | 頁數 | 時間 |
|---|---|---|---|
${[1, 2, 3, 4].map(w => `| ${MEMBERS[w]} | ${parts[w]} | ${flow.filter(f => f.who === w).length} | 約 ${fmt(per[w])} |`).join('\n')}
| | **合計** | **${flow.length}** | **約 ${fmt(total)}** |

---
`;
let who = 0;
flow.forEach((f, i) => {
  if (f.who !== who){ who = f.who; md += `\n## Member ${who} · ${parts[who]}（約 ${fmt(per[who])}）\n\n`; }
  md += `**${i + 1}. ${f.title}**（${Math.round(f.t)} 秒）\n`;
  md += f.say ? `> ${f.say}\n\n` : `（不用講，停在這頁回答問題）\n\n`;
});
md += `---

## 備用頁：老師問到才點

這些頁方向鍵不會播到。在地圖上點那個圖釘或圓點（餐廳在花束上點玫瑰）才會進去，講完按左上角的返回鍵（或 Esc）回地圖。

${extras.map(e => `- **${e.title}**${e.day ? `（Day ${e.day}）` : '（下次再來）'}：${e.say || ''}`).join('\n')}

## 老師說「回到某一頁」

- 滑鼠移到畫面最下面，點導覽列：**Plan**（計畫）、**Notebook**（行程表）、**Day 1–5**、**Roses**（餐廳）、**Budget**（預算）。
- 或直接按數字鍵 **1–5** 跳到那天的地圖。

## 想改內容

講稿在 \`data.js\` 每一頁的 \`say\`，名字在 \`MEMBERS\`，誰講哪幾天在 \`SPEAKER\`。改完記得再跑一次這個指令更新講稿。
`;
fs.writeFileSync(path.join(MVP, '講稿.md'), md);
console.log(`pages ${flow.length}, ${fmt(total)}`, Object.entries(per).map(([w, t]) => `${MEMBERS[w]} ${fmt(t)}`).join(' '));
