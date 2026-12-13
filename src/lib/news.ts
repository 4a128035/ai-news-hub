// Reads the archive that scripts/update-news.mjs refreshes every morning and prepares it for the pages:
// Chinese headlines only, gossip and stock-price items dropped, each tagged with its category.
import archive from '../data/news-archive.json'
import { isShown, topicOf, type NewsTopic } from '../data/news-topics'

interface RawItem { title: string; link: string; date: string; source: string; lang: string }
export interface NewsItem extends RawItem { topic: NewsTopic; day: string }

const data = archive as { items: RawItem[]; failed: string[]; updatedAt: string; keepDays: number; sources: { name: string; lang: string }[] }

export const tz = 'Asia/Taipei'
/** YYYY-MM-DD in Taiwan time. */
export const taipeiDay = (d: string) => new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date(d))

export const news: NewsItem[] = data.items
  .filter(i => i.lang === 'zh' && isShown(i.title))
  .map(i => ({ ...i, topic: topicOf(i.title), day: taipeiDay(i.date) }))
  .sort((a, b) => b.date.localeCompare(a.date))

export const { failed, updatedAt, keepDays, sources } = data

/** Headlines whose title contains any of the given words (case-insensitive), newest first. */
export function newsAbout(words: string[], limit = 6): NewsItem[] {
  if (words.length === 0) return []
  const lower = words.map(w => w.toLowerCase())
  return news.filter(i => lower.some(w => i.title.toLowerCase().includes(w))).slice(0, limit)
}

/** 「12 月 13 日（六）」 for a YYYY-MM-DD day. */
export function dayLabel(day: string): string {
  return new Intl.DateTimeFormat('zh-TW', { timeZone: 'UTC', month: 'long', day: 'numeric', weekday: 'short' }).format(new Date(`${day}T00:00:00Z`))
}
