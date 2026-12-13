import { getCollection, type CollectionEntry } from 'astro:content'
import { url } from './url'

export type Article = CollectionEntry<'articles'>

/** All articles, newest first (ties keep a stable order by id). */
export async function getArticles(): Promise<Article[]> {
  const all = await getCollection('articles')
  return all.sort((a, b) => b.data.published.localeCompare(a.data.published) || a.id.localeCompare(b.id))
}

export const articleUrl = (a: Article) => url(`learn/${a.id}/`)
