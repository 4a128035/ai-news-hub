// 名詞小卡: plain-language explanations for jargon that shows up in headlines, so readers without an IT
// background can follow. A headline gets a 「〇〇是什麼？」 button for the first MAX_TERMS entries
// (in this list's order) whose `match` hits its title; concepts come before product names for that reason.

export interface Term { id: string; term: string; match: RegExp; plain: string }

export const MAX_TERMS = 2

export const glossary: Term[] = [
  { id: 'agent', term: 'AI 代理（Agent）', match: /AI ?代理|代理人|代理工具|agent/i, plain: '不只回答問題，還會自己一步步動手做事的 AI，例如幫你比價、訂票、操作電腦。' },
  { id: 'mcp', term: 'MCP', match: /MCP/, plain: '讓 AI 接上各種工具和資料的共通標準，像「萬用插頭」：接上之後，AI 就能讀你的檔案、查行事曆。' },
  { id: 'a2a', term: 'A2A', match: /A2A/, plain: '讓不同公司做的 AI 代理彼此溝通、分工合作的共通語言。' },
  { id: 'llm', term: 'LLM（大型語言模型）', match: /LLM|語言模型/i, plain: '讀過海量文字、學會「接話」的 AI，ChatGPT、Gemini、Claude 背後都是它。' },
  { id: 'genai', term: '生成式 AI', match: /生成式/, plain: '能「生出」新內容的 AI：寫文章、畫圖、做影片、配音都算。' },
  { id: 'deepfake', term: '深偽（Deepfake）', match: /深偽|deepfake/i, plain: '用 AI 假造的人臉、聲音或影片，看起來像真的，常被拿來詐騙或造謠。' },
  { id: 'injection', term: '提示注入', match: /提示注入|prompt injection/i, plain: '在網頁或文件裡偷藏指令，騙 AI 照壞人的意思做事。' },
  { id: 'jailbreak', term: '越獄', match: /越獄|jailbreak/i, plain: '用特殊問法繞過 AI 的安全限制，讓它說出或做出原本不該做的事。' },
  { id: 'pqc', term: '後量子密碼', match: /後量子|PQC/i, plain: '未來的量子電腦可能破解現在的加密，所以要換成量子電腦也破不了的新加密方法。' },
  { id: 'zeroday', term: '零時差漏洞', match: /零時差|zero.?day/i, plain: '廠商還不知道、還沒修好的漏洞，駭客最愛拿來攻擊。' },
  { id: 'ransomware', term: '勒索軟體', match: /勒索/, plain: '把你的檔案鎖起來，要你付錢才解開的惡意程式。' },
  { id: 'phishing', term: '網路釣魚', match: /釣魚/, plain: '假冒銀行或公司寄訊息，騙你點連結、交出密碼或付款。' },
  { id: 'vuln', term: '漏洞', match: /漏洞/, plain: '軟體設計上的缺陷，壞人可以利用它入侵電腦或偷資料。' },
  { id: 'agi', term: 'AGI／超級智慧', match: /AGI|通用人工智慧|超級智慧/i, plain: '在幾乎所有事情上都跟人一樣、甚至比人更聰明的 AI；目前還沒有實現，但各大公司都把它當目標。' },
  { id: 'reasoning', term: '推理模型', match: /推理模型|思考模式|推理能力/, plain: '回答前會先一步步推想的 AI，比較會解數學和邏輯題，但回答比較慢。' },
  { id: 'multimodal', term: '多模態', match: /多模態/, plain: '同時看得懂文字、圖片、聲音和影片的 AI。' },
  { id: 'opensource', term: '開源／開放權重', match: /開源|開放權重|open.?weight/i, plain: '把 AI 模型公開讓大家免費下載使用；「開放權重」指只公開訓練好的模型本身。' },
  { id: 'rag', term: 'RAG（檢索增強生成）', match: /RAG|檢索增強/, plain: '先去資料庫查資料，再根據查到的內容回答，可以減少 AI 亂掰。' },
  { id: 'finetune', term: '微調', match: /微調|fine.?tun/i, plain: '拿特定資料再訓練現成的模型，讓它更擅長某件事，像是在職訓練。' },
  { id: 'hallucination', term: 'AI 幻覺', match: /幻覺/, plain: 'AI 一本正經地講出錯誤或編造的內容。' },
  { id: 'param', term: '參數', match: /參數/, plain: '模型內部可以調整的數字，通常越多越聰明，但也越耗電、越貴；「1 兆參數」就是一兆個這樣的數字。' },
  { id: 'token', term: 'Token', match: /token|詞元/i, plain: 'AI 讀寫文字的最小單位，大約一個中文字或半個英文單字；AI 服務常按 token 數量收費。' },
  { id: 'benchmark', term: '基準測試', match: /基準|benchmark|排行榜/i, plain: '給 AI 考的標準考卷，用分數比較哪個模型比較強；但考高分不代表實際用起來一定好。' },
  { id: 'vibe', term: 'Vibe coding', match: /vibe ?cod/i, plain: '用口語告訴 AI 想要什麼，讓 AI 寫程式，自己幾乎不看程式碼。' },
  { id: 'ondevice', term: '裝置端 AI', match: /裝置端|端側|邊緣 ?AI|on.?device/i, plain: '直接在手機或電腦上執行的 AI，資料不用傳到雲端，比較快也比較保護隱私。' },
  { id: 'glasses', term: 'AI 智慧眼鏡', match: /智慧眼鏡|AI ?眼鏡/, plain: '內建鏡頭、喇叭和 AI 的眼鏡，可以邊走邊問 AI 眼前看到的是什麼。' },
  { id: 'sovereign', term: '主權 AI', match: /主權 ?AI/i, plain: '國家自己掌握的 AI：用本國資料、在本國訓練，不必依賴外國公司。' },
  { id: 'privacy', term: '個資', match: /個資|個人資料/, plain: '能認出你是誰的資料，例如姓名、電話、身分證字號，受法律保護。' },
  { id: 'copyright', term: '著作權', match: /著作權|版權/, plain: '創作者對作品的權利；AI 拿別人的作品來訓練算不算侵權，是目前的大爭議。' },
  { id: 'aiact', term: 'AI 法案', match: /AI ?法案|人工智慧法/, plain: '專門規範 AI 的法律，例如歐盟依風險高低規定 AI 能怎麼用。' },
  { id: 'api', term: 'API', match: /API/, plain: '程式之間互相溝通的窗口；其他公司透過它把 AI 功能接進自己的 App 或服務。' },
  { id: 'chatbot', term: '聊天機器人', match: /聊天機器人|chatbot/i, plain: '可以用打字或說話跟它對話的 AI 程式。' },
  { id: 'chatgpt', term: 'ChatGPT', match: /ChatGPT|GPT/i, plain: 'OpenAI 公司的 AI 聊天服務；GPT 是它背後的模型名稱。' },
  { id: 'gemini', term: 'Gemini', match: /Gemini/i, plain: 'Google 的 AI 模型和 AI 助理。' },
  { id: 'claude', term: 'Claude', match: /Claude/i, plain: 'Anthropic 公司的 AI 模型和 AI 助理。' },
  { id: 'copilot', term: 'Copilot', match: /Copilot/i, plain: '微軟的 AI 助理，內建在 Windows、Office 等產品裡。' },
  { id: 'grok', term: 'Grok', match: /Grok/i, plain: '馬斯克旗下 xAI 公司的 AI 助理，整合在 X（推特）上。' },
  { id: 'deepseek', term: 'DeepSeek', match: /DeepSeek|深度求索/i, plain: '中國公司深度求索的 AI 模型，以便宜、可以免費下載聞名。' },
  { id: 'videogen', term: 'Sora／Veo', match: /Sora|Veo/, plain: '打字描述就能產生影片的 AI：Sora 是 OpenAI 的，Veo 是 Google 的。' }
]

/** The glossary entries a headline should explain, at most MAX_TERMS. */
export const termsIn = (title: string) => glossary.filter(t => t.match.test(title)).slice(0, MAX_TERMS)
