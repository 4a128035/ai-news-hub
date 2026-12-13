// News collection (GitHub Actions, 06:00 and 17:00 Taiwan): fetch a whitelist of RSS feeds and add new AI headlines
// to src/data/news-inbox.json, the 待整理 list. Nothing is published here: every evening the /curate-news skill
// reads each article, keeps or drops it, picks its topic and writes a plain summary, then scripts/news-publish.mjs
// moves it into src/data/news-archive.json, which the site shows.
// Feeds only carry their latest few dozen items, so collecting twice a day means a skipped evening loses nothing.
// Only titles, dates, https links on each source's own domain and the media's own short tags are kept:
// the RSS summary is the media's text, and this repo is public.
// Usage: node scripts/update-news.mjs
import { readFile, writeFile } from 'node:fs/promises'
import { sources, KEEP_DAYS } from './news-sources.mjs'

const INBOX = new URL('../src/data/news-inbox.json', import.meta.url)
const ARCHIVE = new URL('../src/data/news-archive.json', import.meta.url)
const MAX_ITEMS = 1000


// Uppercase "AI" is matched case-sensitively so words like "Taiwan" don't count.
const AI_UPPER = /AI|LLM|GPT/
const AI_WORDS = /人工智慧|生成式|語言模型|機器學習|深度學習|神經網路|聊天機器人|代理|agent|openai|anthropic|chatgpt|gemini|claude|copilot|deepmind|nvidia|輝達/i

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
function clean(raw) {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]*>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim()
}
const tag = (block, name) => clean(block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i'))?.[1] ?? '')

function parseDate(s) {
  if (!s) return null
  // iThome uses "2026-11-06  06:11:05" with no zone; it is Taiwan time.
  const local = s.match(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}:\d{2})$/)
  const d = new Date(local ? `${local[1]}T${local[2]}+08:00` : s)
  return Number.isNaN(d.getTime()) ? null : d
}

function safeLink(raw, hosts) {
  try {
    const u = new URL(raw)
    if (u.protocol !== 'https:') return null
    return hosts.some(h => u.hostname === h || u.hostname.endsWith(`.${h}`)) ? u.href : null
  } catch { return null }
}

async function fetchSource(src, since) {
  const res = await fetch(src.url, {
    signal: AbortSignal.timeout(15000),
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ai-news-hub news fetcher)', Accept: 'application/rss+xml, application/xml, text/xml' }
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const xml = (await res.text()).slice(0, 3_000_000)
  const items = []
  for (const block of xml.match(/<item[\s>][\s\S]*?<\/item>/g) ?? []) {
    const title = tag(block, 'title').slice(0, 200)
    const link = safeLink(tag(block, 'link'), src.hosts)
    const date = parseDate(tag(block, 'pubDate') || tag(block, 'dc:date'))
    if (!title || !link || !date || date.getTime() < since || date.getTime() > Date.now() + 86400_000) continue
    if (!src.aiOnly && !(AI_UPPER.test(title) || AI_WORDS.test(title))) continue
    const tags = [...new Set([...block.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/gi)].map(m => clean(m[1])))]
      .filter(t => t && t.length <= 20).slice(0, 8)
    const item = { title, link, date: date.toISOString(), source: src.name, lang: src.lang }
    if (tags.length) item.tags = tags
    items.push(item)
  }
  return items
}

async function readJson(url, fallback) {
  try { return JSON.parse(await readFile(url, 'utf8')) } catch { return fallback }
}

const since = Date.now() - KEEP_DAYS * 86400_000
const inbox = await readJson(INBOX, { items: [], done: [] })
const archive = await readJson(ARCHIVE, { items: [] })
const results = await Promise.allSettled(sources.map(s => fetchSource(s, since)))
const failed = sources.filter((_, i) => results[i].status === 'rejected').map(s => s.name)
const fresh = results.flatMap(r => (r.status === 'fulfilled' ? r.value : []))

// Already published, or already looked at and dropped by the skill: never back into the inbox.
const handled = new Set([...archive.items.map(i => i.link), ...(inbox.done ?? []).map(d => d.link)])
const handledTitle = new Set(archive.items.map(i => i.title.toLowerCase()))

// Newest copy wins; drop duplicates by link and by title (the same story is often in two feeds).
const byLink = new Map()
for (const it of [...(inbox.items ?? []), ...fresh]) if (!handled.has(it.link)) byLink.set(it.link, it)
const seenTitle = new Set(handledTitle)
const items = [...byLink.values()]
  .filter(it => new Date(it.date).getTime() >= since && sources.some(s => s.name === it.source))
  .sort((a, b) => b.date.localeCompare(a.date))
  .filter(it => { const k = it.title.toLowerCase(); if (seenTitle.has(k)) return false; seenTitle.add(k); return true })
  .slice(0, MAX_ITEMS)
// `done` only has to outlive the feeds' memory, which is shorter than KEEP_DAYS.
const done = (inbox.done ?? []).filter(d => Date.parse(d.at) >= since)

const added = items.filter(it => !(inbox.items ?? []).some(o => o.link === it.link)).length
await writeFile(INBOX, JSON.stringify({ updatedAt: new Date().toISOString(), failed, items, done }, null, 1) + '\n')
console.log(`inbox: ${items.length} waiting, ${added} new, failed: ${failed.join(', ') || 'none'}`)
