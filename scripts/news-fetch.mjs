// Step 1 of the /news skill (run on the user's own computer): get the text behind every headline in the inbox
// and lay out the work for the skill in .news-work/ (git-ignored: article text belongs to the media and must
// never reach this public repo). Only sources marked readPage in news-sources.mjs have their article page
// downloaded; for the others, and when a page fails, the text the media itself publishes in its RSS feed
// (full text or summary) is used while the item is still in the feed.
//   .news-work/pending.json   every waiting headline: n, title, source, date, link, tags, file (null if fetch failed)
//   .news-work/articles/N.txt the article text of headline N, cut to MAX_CHARS
//   .news-work/recent.json    stories published in the last 3 days, so a new report can join an existing story
// Usage: node scripts/news-fetch.mjs
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { sources, USER_AGENT, freshUrl } from './news-sources.mjs'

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

const paragraphs = (html, tags = 'p|h2|h3|li') =>
  [...html.matchAll(new RegExp(`<(${tags})[\\s>][\\s\\S]*?<\\/\\1>`, 'gi'))].map(m => text(m[0])).filter(p => p.length >= 8).join('\n')

/** The article's paragraphs, without scripts, menus and sidebars: from the <article> with the most text, or, when
 *  <article> only wraps small cards (電腦王阿達 uses it for related posts), from every <p> on the page. */
function extract(html) {
  const body = html.replace(/<(script|style|noscript|svg|nav|aside|footer|form|figure)[\s>][\s\S]*?<\/\1>/gi, '')
  const best = (body.match(/<article[\s>][\s\S]*?<\/article>/gi) ?? []).map(a => paragraphs(a)).sort((a, b) => b.length - a.length)[0] ?? ''
  return (best.length >= 300 ? best : paragraphs(body, 'p')).slice(0, MAX_CHARS)
}

/** Only https pages of a source that allows reading its pages (see readPage in news-sources.mjs). */
const readable = link => {
  try {
    const u = new URL(link)
    return u.protocol === 'https:' && sources.some(s => s.readPage && s.hosts.some(h => u.hostname === h || u.hostname.endsWith(`.${h}`)))
  } catch { return false }
}

async function fetchArticle(link) {
  if (!readable(link)) throw new Error('這家媒體只用 RSS')
  const res = await fetch(link, {
    signal: AbortSignal.timeout(20000),
    headers: { 'User-Agent': USER_AGENT, Accept: 'text/html' }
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
        const res = await fetch(freshUrl(src.url), { signal: AbortSignal.timeout(15000), headers: { 'User-Agent': USER_AGENT } })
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
      if (body.length >= 20) { // TechNews only gives the first ~50 characters; still better than the title alone
        p.file = `.news-work/articles/${p.n}.txt`
        p.error = `${e.message ?? e}，改用 RSS 內容`
        await writeFile(new URL(`articles/${p.n}.txt`, WORK), `標題：${p.title}\n來源：${p.source}（以下是媒體 RSS 提供的內容）\n\n${body}\n`)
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
