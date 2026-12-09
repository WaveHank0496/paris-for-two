// 把 講稿.md 轉成 講稿.pdf：node tools/make_script_pdf.js（用電腦上的 Chrome 印 PDF，不用裝套件）
const fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const MVP = path.resolve(__dirname, '..');
const md = fs.readFileSync(path.join(MVP, '講稿.md'), 'utf8').replace(/\r/g, '');

const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = t => esc(t)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/(https?:\/\/[^\s）)]+)/g, '<a href="$1">$1</a>');

// 只處理講稿用到的語法：標題、表格、清單、引言、分隔線、段落
const out = [], lines = md.split('\n');
for (let i = 0; i < lines.length; i++){
  const l = lines[i];
  if (!l.trim()) continue;
  let m;
  if ((m = l.match(/^(#{1,3}) (.*)/))) { out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); continue; }
  if (/^---+$/.test(l.trim())) { out.push('<hr>'); continue; }
  if (l.startsWith('|')){
    const rows = [];
    while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++]);
    i--;
    const cells = r => r.replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim()));
    const body = rows.slice(2).map(r => `<tr>${cells(r).map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
    out.push(`<table><thead><tr>${cells(rows[0]).map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>`);
    continue;
  }
  if (/^\s*(-|\d+\.) /.test(l)){
    const ordered = /^\d+\./.test(l.trim()), items = [];
    while (i < lines.length && /^\s*(-|\d+\.) /.test(lines[i])){
      const sub = /^\s{2,}/.test(lines[i]), text = inline(lines[i].replace(/^\s*(-|\d+\.) /, ''));
      items.push(sub ? `<li class="sub">${text}</li>` : `<li>${text}</li>`);
      i++;
    }
    i--;
    out.push(ordered ? `<ol>${items.join('')}</ol>` : `<ul>${items.join('')}</ul>`);
    continue;
  }
  if (l.startsWith('> ')) { out.push(`<blockquote>${inline(l.slice(2))}</blockquote>`); continue; }
  out.push(`<p>${inline(l.trim())}</p>`);
}

const html = `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><title>講稿</title><style>
  @page{size:A4;margin:16mm 15mm}
  body{font:11pt/1.6 "Microsoft JhengHei","Noto Sans TC",sans-serif;color:#222}
  h1{font:700 22pt/1.2 Georgia,"Microsoft JhengHei",serif;color:#8f1f2a;margin:0 0 10pt}
  h2{font-size:14pt;color:#8f1f2a;border-bottom:1.5pt solid #c9a55a;padding-bottom:3pt;margin:18pt 0 8pt;break-after:avoid}
  p{margin:6pt 0}
  blockquote{margin:2pt 0 4pt;padding:6pt 10pt;background:#f7f1e6;border-left:3pt solid #c4313b;font-family:Georgia,serif;font-size:11.5pt;break-inside:avoid}
  table{border-collapse:collapse;width:100%;margin:6pt 0;font-size:10pt;break-inside:avoid}
  th,td{border:.6pt solid #bbb;padding:4pt 6pt;text-align:left;vertical-align:top}
  th{background:#f1e7d6}
  ul,ol{margin:4pt 0;padding-left:18pt} li{margin:2pt 0} li.sub{margin-left:16pt;list-style:circle}
  code{font:9.5pt Consolas,monospace;background:#f2f2f2;padding:0 3pt}
  hr{border:0;border-top:1pt solid #ddd;margin:14pt 0}
  a{color:#8f1f2a}
</style></head><body>${out.join('\n')}</body></html>`;

const tmp = path.join(require('os').tmpdir(), 'script-print.html');
fs.writeFileSync(tmp, html);
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f => fs.existsSync(f));
const pdf = path.join(MVP, '講稿.pdf');
execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${pdf}`, 'file:///' + tmp.replace(/\\/g, '/')], {stdio: 'ignore'});
console.log('wrote', pdf);
