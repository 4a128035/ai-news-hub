/** Prefix a site path with the site base (empty on the custom domain), e.g. url('news/') → '/news/'. */
export function url(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  return `${base}/${path.replace(/^\//, '')}`
}
