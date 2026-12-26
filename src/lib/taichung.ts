// 台中歷史: a personal side section, separate from the news and the courses. Each book is an HTML body fragment
// made by scripts/taichung-import.mjs. The site CSP would block inline scripts/styles and external files anyway;
// failing the build is clearer.
import { url } from './url'

/** `phrases` are the title's parts: big titles may only wrap between them. */
export interface Book { n: number; title: string; phrases: string[]; short: string; summary: string; body: string }

const info: Omit<Book, 'body' | 'title'>[] = [
  { n: 1, phrases: ['霧峰林家', '的故事'], short: '霧峰林家', summary: '一個家族怎麼從拿刀走到拿筆，以及這條路上，誰付了代價。' },
  { n: 2, phrases: ['林獻堂與', '文化協會'], short: '文化協會', summary: '1921 年起，一群人用演講、報紙和請願書，替台灣治「知識吃不夠」的病。' },
  { n: 3, phrases: ['中央書局與', '台中文學'], short: '中央書局', summary: '從一間書局出發，認識把台中變成「文化城」的人。' },
  { n: 4, phrases: ['戰後台中與', '二二八'], short: '二二八', summary: '從歡迎「祖國」到有人拿起槍，同一場風暴裡的不同選擇。' },
  { n: 5, phrases: ['台中城', '是怎麼', '長出來的'], short: '建城', summary: '舊城的街道為什麼全是斜的？這一冊換城市自己當主角。' },
  { n: 6, phrases: ['舊城的', '繁華與沒落'], short: '舊城', summary: '四萬多人的中區怎麼變空，後來走進空房子的又是誰？' },
  { n: 7, phrases: ['漢人來之前', '的台中'], short: '原住民', summary: '沙鹿、大肚、阿罩霧：從每天說著的地名，找回另一群人的歷史。' },
  { n: 8, phrases: ['台中的', '水與地震'], short: '水與地震', summary: '一條溪和一塊會動的地：養活台中人，也帶走過他們的家人。' },
  { n: 9, phrases: ['台中女性', '的故事'], short: '女性', summary: '她們一直都在，只是寫歷史的人，常常忘了問她們的名字。' },
  { n: 10, phrases: ['吃出來的', '台中史'], short: '飲食', summary: '從一碗米飯、一塊太陽餅到一杯珍珠奶茶，誰才是正宗？' },
  { n: 11, phrases: ['台中的', '信仰與廟宇'], short: '信仰', summary: '政府管不到、醫生救不了的年代，陌生人靠什麼聚在一起？' },
  { n: 12, phrases: ['台中靠什麼', '吃飯'], short: '產業', summary: '從山上的樟樹到精密機械，飯碗每換一次，誰發財，誰付代價？' },
  { n: 13, phrases: ['台中人', '投票史'], short: '選舉', summary: '從 1935 年少數男人的一票，到 2026 年兩百多萬人的選舉。' },
  { n: 14, phrases: ['台中的', '建築'], short: '建築', summary: '把房子當成寫給未來的信：誰出錢、誰使用、誰被擋在門外？' }
]

const files = import.meta.glob('../content/taichung/book-*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

const FORBIDDEN: [RegExp, string][] = [
  [/<\s*(script|style|iframe|link|img|object|embed|form|html|head|body|main)\b/i, 'HTML 標籤不允許'],
  [/<[^>]*\sstyle\s*=/i, 'style= 屬性不允許'],
  [/<[^>]*\son[a-z]+\s*=/i, '事件屬性（onclick 等）不允許'],
  [/(?:href|src)\s*=\s*["']?(?!["']?(?:#|https:\/\/))/i, '連結只允許 https:// 或頁內 #']
]

const slug = (n: number) => `book-${String(n).padStart(2, '0')}`

export const books: Book[] = info.map(i => {
  const body = files[`../content/taichung/${slug(i.n)}.html`]
  if (!body) throw new Error(`台中歷史第 ${i.n} 冊缺少 ${slug(i.n)}.html`)
  for (const [re, why] of FORBIDDEN) if (re.test(body)) throw new Error(`${slug(i.n)}.html: ${why}（${re.exec(body)?.[0].slice(0, 80)}）`)
  const title = i.phrases.join('')
  if (!body.includes(`<h1>${title}</h1>`)) throw new Error(`${slug(i.n)}.html: 標題和 src/lib/taichung.ts 的「${title}」不一致`)
  return { ...i, title, body: body.replace(`<h1>${title}</h1>`, `<h1>${i.phrases.join('<wbr>')}</h1>`) }
})
if (Object.keys(files).length !== books.length) throw new Error('src/content/taichung 有檔案沒有登記在 src/lib/taichung.ts')

const digits = '一二三四五六七八九'
/** Chinese numeral, 1 to 99. */
export const cn = (n: number) => n < 10 ? digits[n - 1] : `${n < 20 ? '' : digits[Math.floor(n / 10) - 1]}十${n % 10 ? digits[n % 10 - 1] : ''}`
export const volume = (n: number) => `第${cn(n)}冊`
export const bookSlug = (b: Pick<Book, 'n'>) => slug(b.n)
export const bookUrl = (b: Pick<Book, 'n'>) => url(`taichung/${slug(b.n)}/`)
