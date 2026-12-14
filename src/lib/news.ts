// Reads the archive that the /news skill publishes every evening (scripts/news-publish.mjs) and prepares
// it for the pages. Every headline carries the topic, plain summary and story id the skill gave it after
// reading the article.
import archive from '../data/news-archive.json'
import { topics, type NewsTopic } from '../data/news-topics'
import { termsIn, type Term } from '../data/glossary'

interface RawItem {
  title: string; link: string; date: string; source: string; tags?: string[]
  /** Topic id, one- or two-sentence plain summary, and an id shared by reports of one event. */
  topic: string; summary: string; story: string
  /** When the skill published it, and whether it is one of that evening's 今天必看 (both missing on early items). */
  added?: string; pick?: true
}
export interface NewsItem extends Omit<RawItem, 'topic'> { topic: NewsTopic; day: string }

/** One event: the first headline about it plus the same event as reported elsewhere. */
export interface Story {
  main: NewsItem
  others: NewsItem[]
  /** How many different media reported it; 2 or more is shown as 「N 家媒體報導」 with a flame icon. */
  sourceCount: number
  terms: Term[]
  /** Marked 今天必看 by the skill. */
  pick: boolean
}

const data = archive as { items: RawItem[]; failed: string[]; updatedAt: string; keepDays: number; sources: { name: string }[] }

export const tz = 'Asia/Taipei'
/** YYYY-MM-DD in Taiwan time. */
export const taipeiDay = (d: string) => new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date(d))

const topicById = new Map(topics.map(t => [t.id, t]))

export const news: NewsItem[] = data.items
  .filter(i => topicById.has(i.topic))
  .map(i => ({ ...i, topic: topicById.get(i.topic)!, day: taipeiDay(i.date) }))
  .sort((a, b) => b.date.localeCompare(a.date))

export const { failed, updatedAt, keepDays, sources } = data

// Headlines with the same `story` id are one event.
function buildStories(items: NewsItem[]): Story[] {
  const groups = new Map<string, NewsItem[]>()
  for (const it of items) groups.set(it.story, [...(groups.get(it.story) ?? []), it])
  return [...groups.values()]
    .map(g => {
      const sorted = [...g].sort((a, b) => a.date.localeCompare(b.date)) // first report leads
      const [main, ...rest] = sorted
      // One extra link per other medium; a repost by the same medium adds nothing.
      const others = rest.filter((o, k) => o.source !== main.source && rest.findIndex(x => x.source === o.source) === k)
      return { main, others, sourceCount: 1 + others.length, terms: termsIn(`${main.title} ${main.summary}`), pick: g.some(i => i.pick) }
    })
    .sort((a, b) => b.main.date.localeCompare(a.main.date))
}

export const stories: Story[] = buildStories(news)

/** Stories of one topic, or all of them. */
export const storiesOf = (topicId?: string) => (topicId ? stories.filter(s => s.main.topic.id === topicId) : stories)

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

/** 今天必看: the stories the last /news run marked as must-read; the 大頭條 alone when it marked none. */
export function mustRead(list: Story[]): Story[] {
  const latest = news.reduce((m, i) => (i.added && i.added > m ? i.added : m), '')
  const picked = list.filter(s => s.pick && [s.main, ...s.others].some(i => i.added === latest))
  if (picked.length) return picked
  const lead = featured(list)
  return lead ? [lead] : []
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
