import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

// 新技術 articles: one AI technology per page, explained for beginners.
const articles = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    emoji: z.string(),
    tag: z.string(),                                         // short label shown on cards, e.g. 「AI 代理」
    published: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    minutes: z.number(),
    // Headlines whose title contains any of these words are listed as 相關新聞 under the article.
    keywords: z.array(z.string()).default([])
  })
})

export const collections = { articles }
