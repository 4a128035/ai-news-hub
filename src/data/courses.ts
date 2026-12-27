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
    upcoming: []
  },
  {
    id: 'website',
    title: '網站架設筆記',
    description: '架網站時實際做過的事，用生活比喻說明每一步在做什麼、為什麼要做。',
    audience: '做過簡單網站的初學者',
    total: 1,
    upcoming: []
  }
]
