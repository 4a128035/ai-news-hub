(function () {
  // Dark is the site's default look (futuristic theme); a reader's saved choice still wins.
  var dark = true
  try { var t = localStorage.getItem('theme'); if (t) dark = t === 'dark' } catch (e) {}
  document.documentElement.classList.toggle('dark', dark)
})()
