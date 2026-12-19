// 課程系列. Lesson files live in src/content/lessons/<series id>/lesson-NN.html (see lib/lessons.ts).
// `total` is how many lessons the series will have, `upcoming` names the ones not written yet.

export interface Course {
  id: string
  title: string
  description: string
  audience: string
  total: number
  upcoming: { lesson: number; title: string }[]
}

export const courses: Course[] = [
  {
    id: 'ai-agent',
    title: 'AI 代理入門',
    description: '用白話和生活比喻，搞懂 AI 代理、MCP 與 Skills 是什麼、怎麼運作、怎麼安全地用。',
    audience: '完全沒有技術背景的人',
    total: 5,
    upcoming: [{ lesson: 3, title: 'MCP' }]
  }
]
