// Usage: node scripts/taichung-import.mjs <folder with NN_*.html>
// Turns the stand-alone 台中歷史 pages into body fragments in src/content/taichung/book-NN.html.
// Page shell, fonts and styles come from the site (src/styles/taichung.css). The CSP blocks inline scripts and
// style attributes, so those are rewritten here. src/lib/taichung.ts checks the result at build time.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const dir = process.argv[2]
if (!dir) { console.error('用法：node scripts/taichung-import.mjs <放 HTML 的資料夾>'); process.exit(1) }

// The source speaks as a teacher; on the public site that could suggest a real teacher checked it.
const WORDING = [
  ['老師的註腳：', '註腳：'], ['老師補充：', '補充：'], ['老師帶你看：', '一起看：'],
  ['老師提醒：', '提醒：'], ['<b>老師提醒</b>', '<b>提醒</b>'], ['老師教你：', '小方法：'], ['<b>老師的判斷</b>', '<b>這一冊的判斷</b>'],
  ['老師最想你記住的一句', '最值得記住的一句'], ['<b>老師的讀法</b>', '<b>可以這樣讀</b>'], ['老師先透露答案：', '先透露答案：'],
  ['老師最喜歡的判決', '最有意思的判決'], ['老師的建議：', '建議：'], ['老師只講發生過的事', '這裡只講發生過的事']
]
// SVG width is a presentation attribute, which style-src does not block (unlike style="width").
const bar = pct => `<svg class="bar" width="${+Number(pct).toFixed(1)}%" height="24" aria-hidden="true"><rect width="100%" height="100%"/></svg>`

const out = 'src/content/taichung'
mkdirSync(out, { recursive: true })
const files = readdirSync(dir).filter(f => /^\d{2}_.*\.html$/.test(f)).sort()
const seen = new Set()
for (const f of files) {
  const nn = f.slice(0, 2)
  if (seen.has(nn)) { console.error(`${f}：第 ${nn} 冊有兩個檔案，請只留一個`); process.exit(1) }
  seen.add(nn)
  const raw = readFileSync(join(dir, f), 'utf8')
  let b = raw.slice(raw.indexOf('<body>') + 6, raw.indexOf('</body>'))

  // Book 2 draws its bar chart with a script: build the same list here.
  const js = b.match(/<script>([\s\S]*?)<\/script>/)
  if (js) {
    const data = js[1].match(/const d=(\[\[.*?\]\]);/)
    if (!data || !b.includes('<ul class="bars" id="bars"></ul>')) { console.error(`${f}：有看不懂的 <script>，請先處理`); process.exit(1) }
    const rows = JSON.parse(data[1].replaceAll("'", '"'))
    const max = Math.max(...rows.map(r => r[1])), min = Math.min(...rows.map(r => r[1]))
    const list = rows.map(([n, v]) => `<li${v === min ? ' class="hot"' : ''}>${n}<span>${bar(v / max * 80)}${v.toLocaleString('en-US')}</span></li>`).join('')
    b = b.replace(js[0], '').replace('<ul class="bars" id="bars"></ul>', `<ul class="bars">${list}</ul>`)
  }
  b = b.replace(/<i style="width:([\d.]+)%"><\/i>/g, (_, p) => bar(p))
    .replaceAll(' style="position:absolute"', ' class="defs"')
    .replaceAll(' style="margin-top:14px;max-width:40em"', ' class="lead"')
    .replaceAll(' style="max-width:40em"', ' class="lead"')
    .replaceAll(' style="margin-top:24px"', ' class="after"')
    .replace(/<\/?main>/g, '') // the site layout already has <main>
    .replace('<nav aria-label="章節">', '<nav class="chapters" aria-label="章節">')
    .replace(/<a href="(https:\/\/[^"]+)">/g, '<a href="$1" target="_blank" rel="noopener noreferrer">')
    .replace(/<a href="http:\/\/[^"]+">(.*?)<\/a>/g, '$1') // the site only links to https; keep the source's name
  for (const [from, to] of WORDING) b = b.replaceAll(from, to)
  writeFileSync(`${out}/book-${nn}.html`, b.trim() + '\n')
  console.log(`第 ${Number(nn)} 冊 ← ${f}`)
}
