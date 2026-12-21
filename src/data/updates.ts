// 更新紀錄: every change readers should know about, newest first. Daily news refreshes are not listed.

export type UpdateType = 'new' | 'update' | 'fix' | 'site'
export interface Update { date: string; type: UpdateType; title: string; detail: string }

// Each type's icon in Icon.astro has the type's own name.
export const typeLabel: Record<UpdateType, { text: string; cls: string }> = {
  new: { text: '新文章', cls: 'bg-info-soft text-info' },
  update: { text: '內容更新', cls: 'bg-ok-soft text-ok' },
  fix: { text: '修正', cls: 'bg-warn-soft text-warn' },
  site: { text: '網站功能', cls: 'bg-surface-2 text-ink-2' }
}

export const updates: Update[] = [
  {
    date: '2026-12-21', type: 'new', title: '新增課程：《AI 代理入門》第 4 課〈Skills：給 AI 一本「工作手冊」〉',
    detail: '用公司 SOP 手冊的比喻說明 Skill 是什麼、和 MCP 有什麼不同，教你怎麼寫好一本手冊，以及安裝別人做的 Skill 前要先檢查什麼。'
  },
  {
    date: '2026-12-20', type: 'new', title: '新增課程：《AI 代理入門》第 3 課〈MCP：AI 的「萬用插座」〉',
    detail: '用充電線的比喻說明 MCP 是什麼，並教你怎麼判斷連接器安不安全、接上之後用兩層權限保護自己。'
  },
  {
    date: '2026-12-19', type: 'new', title: '新增「課程」：AI 代理入門系列上線',
    detail: '網站多了「課程」欄位，用白話和生活比喻一課一課講 AI。第一個系列是「AI 代理入門」，目前有兩課：AI 只會寫字，它怎麼幫你做事？AI 代理是怎麼自己做事的？內容是作者自己學習時整理的筆記，之後會陸續新增課程，課程不連到新聞，也不會每天更新。'
  },
  {
    date: '2026-12-14', type: 'site', title: '首頁改成「今天必看」，每天最多 8 件新聞',
    detail: '新聞太多看不完，所以每天只挑最重要的 8 件上架，優先選會影響一般人生活、權益和安全的新聞。首頁最上面先列出當天最值得知道的 1～3 件「今天必看」，其他新聞依日期收起來，想看再按一下展開。'
  },
  {
    date: '2026-12-13', type: 'site', title: '新增兩個新聞來源：T客邦、電腦王阿達',
    detail: '新聞來源從三家增加到五家，新加入的 T客邦 和 電腦王阿達 都沒有拒絕 AI 讀取，消費性 AI 產品、AI 代理和 AI 裝置（手機、眼鏡等）的新聞會更多。'
  },
  {
    date: '2026-12-13', type: 'site', title: '尊重媒體對 AI 的使用意願',
    detail: 'TechNews 科技新報和 INSIDE 的網站設定表明不希望被 AI 讀取，所以這兩家的新聞不再下載文章網頁，只用媒體自己在 RSS 提供的內容來分類和寫摘要；收集新聞的程式也會如實表明自己的身分。「關於」頁新增聯絡方式：媒體不希望被收錄的話，可以到 GitHub 留言，會立即移除。'
  },
  {
    date: '2026-12-13', type: 'site', title: '改版前未經挑選的舊新聞全部下架',
    detail: '原本預計讓改版前的舊新聞在 14 天內慢慢下架，現在改成一次全部移除。網站上只留下 AI 讀過原文、挑選並寫好白話摘要的新聞，所以這幾天新聞會比較少，之後每天晚上會陸續增加。'
  },
  {
    date: '2026-12-13', type: 'site', title: '新聞改由 AI 讀過原文後分類，並加上白話摘要',
    detail: '新聞不再只靠標題關鍵字分類：每天晚上由 AI 讀過每則新聞的原文，判斷要不要收錄、屬於哪個主題，並寫一到兩句白話摘要，確認後才上架。每則新聞下方會顯示摘要，想看完整內容請點標題進入原文。新聞改為保留 14 天。改版前的舊新聞沒有摘要，14 天內會陸續下架。'
  },
  {
    date: '2026-12-13', type: 'site', title: '新聞卡片的火焰與書本圖示換新',
    detail: '新聞上「幾家媒體報導」的火焰標記，以及名詞「是什麼？」按鈕和名詞小卡上的書本，都從表情符號換成未來科技風的線條圖示。'
  },
  {
    date: '2026-12-13', type: 'site', title: '「關於」與「更新紀錄」換上新圖示',
    detail: '這兩頁的表情符號也換成和主題相同的未來科技風線條圖示，整個網站的圖示風格統一。'
  },
  {
    date: '2026-12-13', type: 'site', title: '整個網站改成未來科技風',
    detail: '預設改成深色模式：深藍黑底、霓虹青與洋紅配色，背景有淡淡的網格與光暈；上方選單列改成半透明深色玻璃，底部一條霓虹漸層線；卡片滑過會發光，英文與數字改用較有科技感的字型。想要淺色的話，按右上角的切換按鈕即可，網站會記住你的選擇。'
  },
  {
    date: '2026-12-13', type: 'site', title: '新的網站圖示與主題圖示',
    detail: '網站圖示改成「Ai」字樣，i 上面的點是一顆星芒，縮小在瀏覽器分頁上也看得清楚；六個主題的表情符號換成同一風格的線條圖示，走未來科技風（天秤、盾牌鎖頭、機器人、取景框、手機晶片、AI 晶片）；新聞卡片封面改成深色面板，配上霓虹發光的圖示、網格和科幻感的角框。'
  },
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
