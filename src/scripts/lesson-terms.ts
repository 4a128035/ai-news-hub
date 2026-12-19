// Glossary tooltips in lessons: near the screen edge, shift the box inward so it is not cut off.
document.querySelectorAll<HTMLElement>('.lesson .term').forEach(term => {
  const tip = term.querySelector<HTMLElement>('.tip')
  if (!tip) return
  const fit = () => {
    tip.style.marginLeft = '0px'
    const r = tip.getBoundingClientRect()
    const w = document.documentElement.clientWidth
    const m = 8
    if (r.right > w - m) tip.style.marginLeft = `${w - m - r.right}px`
    else if (r.left < m) tip.style.marginLeft = `${m - r.left}px`
  }
  term.addEventListener('mouseenter', fit)
  term.addEventListener('focus', fit)
})
