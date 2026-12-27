---
name: lesson
description: 把使用者用 AI 做好的課程 HTML 上架到網站的「課程」欄位：檢查格式、放進正確的系列、更新「更新紀錄」、build，使用者確認後推送。也能顯示「請 AI 產生課程的格式說明」。只在使用者輸入 /lesson 時執行。
disable-model-invocation: true
---

# 上傳課程（/lesson）

把課程 HTML 放進網站 `課程` 欄位。課程是使用者自己學習時整理的筆記，**不是新聞**，不連到新聞、不每天更新。

**全程規則**
- 給使用者看的文字一律用繁體中文（包含 AskUserQuestion 的選項）。
- 推送前一定要等使用者確認。
- 出錯就停下來，用中文說明停在哪一步，不要硬改使用者的內容。
- 不要放寬 CSP；課程檔不可有 `<script>`、`<style>`、`style=`、事件屬性、`<img>`、外部網址（build 會擋）。

## 使用者說「給我格式說明／要怎麼跟 AI 說」

把下面「給 AI 的說明」整段原樣印出，讓使用者複製，並提醒要連同一份現有課程（例如 `src/content/lessons/ai-agent/lesson-01.html`）一起給 AI 當範本。

### 給 AI 的說明

> 請照附上的範本課程的風格，幫我寫新的一課，主題是「＿＿＿」，屬於「＿＿＿」系列的第 N 課。內容用白話、生活比喻，給完全沒有技術背景的人看。
>
> **輸出格式規則（一定要遵守，網站會直接使用這個檔案）：**
>
> 1. 只輸出**一個** HTML 檔，**不要** `<html>`、`<head>`、`<body>`、`<style>`、`<script>`、頂部列、頁尾、上一課／下一課、封面、「讀完這一課你會知道」卡片。這些網站會自動加上。
> 2. 檔案最前面放 metadata（每個欄位都要填）：
>    ```
>    <!--meta
>    {
>      "series": "ai-agent",
>      "lesson": 3,
>      "title": "課程標題（要強調的詞用「」包起來）",
>      "summary": "一句話，40 字內，說明這課在講什麼",
>      "minutes": 10,
>      "audience": "完全沒有技術背景的人",
>      "learn": ["讀完會知道的事 1", "讀完會知道的事 2"]
>    }
>    -->
>    ```
> 3. 正文由數個 `<section>` 組成，只用範本裡已有的元件和 class：`h2`（含 `<span class="num">`）、`h3`、`.note`（`analogy`／`life`／`warn`／`key`）、`.grid`＋`.mini`、`.tbl` 表格、`.steps` 步驟、`.chat`＋`.bubble` 對話、`.loop` 迴圈圖、`.compare`＋`.cmp` 好壞對照、`.summary`（最後的「一句話記住這一課」）、`.term` 名詞提示。**不要發明新的 class。**
> 4. **禁止**：`style="..."` 屬性、`onclick` 等事件屬性、外部字型或圖片網址、`<iframe>`、`<img>`、HTML 註解。
> 5. 連到同系列其他課只寫相對寫法 `lesson-01.html`，不要寫完整網址。
> 6. 名詞提示格式：`<span class="term" tabindex="0">名詞<span class="tip"><b>名詞（英文）</b><br>解釋</span></span>`。
> 7. 不要寫「系列進度」、「下一課是…」，網站會自動產生。

## 1. 準備

```
git status --porcelain
git pull --rebase
```

- 工作區有未 commit 的修改：先停下來問使用者怎麼處理，不要自己丟掉。
- 使用者要給檔案路徑；沒給就問。
- 讀一遍檔案，確認內容是繁體中文白話課程、沒有明顯不該公開的東西。

## 2. 放進網站

```
node scripts/lesson-import.mjs <檔案> [--series <系列 id>] --dry
```

- 檔案是 `<!--meta-->` 格式：直接用。是舊的完整網頁格式（有 `<head>`、`<style>`、頂部列）：要加 `--series`，腳本會自動切出正文並產生 meta。
- 檔名要是 `lesson-NN.html`，由腳本依課號決定。目標檔案已存在時會覆蓋：先告訴使用者，確認是「改版」才繼續。
- 沒問題就去掉 `--dry` 再執行一次。

### 新系列

meta 的 `series` 若不在 `src/data/courses.ts`，**先問使用者**系列名稱、一句話介紹、適合對象、預計共幾課，再在 `courses` 加一筆（`id` 用小寫英數字和連字號，`upcoming` 只放使用者確定的下一課標題，不要自己編）。

### 既有系列

- 若這課在 `upcoming` 裡，把它從 `upcoming` 移除。
- 使用者提到課程總數變了，才改 `total`。

## 3. 檢查與 build

```
npm run build
```

- build 會檢查 meta 欄位與禁止的語法；錯誤訊息會指出檔案與原因。能修的小問題（多餘註解、`style=`）可以直接修並告訴使用者改了什麼；內容性的問題請使用者回去請 AI 修正。
- 另外看一眼：標題是否太長、`learn` 是否 3～5 項、`summary` 是否一句話。

## 4. 更新紀錄

在 `src/data/updates.ts` 最前面加一筆（type `'new'`，日期用今天，標題與內容寫給一般讀者）：
- 新課：「新增課程：《系列名》第 N 課〈標題〉」，detail 一兩句說這課講什麼。
- 改版舊課：type `'update'`。

## 5. 給使用者確認

用中文列出：系列、第幾課、標題、摘要、讀完會知道的事、預估閱讀時間，以及更新紀錄文字。
再用 AskUserQuestion 問：「確認上架」／「我要修改」。要修改就改完重新 build，再確認一次。

## 6. 推送（使用者確認後）

```
git add src
git commit -m "新增課程：<系列名> 第 N 課"
git push
```

- commit 訊息結尾加 Co-Authored-By 那一行。
- push 被拒或衝突：停下來告訴使用者，不要強制推送。

## 7. 回報

用中文告訴使用者：已上架哪一課、GitHub 正在部署約 1 分鐘後更新、網址（`/course/<series>/lesson-NN/`，網站是 https://pingnotes.dev）。
