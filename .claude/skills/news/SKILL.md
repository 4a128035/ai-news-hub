---
name: news
description: 每天晚上整理並上架 AI 新聞：讀待整理清單裡每則新聞的原文（Haiku），判斷要不要收、分到哪個主題、寫白話摘要（Sonnet），使用者確認後推送上架。只在使用者輸入 /news 時執行。
model: sonnet
disable-model-invocation: true
---

# 整理新聞（/news）

把 `src/data/news-inbox.json`（GitHub 每天 06:00、17:00 自動收集的「待整理」標題）整理成網站上的新聞。
這個 skill 用 Sonnet 執行（上面的 `model: sonnet`）；讀原文的工作交給 Haiku 子代理，以節省 Pro 方案的額度。

**全程規則**
- 給使用者看的文字一律用繁體中文。
- 原文只在 `.news-work/` 裡讀（已列在 .gitignore），**絕不**把原文句子寫進 repo 或摘要。
- 額度用完或任何步驟出錯就停下來，用中文說明停在哪一步。第 6 步之前什麼都沒寫入，下次重跑即可。不要建議使用者開啟 usage credits（額外付費）。
- 推送前一定要等使用者確認。

## 1. 準備

```
git status --porcelain
git pull --rebase
node scripts/news-fetch.mjs
```

- 工作區有未 commit 的修改：先停下來問使用者怎麼處理，不要自己丟掉。
- `news-fetch.mjs` 會把每則的內容存到 `.news-work/articles/N.txt`，並列出每一則（編號、媒體、標題）。
  - iThome、T客邦、電腦王阿達：下載文章網頁的原文。
  - TechNews、INSIDE：這兩家的 robots.txt 拒絕 AI 爬蟲，所以**不下載網頁**，只用媒體自己在 RSS 提供的內容，清單上標 `[RSS]`。RSS 內容可能很短（TechNews 每則只有開頭約 50 字），判斷時要考慮資訊可能不完整。
  - 兩種都拿不到的標 `[原文失敗]`。
  - **不要**為了讀到完整內容而另外去抓 TechNews、INSIDE 的網頁（包括用 WebFetch）。
- 待整理 0 則：告訴使用者「今天沒有新的新聞要整理」，結束。

## 2. 標題初篩（只看標題，不花額度讀原文）

看 `news-fetch.mjs` 印出的清單，把**一看就確定**不收的標成淘汰（見第 4 步「不收」）。拿不準的一律留到下一步讀原文。

同一件事有好幾家媒體報導時，只挑一則內容最完整的送去讀（優先選有網頁原文的 iThome、T客邦、電腦王阿達），其他幾則之後直接沿用它的判斷。

## 3. Haiku 讀原文

把要讀的編號每 8 則分成一組，**同一則訊息裡**平行呼叫 Agent 工具，每組一個：
`model: "haiku"`、`subagent_type: "general-purpose"`，prompt 用下面的範本（換掉檔案清單）：

> 你是新聞閱讀助手。用 Read 工具讀下列檔案（每個檔案是一則中文科技新聞）：
> .news-work/articles/3.txt、.news-work/articles/5.txt、…
> 每則用你自己的話寫重點筆記，不要照抄原文句子。只回傳一個 JSON 陣列，不要其他文字：
> [{"n": 檔名的數字, "facts": "誰、做了什麼、何時、數字或結果（150 字內）", "ai": "這件事跟 AI 的關係（30 字內）；跟 AI 無關就寫「無關」", "kind": "法規/資安/代理/影音/裝置/模型產品/晶片算力/財經公司/研究/社會/其他 擇一"}]

讀不到原文的（`[原文失敗]`）不送 Haiku，只用標題和 `pending.json` 裡的媒體標籤（tags）判斷。

## 4. Sonnet 判斷（你自己做）

依據 Haiku 的筆記決定每一則的結果。**待整理的每一則都要有決定**。

### 收：六個主題，topic 只能用這六個 id

| id | 主題 | 收什麼 |
|---|---|---|
| `law` | 法規與政策 | 政府和法律怎麼管 AI：法案、著作權、個資、各國 AI 政策、訴訟判決 |
| `risk` | 資安與風險 | AI 帶來的安全問題：駭客利用 AI、詐騙、深偽、AI 產品的漏洞、AI 失控與安全研究 |
| `agent` | AI 代理 | 會自己動手辦事的 AI：自動操作電腦／瀏覽器、代理平台、MCP 等代理工具 |
| `gen` | 生成式影音 | AI 產生的圖片、影片、聲音、音樂，以及相關爭議 |
| `device` | AI 裝置 | 內建 AI 的日常用品：手機、眼鏡、耳機、汽車、玩具、PC |
| `model` | 模型與產品 | ChatGPT、Gemini、Claude 這類 AI 本身的新版本、新功能、新服務 |

一則同時符合好幾個時，選**這則新聞最主要在講的事**。例如「駭客利用 AI 代理攻擊」→ `risk`，「歐盟要求 AI 影片加標示」→ `law`。

### 不收（keep: false）

- 跟 AI 只是沾邊：標題有 AI，但內容主要在講別的事。
- 股價、財報、投資、募資、人事異動、八卦。
- 網站沒有的主題：晶片與算力、資料中心、產業財經、學術研究、職場與教育。**例外**：核心其實是上面六個主題之一，例如「政府立法管資料中心用電」→ `law`。
- 活動宣傳、徵才、廣告、贊助內容。
- 讀不到原文、標題也看不出在講什麼。

### 白話摘要（summary）

- 一到兩句，**60 字以內**，寫給不是資訊背景的讀者。
- 說清楚：誰、做了什麼、對一般人有什麼影響或意義。
- 用自己的話，不照抄原文句子，不加評論、不誇大，數字和名稱要跟原文一致。
- **準確最重要**。`[RSS]` 內容很短的，摘要只寫標題和 RSS 內容裡確定的事，**不要自己補細節或猜測**。摘要很短（例如只有一句）也沒關係，**不要因為資訊少就淘汰**。
- 專有名詞盡量換成白話。非用不可時，用括號簡短解釋。
- 範例：「OpenAI 推出新模型 GPT-6.3，能自己規劃並完成多步驟工作，主打和 Anthropic 搶企業客戶。」

### 同一事件（story）

- 每則收錄的新聞都要有 `story`：3～60 個小寫英數字和連字號，例如 `openai-gpt-6-3-astra`。
- 不同媒體報導同一件事，用同一個 story，topic 也要一樣，摘要可以共用。
- 先看 `.news-work/recent.json`（近 3 天已上架的事件）。如果是同一件事的後續報導，沿用它的 story 和 topic。

### 寫出決定

用 Write 寫 `.news-work/decisions.json`：

```json
[
 {"n": 1, "keep": true, "topic": "model", "summary": "……", "story": "openai-gpt-6-3-astra"},
 {"n": 2, "keep": false, "reason": "股價新聞"}
]
```

然後檢查：`node scripts/news-publish.mjs --check`。有錯就修正 decisions.json 後再檢查，直到通過。

## 5. 給使用者確認

用中文列出：

1. 總數：上架幾則（各主題幾則）、淘汰幾則、讀不到原文幾則。
2. 依主題分組的上架表格：標題｜白話摘要。同一事件只列一次，註明「另有 N 家報導」。
3. 淘汰清單：標題｜一句理由。
4. 讀不到原文、只看標題判斷的，另外標出來。

接著用 AskUserQuestion 問（選項都用中文）：「確認上架」／「我要修改」。
使用者要修改：照指示改 decisions.json → `--check` → 再給使用者確認一次。

## 6. 上架與推送（使用者確認後）

```
git pull --rebase
node scripts/news-publish.mjs
npm run build
git add src/data/news-archive.json src/data/news-inbox.json
git commit -m "每日新聞整理：上架 N 則、淘汰 M 則"
git push
```

- commit 訊息照 repo 慣例結尾加上 Co-Authored-By 那一行。
- build 失敗：不要推送，把錯誤告訴使用者。
- push 被拒或 rebase 衝突：停下來告訴使用者，不要強制推送。

## 7. 回報

用中文告訴使用者：

- 上架幾則、淘汰幾則。
- GitHub 正在部署，約 1 分鐘後網站更新。
- 前幾次執行時，提醒使用者輸入 `/usage` 看這次用掉多少額度。
