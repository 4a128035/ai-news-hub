// The site's six news topics, in menu order. The /curate-news skill files each headline under one of these ids
// after reading the article (scripts/news-publish.mjs only accepts these ids).

export interface NewsTopic {
  id: string
  name: string
  /** One plain sentence for readers without an IT background. */
  plain: string
}

export const topics: NewsTopic[] = [
  { id: 'law', name: '法規與政策', plain: '政府和法律怎麼管 AI：新法案、著作權、個資規定，以及各國的 AI 政策。' },
  { id: 'risk', name: '資安與風險', plain: 'AI 帶來的安全問題：駭客攻擊、詐騙、深偽假影片，以及 AI 本身會不會失控。' },
  { id: 'agent', name: 'AI 代理', plain: '不只會聊天、還會自己動手幫你辦事的 AI，例如自動操作電腦、比價、訂票。' },
  { id: 'gen', name: '生成式影音', plain: '用 AI 產生圖片、影片、聲音和音樂，以及這些作品引發的討論。' },
  { id: 'device', name: 'AI 裝置', plain: '內建 AI 的日常用品：手機、眼鏡、耳機、汽車、玩具。' },
  { id: 'model', name: '模型與產品', plain: 'ChatGPT、Gemini、Claude 這類 AI 本身推出的新版本與新功能。' }
]
