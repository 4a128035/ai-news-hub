// Shared by the news scripts: the media collected, and how long news is kept.

/** Headlines older than this are not collected, do not wait in the inbox, and leave the site. */
export const KEEP_DAYS = 14

/** Every request says honestly what it is: never pretend to be a browser. */
export const USER_AGENT = 'Mozilla/5.0 (compatible; ai-news-hub news fetcher; personal non-commercial)'

// readPage: whether the /news skill may download the article page for the AI to read. Only for sites whose
// robots.txt does not turn AI crawlers away; TechNews and INSIDE block ClaudeBot, GPTBot and the like, so for
// them only the text they publish in their own RSS feed is used. Check robots.txt again before adding a source.
/** A feed URL that gets past CDN caches: TechNews' CloudFront once served a copy almost a day old.
 *  Changes once an hour, so repeated runs still share one cached copy. */
export const freshUrl = url => `${url}${url.includes('?') ? '&' : '?'}fresh=${new Date().toISOString().slice(0, 13).replace(/\D/g, '')}`

export const sources = [
  { id: 'technews', name: 'TechNews 科技新報', url: 'https://technews.tw/category/ai/feed/', hosts: ['technews.tw'], readPage: false },
  { id: 'ithome', name: 'iThome', url: 'https://www.ithome.com.tw/rss', hosts: ['ithome.com.tw'], readPage: true },
  { id: 'inside', name: 'INSIDE', url: 'https://www.inside.com.tw/feed/rss', hosts: ['inside.com.tw'], readPage: false },
  { id: 'techbang', name: 'T客邦', url: 'https://www.techbang.com/posts.rss', hosts: ['techbang.com'], readPage: true },
  { id: 'kocpc', name: '電腦王阿達', url: 'https://www.kocpc.com.tw/feed', hosts: ['kocpc.com.tw'], readPage: true }
]
