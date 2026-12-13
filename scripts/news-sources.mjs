// Shared by the news scripts: the media collected, and how long news is kept.

/** Headlines older than this are not collected, do not wait in the inbox, and leave the site. */
export const KEEP_DAYS = 14

export const sources = [
  { id: 'technews', name: 'TechNews 科技新報', url: 'https://technews.tw/category/ai/feed/', hosts: ['technews.tw'] },
  { id: 'ithome', name: 'iThome', url: 'https://www.ithome.com.tw/rss', hosts: ['ithome.com.tw'] },
  { id: 'inside', name: 'INSIDE', url: 'https://www.inside.com.tw/feed/rss', hosts: ['inside.com.tw'] }
]
