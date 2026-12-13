// 更新紀錄: every change readers should know about, newest first. Daily news refreshes are not listed.

export type UpdateType = 'new' | 'update' | 'fix' | 'site'
export interface Update { date: string; type: UpdateType; title: string; detail: string }

export const typeLabel: Record<UpdateType, { text: string; emoji: string; cls: string }> = {
  new: { text: '新文章', emoji: '🆕', cls: 'bg-info-soft text-info' },
  update: { text: '內容更新', emoji: '🔄', cls: 'bg-ok-soft text-ok' },
  fix: { text: '修正', emoji: '🔧', cls: 'bg-warn-soft text-warn' },
  site: { text: '網站功能', emoji: '✨', cls: 'bg-surface-2 text-ink-2' }
}

export const updates: Update[] = [
  {
    date: '2026-12-13', type: 'fix', title: '新聞分類更準確',
    detail: '分類不再只看標題：也會參考新聞摘要裡的關鍵字和媒體自己標的分類，標題看不出主題的新聞比較不會分錯（例如資安新聞被分到產品、投資新聞被分到法規）。'
  },
  {
    date: '2026-12-13', type: 'site', title: '新聞版面改版',
    detail: '參考科技新聞網站重新設計：六個主題放在最上方的彩色選單列，每個主題有自己的頁面、顏色和白話說明；首頁有大頭條、最新新聞卡片、今日重點和熱門新聞（多家媒體都報導的 🔥 新聞），標題裡的專有名詞可以點「📖 是什麼？」看白話解說。「新技術」文章區暫時下架，之後以新樣式重新推出。'
  },
  {
    date: '2026-12-13', type: 'site', title: 'AI 新聞分類調整',
    detail: '新聞聚焦在六個主題：法規與政策、資安與風險、AI 代理、生成式影音、AI 裝置（新增）、模型與產品；晶片算力、產業財經、學術研究、社會議題和無法分類的新聞不再收錄。'
  },
  {
    date: '2026-12-13', type: 'new', title: '第一批新技術文章上線',
    detail: 'AI 代理、MCP、RAG、推理模型、微調與 LoRA，每篇都附互動小實驗，文末列出最近的相關新聞。'
  },
  {
    date: '2026-12-13', type: 'site', title: '網站改版為「AI 新知站」',
    detail: '網站改以 AI 新聞為主：每日新聞改收所有 AI 新聞，可依九個主題篩選；新增「新技術」專區，一篇講懂一個 AI 新技術。'
  }
]

export const fmtDate = (d: string) => d.replaceAll('-', '/')
