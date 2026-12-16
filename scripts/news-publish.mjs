// Last step of the /news skill: apply the skill's decisions in .news-work/decisions.json.
// Kept headlines move from src/data/news-inbox.json into src/data/news-archive.json with their topic, plain
// summary, story id, the time of this run (`added`) and, for up to MAX_PICKS stories, `pick` (今天必看 on the home
// page); dropped ones only leave the inbox (and are remembered, so the collector never re-adds
// them). News older than KEEP_DAYS leaves the site. Headlines without a decision stay in the inbox for next time.
// Every decision is checked first: if any is wrong, nothing is written and the problems are listed.
// decisions.json: [{ "n": 3, "keep": true, "topic": "agent", "summary": "…", "story": "openai-gpt-6-3", "pick": true },
//                  { "n": 4, "keep": false, "reason": "股價新聞" }, …]   (n as in .news-work/pending.json)
// Usage: node scripts/news-publish.mjs [--check]   (--check: validate only, write nothing)
import { readFile, writeFile } from 'node:fs/promises'
import { sources, KEEP_DAYS } from './news-sources.mjs'
import { topics } from '../src/data/news-topics.ts'

const root = new URL('../', import.meta.url)
const INBOX = new URL('src/data/news-inbox.json', root)
const ARCHIVE = new URL('src/data/news-archive.json', root)
const checkOnly = process.argv.includes('--check')

/** Summaries are meant to be about 60 characters; a little over is allowed, much over is a mistake. */
const MAX_SUMMARY = 70
/** Readers have a few minutes a day: at most this many new events per day (reports of one event count once;
 *  a follow-up to an event already on the site does not count), and at most MAX_PICKS of them are 今天必看.
 *  After skipped evenings the limit adds up, one day's worth per day since the last run, at most MAX_DAYS. */
const PER_DAY = 8
const MAX_DAYS = 3
const MAX_PICKS = 3
const read = async url => JSON.parse(await readFile(url, 'utf8'))

const inbox = await read(INBOX)
const archive = await read(ARCHIVE)
const pending = await read(new URL('.news-work/pending.json', root))
const decisions = await read(new URL('.news-work/decisions.json', root))
const visible = new Map(topics.map(t => [t.id, t.name]))

const errors = []
const byN = new Map(pending.map(p => [p.n, p]))
const seen = new Set()
for (const d of decisions) {
  const p = byN.get(d.n)
  const at = `第 ${d.n} 則`
  if (!p) { errors.push(`${at}：pending.json 裡沒有這一則`); continue }
  if (seen.has(d.n)) errors.push(`${at}：重複出現`)
  seen.add(d.n)
  if (!inbox.items.some(i => i.link === p.link)) errors.push(`${at}：已經不在待整理清單（可能處理過了）`)
  if (typeof d.keep !== 'boolean') { errors.push(`${at}：keep 要是 true 或 false`); continue }
  if (!d.keep) continue
  if (!visible.has(d.topic)) errors.push(`${at}：topic「${d.topic}」不是六個主題之一（${[...visible.keys()].join('、')}）`)
  const len = Array.from(d.summary ?? '').length
  if (!d.summary || /\n/.test(d.summary)) errors.push(`${at}：缺少一行的白話摘要`)
  else if (len > MAX_SUMMARY) errors.push(`${at}：摘要 ${len} 字，超過 ${MAX_SUMMARY} 字`)
  if (!/^[a-z0-9][a-z0-9-]{2,59}$/.test(d.story ?? '')) errors.push(`${at}：story 要是 3～60 個小寫英數字和連字號`)
  if (d.pick !== undefined && d.pick !== true) errors.push(`${at}：pick 只能是 true 或不寫`)
}
const lastRun = archive.items.reduce((m, i) => (i.added && i.added > m ? i.added : m), '')
const days = lastRun ? Math.min(MAX_DAYS, Math.max(1, Math.round((Date.now() - Date.parse(lastRun)) / 86400_000))) : 1
const MAX_NEW_STORIES = PER_DAY * days
const keptDecisions = decisions.filter(d => d.keep === true)
const onSite = new Set(archive.items.map(i => i.story))
const newStories = new Set(keptDecisions.map(d => d.story).filter(s => !onSite.has(s)))
const picks = new Set(keptDecisions.filter(d => d.pick).map(d => d.story))
if (newStories.size > MAX_NEW_STORIES) errors.push(`新事件有 ${newStories.size} 件，超過上限 ${MAX_NEW_STORIES} 件（${days} 天份）`)
if (picks.size > MAX_PICKS) errors.push(`今天必看有 ${picks.size} 件，超過 ${MAX_PICKS} 件`)
if (newStories.size > 0 && picks.size === 0) errors.push('沒有標任何「今天必看」（pick: true）')
if (errors.length) {
  console.error(`有 ${errors.length} 個問題，沒有寫入任何檔案：\n- ${errors.join('\n- ')}`)
  process.exit(1)
}

const now = new Date().toISOString()
const since = Date.now() - KEEP_DAYS * 86400_000
const decided = decisions.map(d => ({ d, p: byN.get(d.n) }))
const kept = decided.filter(x => x.d.keep).map(({ d, p }) => {
  const item = inbox.items.find(i => i.link === p.link)
  return { ...item, topic: d.topic, summary: d.summary.trim(), story: d.story, added: now, ...(picks.has(d.story) && { pick: true }) }
})
const decidedLinks = new Set(decided.map(x => x.p.link))

const archiveItems = [...archive.items.filter(i => !decidedLinks.has(i.link)), ...kept]
  .filter(i => Date.parse(i.date) >= since)
  .sort((a, b) => b.date.localeCompare(a.date))
const removedOld = archive.items.length + kept.length - archiveItems.length
const inboxItems = inbox.items.filter(i => !decidedLinks.has(i.link))

const count = new Map()
for (const k of kept) count.set(k.topic, (count.get(k.topic) ?? 0) + 1)
console.log(`${checkOnly ? '【只檢查，未寫入】' : ''}上架 ${kept.length} 則，淘汰 ${decided.length - kept.length} 則，仍待整理 ${inboxItems.length} 則，移除超過 ${KEEP_DAYS} 天的舊新聞 ${removedOld} 則`)
for (const [id, name] of visible) if (count.get(id)) console.log(`  ${name}：${count.get(id)} 則`)
console.log(`  新事件 ${newStories.size} 件（上限 ${MAX_NEW_STORIES}，${days} 天份），今天必看：${[...picks].join('、') || '無'}`)
if (checkOnly) process.exit(0)

await writeFile(ARCHIVE, JSON.stringify({
  updatedAt: now,
  keepDays: KEEP_DAYS,
  failed: inbox.failed ?? [],
  sources: sources.map(({ name }) => ({ name })),
  items: archiveItems
}, null, 1) + '\n')
await writeFile(INBOX, JSON.stringify({
  ...inbox,
  items: inboxItems,
  done: [...(inbox.done ?? []), ...decided.map(x => ({ link: x.p.link, at: now }))]
}, null, 1) + '\n')
