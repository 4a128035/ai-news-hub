# AI 新知站

每天自動整理的中文 AI 新聞，依六個主題分類，看不懂的名詞有白話解說，不是資訊背景也看得懂。

🌐 網站：https://4a128035.github.io/ai-news-hub/

## 網站內容

| 頁面 | 內容 |
|---|---|
| 首頁 `/` | 全部新聞：大頭條、最新新聞卡片、每日新聞；側欄有今日重點、熱門新聞、主題導覽 |
| 主題頁 `/topic/<id>/` | 單一主題的新聞與白話說明（主題選單在每頁最上方） |
| 更新紀錄 `/updates/` | 網站內容修改與新功能 |
| 關於 `/about/` | 網站說明 |

`/news/` 是舊網址，會自動轉到首頁（`?t=<id>` 轉到對應主題頁）。

## 技術

Astro 7・Tailwind CSS 4・GitHub Actions → GitHub Pages

## 本機開發

需要 Node.js 22 以上。

```bash
npm install
npm run dev       # 本機預覽，存檔即時更新（注意：CSP 只在 build 後生效）
npm run build     # 建置正式版到 dist/
npm run preview   # 預覽建置結果（含 CSP）
```

抓新聞的腳本會匯入 `src/data/news-topics.ts`，需要 Node 22.18 以上（內建 TypeScript 型別移除），GitHub Actions 用 Node 24。

推送到 `main` 後，GitHub Actions 會先跑 `npm audit`，通過才建置並部署。每天早上 6 點（台灣時間）另外執行 `scripts/update-news.mjs` 抓新聞，有變動就自動 commit 再部署，所以本機修改前請先 `git pull`。

## 常見維護

- **新聞分類規則**：`src/data/news-topics.ts`。計分制：標題對到某分類的關鍵字 +3、媒體自己的標籤對到 +3（「AI 模型」「ChatGPT」這類通用標籤不算）、RSS 摘要裡每個關鍵字 +1，最高分勝出，同分時依清單順序。摘要有版權，所以封存檔只存摘要裡比對到的關鍵字（`hints`）和媒體標籤（`tags`），不存摘要本身；只有標題的舊新聞就等於依序比對標題。`NOISE` 列出不收錄的股價與八卦字詞；標 `hidden: true` 的分類（晶片與算力、產業與公司、研究與應用、社會與生活、其他）只用來排除新聞，不會顯示，分不進任何分類的新聞也不顯示。每個主題的 `plain` 是給非資訊背景讀者的一句話說明。封存檔保留所有 AI 標題，改規則後舊新聞會重新分類。
- **名詞小卡**：`src/data/glossary.ts`。標題符合 `match` 的名詞會出現「📖 是什麼？」按鈕（每則最多 2 個，依清單順序），點開是瀏覽器原生 popover，不需要 JavaScript。
- **多家媒體報導（🔥）**：`src/lib/news.ts` 用標題相似度把 48 小時內同一事件的報導合併成一則，門檻 `CROSS_SOURCE`／`SAME_SOURCE` 是看過整份封存檔的配對結果調出來的。大頭條是 48 小時內最多家媒體報導的新聞；側欄「熱門新聞」列出近 7 天多家報導的新聞。
- **主題顏色**：`src/styles/global.css` 的 `.t-<id>`（淺色／深色各一組）。媒體照片有版權，所以卡片封面用主題色塊加圖示。
- **新聞來源**：`scripts/update-news.mjs` 的 `sources`。
- **更新紀錄**：`src/data/updates.ts`，網站內容或功能變更時記得加一筆。

## 授權

本站自行撰寫的內容（主題說明、名詞小卡）採用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hant)。新聞只列出標題與原文連結，內容版權屬於各媒體。
