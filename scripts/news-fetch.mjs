// Step 1 of the /curate-news skill (run on the user's own computer): download the article behind every headline
// in the inbox, keep only its paragraph text, and lay out the work for the skill in .news-work/ (git-ignored:
// article text belongs to the media and must never reach this public repo).
//   .news-work/pending.json   every waiting headline: n, title, source, date, link, tags, file (null if fetch failed)
//   .news-work/articles/N.txt the article text of headline N, cut to MAX_CHARS
//   .news-work/recent.json    stories published in the last 3 days, so a new report can join an existing story
// Some sites refuse scripts (INSIDE answers 403); that is respected, and the text the media itself publishes in its
// RSS feed (full text or summary) is used instead while the item is still in the feed.
// Usage: node scripts/news-fetch.mjs
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { sources } from './news-sources.mjs'

const root = new URL('../', import.meta.url)
const WORK = new URL('.news-work/', root)
const MAX_CHARS = 4000
const CONCURRENCY = 4

const inbox = JSON.parse(await readFile(new URL('src/data/news-inbox.json', root), 'utf8'))
const archive = JSON.parse(await readFile(new URL('src/data/news-archive.json', root), 'utf8'))

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’' }
const text = raw => raw
  .replace(/<[^>]*>/g, '')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
  .replace(/\s+/g, ' ')
  .trim()

/** The article's paragraphs: inside <article> when there is one, without scripts, menus and sidebars. */
function extract(html) {
  let body = html.replace(/<(script|style|noscript|svg|nav|aside|footer|form|figure)[\s>][\s\S]*?<\/\1>/gi, '')
  const articles = body.match(/<article[\s>][\s\S]*?<\/article>/gi)
  if (articles) body = articles.sort((a, b) => b.length - a.length)[0]
  const paras = [...body.matchAll(/<(p|h2|h3|li)[\s>][\s\S]*?<\/\1>/gi)].map(m => text(m[0])).filter(p => p.length >= 8)
  return paras.join('\n').slice(0, MAX_CHARS)
}

const allowed = link => {
  try {
    const u = new URL(link)
    return u.protocol === 'https:' && sources.some(s => s.hosts.some(h => u.hostname === h || u.hostname.endsWith(`.${h}`)))
  } catch { return false }
}

async function fetchArticle(link) {
  if (!allowed(link)) throw new Error('not a whitelisted https link')
  const res = await fetch(link, {
    signal: AbortSignal.timeout(20000),
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36', Accept: 'text/html' }
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const body = extract((await res.text()).slice(0, 3_000_000))
  if (body.length < 150) throw new Error('no article text found')
  return body
}

/** link → text the media offers in its RSS feed (content:encoded, else description). Fetched once, on first need. */
let feedText
async function fromFeed(link) {
  feedText ??= (async () => {
    const map = new Map()
    for (const src of sources) {
      try {
        const res = await fetch(src.url, { signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ai-news-hub news fetcher)' } })
        if (!res.ok) continue
        for (const block of (await res.text()).match(/<item[\s>][\s\S]*?<\/item>/g) ?? []) {
          const get = name => (block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i'))?.[1] ?? '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
          const body = extract(get('content:encoded')) || text(get('description'))
          map.set(text(get('link')), body.slice(0, MAX_CHARS))
        }
      } catch { /* this feed is unavailable; its items stay title-only */ }
    }
    return map
  })()
  return (await feedText).get(link) ?? ''
}

await rm(WORK, { recursive: true, force: true })
await mkdir(new URL('articles/', WORK), { recursive: true })

const items = [...inbox.items].sort((a, b) => a.date.localeCompare(b.date))
const pending = items.map((it, i) => ({ n: i + 1, title: it.title, source: it.source, date: it.date, link: it.link, tags: it.tags ?? [], file: null, error: null }))

let next = 0
async function worker() {
  while (next < pending.length) {
    const p = pending[next++]
    try {
      const body = await fetchArticle(p.link)
      p.file = `.news-work/articles/${p.n}.txt`
      await writeFile(new URL(`articles/${p.n}.txt`, WORK), `標題：${p.title}\n來源：${p.source}\n\n${body}\n`)
    } catch (e) {
      const body = await fromFeed(p.link)
      if (body.length >= 60) {
        p.file = `.news-work/articles/${p.n}.txt`
        p.error = `網頁讀取失敗（${e.message ?? e}），改用 RSS 內容`
        await writeFile(new URL(`articles/${p.n}.txt`, WORK), `標題：${p.title}\n來源：${p.source}（網頁讀取失敗，以下是媒體 RSS 提供的內容）\n\n${body}\n`)
      } else p.error = String(e.message ?? e)
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker))

const since = Date.now() - 3 * 86400_000
const recent = archive.items
  .filter(i => i.story && Date.parse(i.date) >= since)
  .map(i => ({ story: i.story, topic: i.topic, title: i.title, source: i.source }))

await writeFile(new URL('pending.json', WORK), JSON.stringify(pending, null, 1) + '\n')
await writeFile(new URL('recent.json', WORK), JSON.stringify(recent, null, 1) + '\n')

const failed = pending.filter(p => !p.file)
const viaFeed = pending.filter(p => p.file && p.error)
console.log(`待整理 ${pending.length} 則，讀到內容 ${pending.length - failed.length} 則（其中 ${viaFeed.length} 則用 RSS 內容），失敗 ${failed.length} 則；近 3 天已上架的事件 ${new Set(recent.map(r => r.story)).size} 件`)
for (const p of pending) console.log(`${p.n}\t${p.source}\t${p.file ? (p.error ? '[RSS] ' : '') : '[原文失敗] '}${p.title}`)
