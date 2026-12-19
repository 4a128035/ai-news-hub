// Reads lesson files. Each is an HTML fragment that starts with a <!--meta { json } --> block and holds the
// lesson body only: the page shell, styles and glossary script come from the site. The body is checked here
// because the site CSP would block inline scripts/styles/external files anyway; failing the build is clearer.
import { courses, type Course } from '../data/courses'
import { url } from './url'

export interface Lesson {
  series: string
  lesson: number
  slug: string
  title: string
  summary: string
  minutes: number
  audience: string
  learn: string[]
  body: string
}

const files = import.meta.glob('../content/lessons/*/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

const META = /^\s*<!--meta\s*([\s\S]*?)-->/
// Anything the CSP blocks or the lesson format does not allow.
const FORBIDDEN: [RegExp, string][] = [
  [/<\s*(script|style|iframe|link|img|object|embed|form|html|head|body|header|footer|nav|main)\b/i, 'HTML 標籤不允許'],
  [/\sstyle\s*=/i, 'style= 屬性不允許'],
  [/\son[a-z]+\s*=/i, '事件屬性（onclick 等）不允許'],
  [/(?:href|src)\s*=\s*["']\s*(?:https?:|\/\/|javascript:)/i, '外部連結或網址不允許'],
  [/<!--/, '請移除 HTML 註解']
]

function parse(path: string, raw: string): Lesson {
  const where = path.replace('../content/lessons/', '')
  const m = raw.match(META)
  if (!m) throw new Error(`${where}: 檔案開頭缺少 <!--meta { ... } --> 區塊`)
  let meta: Record<string, unknown>
  try { meta = JSON.parse(m[1]) } catch (e) { throw new Error(`${where}: meta 不是合法的 JSON（${(e as Error).message}）`) }
  const need = (k: string, type: 'string' | 'number') => {
    if (typeof meta[k] !== type) throw new Error(`${where}: meta 欄位「${k}」缺少或型別不對（應為 ${type}）`)
    return meta[k] as never
  }
  const series: string = need('series', 'string')
  const lesson: number = need('lesson', 'number')
  const learn = meta.learn
  if (!Array.isArray(learn) || learn.length === 0 || learn.some(x => typeof x !== 'string')) throw new Error(`${where}: meta 欄位「learn」要是字串清單`)
  const body = raw.slice(m[0].length).trim()
  for (const [re, why] of FORBIDDEN) if (re.test(body)) throw new Error(`${where}: ${why}（${re.exec(body)?.[0]}）`)
  if (!courses.some(c => c.id === series)) throw new Error(`${where}: 系列「${series}」不在 src/data/courses.ts`)
  if (!/lesson-\d{2}\.html$/.test(path) || Number(path.match(/lesson-(\d+)\.html$/)![1]) !== lesson) throw new Error(`${where}: 檔名要是 lesson-NN.html，且 NN 要等於 meta.lesson`)
  return {
    series, lesson, slug: `lesson-${String(lesson).padStart(2, '0')}`,
    title: need('title', 'string'), summary: need('summary', 'string'), minutes: need('minutes', 'number'), audience: need('audience', 'string'),
    learn: learn as string[],
    // lesson-02.html → real site path
    body: body.replace(/href="lesson-(\d+)\.html"/g, (_, n) => `href="${url(`course/${series}/lesson-${n}/`)}"`)
  }
}

export const lessons: Lesson[] = Object.entries(files).map(([p, raw]) => parse(p, raw)).sort((a, b) => a.lesson - b.lesson)

export const lessonsOf = (series: string) => lessons.filter(l => l.series === series)
export const lessonUrl = (l: Pick<Lesson, 'series' | 'slug'>) => url(`course/${l.series}/${l.slug}/`)
export const courseUrl = (c: Pick<Course, 'id'>) => url(`course/${c.id}/`)
