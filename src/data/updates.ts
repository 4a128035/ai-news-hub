// 更新紀錄: every content change readers should know about, newest first.
// `articles` lists article ids (the .mdx file name in src/content/articles/). They drive the 「新文章／已更新」
// labels and each article's 「更新於」 date. Labels disappear BADGE_DAYS after the entry date.

export type UpdateType = 'new' | 'update' | 'fix' | 'site'
export interface Update { date: string; type: UpdateType; title: string; detail: string; articles?: string[] }

export const BADGE_DAYS = 30

export const typeLabel: Record<UpdateType, { text: string; emoji: string; cls: string }> = {
  new: { text: '新文章', emoji: '🆕', cls: 'bg-info-soft text-info' },
  update: { text: '內容更新', emoji: '🔄', cls: 'bg-ok-soft text-ok' },
  fix: { text: '修正', emoji: '🔧', cls: 'bg-warn-soft text-warn' },
  site: { text: '網站功能', emoji: '✨', cls: 'bg-surface-2 text-ink-2' }
}

export const updates: Update[] = [
  {
    date: '2026-12-13', type: 'site', title: 'AI 新聞分類調整',
    detail: '新聞聚焦在六個主題：法規與政策、資安與風險、AI 代理、生成式影音、AI 裝置（新增）、模型與產品；晶片算力、產業財經、學術研究、社會議題和無法分類的新聞不再收錄。'
  },
  {
    date: '2026-12-13', type: 'new', title: '第一批新技術文章上線',
    detail: 'AI 代理、MCP、RAG、推理模型、微調與 LoRA，每篇都附互動小實驗，文末列出最近的相關新聞。',
    articles: ['ai-agent', 'mcp', 'rag', 'reasoning-models', 'fine-tuning-lora']
  },
  {
    date: '2026-12-13', type: 'site', title: '網站改版為「AI 新知站」',
    detail: '網站改以 AI 新聞為主：每日新聞改收所有 AI 新聞，可依九個主題篩選；新增「新技術」專區，一篇講懂一個 AI 新技術。'
  }
]

const DAY = 86400_000

/** Newest entry that mentions this article, or undefined. */
export function lastChange(articleId: string) {
  return updates.filter(u => u.articles?.includes(articleId)).sort((a, b) => b.date.localeCompare(a.date))[0]
}

/** 「新文章」or「已更新」 while the latest change is under BADGE_DAYS old. */
export function articleBadge(articleId: string, now = new Date()): { kind: 'new' | 'updated'; update: Update } | null {
  const u = lastChange(articleId)
  if (!u) return null
  if (now.getTime() - new Date(`${u.date}T00:00:00+08:00`).getTime() > BADGE_DAYS * DAY) return null
  return { kind: u.type === 'new' ? 'new' : 'updated', update: u }
}

export const fmtDate = (d: string) => d.replaceAll('-', '/')
