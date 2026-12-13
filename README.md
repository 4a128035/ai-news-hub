# AI 新知站

每天自動整理的中文 AI 新聞，加上用生活比喻、圖解和互動小實驗講懂 AI 新技術的白話文章。

🌐 網站：https://4a128035.github.io/ai-news-hub/

## 網站內容

| 頁面 | 內容 | 更新方式 |
|---|---|---|
| AI 新聞 `/news/` | 每日新聞（依 6 個主題篩選，保留 30 天） | 每天早上自動抓取 |
| 新技術 `/learn/` | 一篇講一個 AI 技術，文末自動列出相關新聞 | 手動新增 |
| 更新紀錄 `/updates/` | 新文章、內容修改、網站功能 | 每次內容變更時手動新增 |

## 技術

Astro 7・Tailwind CSS 4・Vue 3（互動元件）・MDX（文章）・GitHub Actions → GitHub Pages

## 本機開發

需要 Node.js 22 以上。

```bash
npm install
npm run dev       # 本機預覽，存檔即時更新（注意：CSP 只在 build 後生效）
npm run build     # 建置正式版到 dist/
npm run preview   # 預覽建置結果（含 CSP）
```

推送到 `main` 後，GitHub Actions 會先跑 `npm audit`，通過才建置並部署。每天早上 6 點（台灣時間）另外執行 `scripts/update-news.mjs` 抓新聞，有變動就自動 commit 再部署，所以本機修改前請先 `git pull`。

## 常見維護

- **新聞分類規則**：`src/data/news-topics.ts`。依序比對標題關鍵字，第一個符合的分類勝出；`NOISE` 列出不收錄的股價與八卦字詞；標 `hidden: true` 的分類（晶片與算力、產業與公司、研究與應用、社會與生活、其他）只用來排除新聞，不會顯示；分不進任何分類的新聞也不顯示。封存檔保留所有 AI 標題，改規則後舊新聞會重新分類。
- **新聞來源**：`scripts/update-news.mjs` 的 `sources`。
- **更新紀錄**：`src/data/updates.ts`，新增或修改文章時記得加一筆（`articles` 會帶出文章的「新文章／已更新」標籤）。

## 新增新技術文章

1. 在 `src/content/articles/` 新增 `.mdx`，檔名就是網址，frontmatter 欄位見 `src/content.config.ts`
   - `tag`：卡片上的短標籤，例如「AI 代理」「模型」
   - `keywords`：標題含這些字的新聞會列在文末「相關新聞」
2. 可用元件（在 MDX 內 import）：
   - `<Callout type="analogy|key|trap|note">`：生活比喻／重點／容易搞混／補充
   - `<Misconception claim="…">`：可點開的常見誤區
   - `<DecisionTree client:visible tree={…} />`：互動判斷流程
   - `<SortGame client:visible … />`：分類小遊戲
   - 各篇專用的互動實驗：`RagLab`、`McpFlow`、`ReactLab`、`LoraLab`
3. 在 `src/data/updates.ts` 加一筆 `type: 'new'` 的紀錄。

範例見 `src/content/articles/rag.mdx`。

## 授權

文章內容採用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hant)。新聞只列出標題與原文連結，內容版權屬於各媒體。
