// Shared by the news scripts: the media collected, and how long news is kept.

/** Headlines older than this are not collected, do not wait in the inbox, and leave the site. */
export const KEEP_DAYS = 14

export const sources = [
  { id: 'technews', name: 'TechNews 科技新報', url: 'https://technews.tw/category/ai/feed/', lang: 'zh', hosts: ['technews.tw'], aiOnly: false },
  { id: 'ithome', name: 'iThome', url: 'https://www.ithome.com.tw/rss', lang: 'zh', hosts: ['ithome.com.tw'], aiOnly: false },
  { id: 'inside', name: 'INSIDE', url: 'https://www.inside.com.tw/feed/rss', lang: 'zh', hosts: ['inside.com.tw'], aiOnly: false }
]
