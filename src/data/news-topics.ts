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
  /** One plain sentence for readers without an IT background. */
  plain?: string
  /** Matched headlines are left off the site entirely: topics the site chose not to cover. */
  hidden?: true
}

// Checked in this order; the first match wins. Only headlines that land in a visible topic are shown:
// anything matching no rule falls into the hidden 其他. Rules and security come first because their headlines
// often also mention agents or models; agents, media and devices before the hidden chip and business
// topics, because a headline that names a new kind of product is still worth showing.
export const topics: NewsTopic[] = [
  { id: 'law', emoji: '⚖️', name: '法規與政策', plain: '政府和法律怎麼管 AI：新法案、著作權、個資規定，以及各國的 AI 政策。', match: /法規|法案|立法|法律|規範|指引|治理|政策|監管|管制|嚴管|控管|合規|準則|個資|著作權|版權|禁令|禁售|主管機關|國會|議會|議員|歐盟|政府|行政院|白宮|川普|檢察長|護欄|國防|戰爭|軍事|主權|環境部/ },
  { id: 'risk', emoji: '🛡️', name: '資安與風險', plain: 'AI 帶來的安全問題：駭客攻擊、詐騙、深偽假影片，以及 AI 本身會不會失控。', match: /駭|資安|外洩|攻擊|竊密|漏洞|失控|深偽|詐騙|偽造|網攻|惡意|勒索|釣魚|後門|越獄|提示注入|安全|入侵|隱私|量子|密碼|PQC|作弊|防偽|偵測器|搜尋紀錄|成人內容|出包|放慢|超級智慧|能力上限|計速/i },
  { id: 'agent', emoji: '🤖', name: 'AI 代理', plain: '不只會聊天、還會自己動手幫你辦事的 AI，例如自動操作電腦、比價、訂票。', match: /代理|agent|MCP|A2A|自動化|互通|操作.{0,6}(App|電腦|瀏覽器)/i },
  { id: 'gen', emoji: '🎨', name: '生成式影音', plain: '用 AI 產生圖片、影片、聲音和音樂，以及這些作品引發的討論。', match: /影片|圖像|影像|語音|拍片|繪圖|繪畫|音樂|歌|樂壇|動畫|配音|照片|相片|Sora|Veo|Midjourney/i },
  { id: 'chip', emoji: '💾', name: '晶片與算力', hidden: true, match: /晶片|GPU|TPU|輝達|NVIDIA|台積電|半導體|資料中心|算力|伺服器|用電|耗電|電力|能耗|核能|核電|散熱|記憶體|HBM|超級電腦|黃仁勳|運算中心|算力中心|封裝|加速器|AI DC|硬碟|磁帶|MLCC/i },
  { id: 'biz', emoji: '💼', name: '產業與公司', hidden: true, match: /營收|財報|獲利|虧損|投資|募資|融資|注資|收購|併購|估值|市值|IPO|上市|上櫃|掛牌|裁員|招聘|人才|執行長|CEO|董事會|訴訟|合作|結盟|訂閱|定價|市占|子公司|商機|商業|商轉|創投|新創|資本支出|燒錢|燒掉|債|產業|市場|供應鏈|企業|製造業|支出|競爭力|授權|AI 股|韓股|日股|CDS|經濟|衰退|泡沫|GDP|IMF|出口|身價|百富|基金|銀行|摩根|大摩|破產|產能|事業部|節流|預算|樞紐|基建/i },
  { id: 'device', emoji: '📱', name: 'AI 裝置', plain: '內建 AI 的日常用品：手機、眼鏡、耳機、汽車、玩具。', match: /眼鏡|耳機|手機|手錶|穿戴|Siri|座艙|車載|汽車|相機|筆電|PC|裝置|玩具|音箱|感測器/i },
  { id: 'model', emoji: '🧠', name: '模型與產品', plain: 'ChatGPT、Gemini、Claude 這類 AI 本身推出的新版本與新功能。', match: /模型|Gemini|Claude|GPT|ChatGPT|Llama|Qwen|DeepSeek|Grok|Copilot|LLM|開源|推出|發表|上線|新功能|改版|更新|助理|聊天機器人|開放|軟體|框架|App|基準|排行榜|摘要|AI 模式|Apple Intelligence/i },
  { id: 'society', emoji: '👥', name: '社會與生活', hidden: true, match: /工作|職場|員工|工程師|主管|領導|徵才|面試|勞工|就業|升遷|教育|學生|孩子|兒童|考試|社會|孤單|信任|人類|思考|判斷力|焦慮|代表字|風雲人物|觀光|旅宿|行銷|讀者|電子報|球迷|NBA|F1|手工|垃圾|電腦科學/ },
  { id: 'research', emoji: '🔬', name: '研究與應用', hidden: true, match: /研究|論文|實驗|發現|科學家|大學|學者|醫療|醫學|醫院|醫師|心電圖|癌|藥|材料|數學|證明|猜想|大腦|配方|物理|天文|星系|行星|蛋白|基因|調查|機器人|機器手臂|模擬|山崩|讀唇/ },
  { id: 'other', emoji: '📰', name: '其他', hidden: true, match: null }
]

export const topicOf = (title: string) => topics.find(t => t.match?.test(title)) ?? topics[topics.length - 1]

export const isShown = (title: string) => !NOISE.test(title) && !topicOf(title).hidden
