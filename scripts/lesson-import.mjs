// Usage: node scripts/lesson-import.mjs <html file> [--series <id>] [--dry]
// Puts a lesson file into src/content/lessons/<series>/lesson-NN.html.
//  - File already starts with <!--meta ... -->: copied as is (the site build validates it).
//  - A full HTML page (the old style, with <head>, <style>, topbar...): the body is cut out and meta is built
//    from <title>, <meta description> and the 「讀完這一課，你會知道」 card. Needs --series.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'

const args = process.argv.slice(2)
const file = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--series')
const series = args.includes('--series') ? args[args.indexOf('--series') + 1] : undefined
const dry = args.includes('--dry')
if (!file) { console.error('用法：node scripts/lesson-import.mjs <html 檔> [--series <系列 id>] [--dry]'); process.exit(1) }

const raw = readFileSync(file, 'utf8')
let out, seriesId, n

if (/^\s*<!--meta/.test(raw)) {
  const meta = JSON.parse(raw.match(/^\s*<!--meta\s*([\s\S]*?)-->/)[1])
  seriesId = meta.series; n = meta.lesson; out = raw.trim() + '\n'
} else {
  if (!series) { console.error('這是完整網頁格式，請加上 --series <系列 id>（例如 ai-agent）'); process.exit(1) }
  const t = raw.match(/<title>第\s*(\d+)\s*課｜(.*?)｜/)
  const d = raw.match(/<meta name="description" content="(.*?)">/)
  const card = raw.match(/<div class="card learn">([\s\S]*?)<\/div>/)
  const minutes = raw.match(/閱讀時間約\s*(\d+)\s*分鐘/)
  const audience = raw.match(/適合：([^<]*)</)
  const end = raw.indexOf('<nav class="pager"')
  if (!t || !d || !card || end < 0) { console.error('看不懂這個檔案的格式：缺少 <title>「第 N 課｜…｜」、description、「讀完這一課」卡片或課程導覽。請改成 <!--meta--> 格式。'); process.exit(1) }
  seriesId = series; n = Number(t[1])
  const learn = [...card[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => m[1].replace(/<\/?strong>/g, ''))
  const body = raw.slice(raw.indexOf(card[0]) + card[0].length, end)
    .replace(/<!--[\s\S]*?-->/g, '').replace(/ style="[^"]*"/g, '').replace(/<\/main>[\s\S]*$/, '').replace(/\n\s*\n+/g, '\n').trim()
  const meta = { series: seriesId, lesson: n, title: t[2], summary: d[1], minutes: minutes ? Number(minutes[1]) : 10, audience: audience ? audience[1].trim() : '完全沒有技術背景的人', learn }
  out = `<!--meta\n${JSON.stringify(meta, null, 2)}\n-->\n\n${body}\n`
}

const dir = `src/content/lessons/${seriesId}`
const target = `${dir}/lesson-${String(n).padStart(2, '0')}.html`
console.log(`${dry ? '【只檢查】' : ''}系列 ${seriesId}，第 ${n} 課 → ${target}${existsSync(target) ? '（會覆蓋現有檔案）' : ''}`)
if (!dry) { mkdirSync(dir, { recursive: true }); writeFileSync(target, out) }
