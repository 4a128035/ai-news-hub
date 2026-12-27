// Runs after `astro build`. Astro writes each page's Content-Security-Policy into a <meta> tag, with the SHA-256
// hash of every inline script it emitted. Browsers ignore a few directives in <meta> (frame-ancestors) and
// scanners judge a header-only policy on its own, so the same policy is also sent as a real HTTP header.
// Cloudflare serves headers from dist/_headers (public/_headers is the starting point). The header is the union
// of all pages' policies: the hash lists are merged, every other directive must be identical on every page.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')

function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? htmlFiles(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : [])
}

const merged = new Map() // directive -> Set of tokens
const perPage = new Map() // directive -> first page's token list, for the "must be identical" check
let pages = 0
for (const file of htmlFiles(dist)) {
  const html = readFileSync(file, 'utf8')
  const meta = html.match(/<meta http-equiv="content-security-policy" content="([^"]*)"/i)
  if (!meta) throw new Error(`csp-headers: no CSP <meta> in ${file}`)
  pages++
  for (const part of meta[1].split(';')) {
    const [name, ...tokens] = part.trim().split(/\s+/)
    if (!name) continue
    const set = merged.get(name) ?? new Set()
    tokens.forEach((t) => set.add(t))
    merged.set(name, set)
    if (name !== 'script-src') {
      const key = tokens.slice().sort().join(' ')
      if (perPage.has(name) && perPage.get(name) !== key) throw new Error(`csp-headers: "${name}" differs between pages (${file})`)
      perPage.set(name, key)
    }
  }
}
if (!pages) throw new Error('csp-headers: no HTML pages found in dist/')
for (const must of ['default-src', 'script-src', 'style-src', 'object-src', 'base-uri', 'form-action'])
  if (!merged.has(must)) throw new Error(`csp-headers: policy has no ${must}`)
if (/'unsafe-(inline|eval)'/.test([...merged.values()].flatMap((s) => [...s]).join(' '))) throw new Error('csp-headers: unsafe-inline/unsafe-eval found')

merged.set('frame-ancestors', new Set(["'none'"]))
const policy = [...merged].map(([name, tokens]) => [name, ...tokens].join(' ')).join('; ')
if (policy.length > 1900) throw new Error(`csp-headers: header is ${policy.length} characters; _headers lines are limited to 2000`)

const file = join(dist, '_headers')
const old = readFileSync(file, 'utf8')
const line = /^  Content-Security-Policy: .*$/m
if (!line.test(old)) throw new Error('csp-headers: public/_headers has no Content-Security-Policy line to replace')
writeFileSync(file, old.replace(line, () => `  Content-Security-Policy: ${policy}`))
console.log(`csp-headers: wrote a ${policy.length}-character Content-Security-Policy header from ${pages} pages`)
