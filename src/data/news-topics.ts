// Which archived headlines the AI 新聞 page shows, and under which category.
// The archive keeps every AI headline; filtering happens only here at build time, so changing a rule
// later re-sorts old headlines instead of losing them.

// Gossip and pure stock-market moves: about AI companies' share prices or private lives, not about AI.
const NOISE = /醜聞|外遇|婚外情|緋聞|目標價|美股|台股|散戶|盤中|盤後|漲停|跌停|飆漲|大漲|大跌|重挫|跌逾|漲逾|止跌|降評|升評|股價|ETF|個股/i

export interface NewsTopic {
  id: string
  emoji: string
  name: string
  match: RegExp | null
}

// Checked in this order; the first match wins. Rules and security come first because their headlines
// often also mention agents or models; agents and media before chips and business, because a headline
// that names a new kind of product is more useful filed under the product.
export const topics: NewsTopic[] = [
  { id: 'law', emoji: '⚖️', name: '法規與政策', match: /法規|法案|立法|法律|規範|指引|治理|政策|監管|合規|準則|個資|著作權|版權|禁令|主管機關|國會|議會|歐盟/ },
  { id: 'risk', emoji: '🛡️', name: '資安與風險', match: /駭|資安|外洩|攻擊|竊密|漏洞|失控|深偽|詐騙|偽造|網攻|惡意|勒索|釣魚|後門|越獄|提示注入|安全/ },
  { id: 'agent', emoji: '🤖', name: 'AI 代理', match: /代理|agent|MCP|A2A|自動化|操作.{0,6}(App|電腦|瀏覽器)/i },
  { id: 'gen', emoji: '🎨', name: '生成式影音', match: /影片|圖像|影像|語音|拍片|繪圖|繪畫|音樂|動畫|配音|Sora|Veo|Midjourney/i },
  { id: 'chip', emoji: '💾', name: '晶片與算力', match: /晶片|GPU|TPU|輝達|NVIDIA|台積電|半導體|資料中心|算力|伺服器|用電|耗電|電力|散熱|記憶體|HBM|超級電腦|運算中心|算力中心/i },
  { id: 'biz', emoji: '💼', name: '產業與公司', match: /營收|財報|獲利|虧損|投資|募資|融資|收購|併購|估值|市值|IPO|上市|裁員|招聘|人才|執行長|董事會|訴訟|合作|結盟|訂閱|定價|市占|子公司|商機|商業|創投|新創/i },
  { id: 'model', emoji: '🧠', name: '模型與產品', match: /模型|Gemini|Claude|GPT|ChatGPT|Llama|Qwen|DeepSeek|Grok|Copilot|LLM|開源|推出|發表|上線|新功能|改版|更新|助理|聊天機器人/i },
  { id: 'research', emoji: '🔬', name: '研究與應用', match: /研究|論文|實驗|發現|科學家|大學|學者|醫療|醫學|醫院|癌|藥|材料|數學|蛋白|基因|調查|教育|學生|機器人|工作|職場/ },
  { id: 'other', emoji: '📰', name: '其他', match: null }
]

export const isShown = (title: string) => !NOISE.test(title)

export const topicOf = (title: string) => topics.find(t => t.match?.test(title)) ?? topics[topics.length - 1]
