// Reads the archive that the /curate-news skill publishes every evening (scripts/news-publish.mjs) and prepares
// it for the pages. Curated headlines carry the topic, plain summary and story id the skill gave them after
// reading the article. Older headlines from before the skill (no `topic`) fall back to the keyword rules in
// news-topics.ts and title similarity; they leave the archive within 14 days.
import archive from '../data/news-archive.json'
import { isShown, topicOf, topics, type NewsTopic } from '../data/news-topics'
import { termsIn, type Term } from '../data/glossary'

interface RawItem {
  title: string; link: string; date: string; source: string; lang: string; tags?: string[]; hints?: string[]
  /** Set by the skill: topic id, one- or two-sentence plain summary, and an id shared by reports of one event. */
  topic?: string; summary?: string; story?: string
}
export interface NewsItem extends Omit<RawItem, 'topic'> { topic: NewsTopic; day: string }

/** One event: the first headline about it plus the same event as reported elsewhere. */
export interface Story {
  main: NewsItem
  others: NewsItem[]
  /** How many different media reported it; 2 or more is shown as 「N 家媒體報導」 with a flame icon. */
  sourceCount: number
  terms: Term[]
}

const data = archive as { items: RawItem[]; failed: string[]; updatedAt: string; keepDays: number; sources: { name: string; lang: string }[] }

export const tz = 'Asia/Taipei'
/** YYYY-MM-DD in Taiwan time. */
export const taipeiDay = (d: string) => new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date(d))

const topicById = new Map(topics.map(t => [t.id, t]))
const curatedTopic = (i: RawItem) => (i.topic ? topicById.get(i.topic) : undefined)

export const news: NewsItem[] = data.items
  .filter(i => i.lang === 'zh' && (i.topic ? !curatedTopic(i)?.hidden : isShown(i)))
  .map(i => ({ ...i, topic: curatedTopic(i) ?? topicOf(i), day: taipeiDay(i.date) }))
  .sort((a, b) => b.date.localeCompare(a.date))

export const { failed, updatedAt, keepDays, sources } = data

// ── Same-event detection ──────────────────────────────────────────
// Curated headlines say which event they belong to (`story`); this guesswork is only for older ones.
// Titles become sets of Latin words, numbers and Chinese character pairs; words that appear in many
// headlines (「AI」「推出」) count for little. Two headlines within MAX_GAP_H hours are the same event when
// their shared weight reaches the threshold: a lower bar across media (they word the same news
// differently) than within one medium (where only reposts such as iThome's 資安日報 digest should merge).
// Thresholds were tuned by reading every pair the archive produced.
const MAX_GAP_H = 48
const CROSS_SOURCE = 0.26
const SAME_SOURCE = 0.7

function tokens(title: string): Set<string> {
  const s = new Set<string>()
  const low = title.toLowerCase()
  for (const w of low.match(/[a-z][a-z0-9.+-]*|\d+(?:\.\d+)?/g) ?? []) if (w.length >= 2) s.add(w)
  for (const run of low.split(/[^一-鿿]+/)) for (let i = 0; i + 1 < run.length; i++) s.add(run.slice(i, i + 2))
  return s
}

function buildStories(items: NewsItem[]): Story[] {
  const toks = items.map(i => tokens(i.title))
  const df = new Map<string, number>()
  for (const s of toks) for (const w of s) df.set(w, (df.get(w) ?? 0) + 1)
  const idf = (w: string) => Math.log(items.length / (df.get(w) ?? 1))
  const weight = toks.map(s => [...s].reduce((n, w) => n + idf(w), 0))
  const time = items.map(i => Date.parse(i.date))

  const parent = items.map((_, i) => i)
  const root = (i: number): number => (parent[i] === i ? i : (parent[i] = root(parent[i])))
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i].story, b = items[j].story
      if (a && b) { if (a === b) parent[root(j)] = root(i); continue }
      if (Math.abs(time[i] - time[j]) > MAX_GAP_H * 3600e3) continue
      let shared = 0
      for (const w of toks[i]) if (toks[j].has(w)) shared += idf(w)
      const sim = shared / Math.min(weight[i], weight[j])
      if (sim >= (items[i].source === items[j].source ? SAME_SOURCE : CROSS_SOURCE)) parent[root(j)] = root(i)
    }
  }

  const groups = new Map<number, NewsItem[]>()
  items.forEach((it, i) => { const r = root(i); groups.set(r, [...(groups.get(r) ?? []), it]) })
  return [...groups.values()]
    .map(g => {
      const sorted = [...g].sort((a, b) => a.date.localeCompare(b.date)) // first report leads
      const [main, ...rest] = sorted
      // One extra link per other medium; a repost by the same medium adds nothing.
      const others = rest.filter((o, k) => o.source !== main.source && rest.findIndex(x => x.source === o.source) === k)
      return { main, others, sourceCount: 1 + others.length, terms: termsIn(`${main.title} ${main.summary ?? ''}`) }
    })
    .sort((a, b) => b.main.date.localeCompare(a.main.date))
}

export const stories: Story[] = buildStories(news)

/** Stories of one topic, or all of them. */
export const storiesOf = (topicId?: string) => (topicId ? stories.filter(s => s.main.topic.id === topicId) : stories)

/** Visible topics, in menu order. */
export const shownTopics = topics.filter(t => !t.hidden)

// 「今日」 means the 24 hours before the newest headline, not the calendar day: news is published in the
// evening, so the calendar day would be nearly empty every morning, and a skipped evening would empty it too.
const newest = news.length ? Date.parse(news[0].date) : Date.now()
export const recentSince = newest - 24 * 3600e3
export const isRecent = (s: Story) => Date.parse(s.main.date) > recentSince

/** The 大頭條: within the last 48 hours, the most widely reported story (newest on a tie). */
export function featured(list: Story[]): Story | undefined {
  const since = newest - 48 * 3600e3
  return [...list]
    .filter(s => Date.parse(s.main.date) > since)
    .sort((a, b) => b.sourceCount - a.sourceCount || b.main.date.localeCompare(a.main.date))[0] ?? list[0]
}

/** 熱門新聞: stories several media reported in the last 7 days, newest first. */
export function hot(list: Story[], n = 6): Story[] {
  const since = newest - 7 * 24 * 3600e3
  return list.filter(s => s.sourceCount > 1 && Date.parse(s.main.date) > since).slice(0, n)
}

/** Stories grouped by Taiwan calendar day, newest day first. */
export function byDay(list: Story[]): { day: string; list: Story[] }[] {
  const days: { day: string; list: Story[] }[] = []
  for (const s of list) {
    const last = days[days.length - 1]
    if (last?.day === s.main.day) last.list.push(s); else days.push({ day: s.main.day, list: [s] })
  }
  return days
}

/** 「12 月 13 日（六）」 for a YYYY-MM-DD day. */
export function dayLabel(day: string): string {
  return new Intl.DateTimeFormat('zh-TW', { timeZone: 'UTC', month: 'long', day: 'numeric', weekday: 'short' }).format(new Date(`${day}T00:00:00Z`))
}
