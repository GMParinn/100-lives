// Draws a shareable picture, 1080 by 1350, on a canvas. It knows nothing about the data: app.js hands it the words and numbers.
// card: { place, state, note, foot: [left, right], people: (n) => person, crowds: [{ n, year, big }], lead, rest, title }
// One crowd makes the "this fact" picture; two make "then and now".
window.L100DRAW = async (canvas, card) => {
  const W = 1080, H = 1350, PAD = 70, g = canvas.getContext('2d'), css = getComputedStyle(document.documentElement), col = (n) => css.getPropertyValue(n).trim()
  canvas.width = W; canvas.height = H
  const face = (size, weight) => `${weight} ${size}px "Anek Latin", "Anek Devanagari", sans-serif`
  const words = [card.place, card.state, card.note, card.lead, card.rest, card.title, ...card.foot, ...card.crowds.flatMap((c) => [c.big, c.year])].join(' ')
  try { await Promise.all([500, 700, 800].map((w) => document.fonts.load(face(40, w), words))) } catch { /* the fallback font will do */ }

  // Sky, sun, hills: the same colours as the page behind
  const sky = g.createLinearGradient(0, 0, 0, H * 0.62)
  sky.addColorStop(0, col('--s1')); sky.addColorStop(1, col('--s2')); g.fillStyle = sky; g.fillRect(0, 0, W, H)
  document.querySelectorAll('#land path').forEach((p, i) => {
    g.save(); g.translate(0, H * 0.4); g.scale(W / 1200, (H * 0.6) / 300); g.fillStyle = col(['--h3', '--h2', '--g'][i]); g.fill(new Path2D(p.getAttribute('d'))); g.restore()
  })

  // Text helpers
  const write = (t, x, y, size, weight, align = 'left') => { g.font = face(size, weight); g.textAlign = align; g.fillText(t, x, y) }
  const fit = (t, size, weight, max) => { do g.font = face(size, weight); while (g.measureText(t).width > max && --size > 24); return size }
  const wrap = (t, size, weight, max) => { g.font = face(size, weight); const out = []; let line = ''; for (const w of t.split(' ')) { const next = line ? line + ' ' + w : w; if (line && g.measureText(next).width > max) { out.push(line); line = w } else line = next } return line ? [...out, line] : out }
  const para = (t, x, y, size, weight, max) => { for (const l of wrap(t, size, weight, max)) { write(l, x, y, size, weight); y += size * 1.24 } return y }

  // People: the shapes of the page's own figures
  const crowd = (n, x, y, w, h) => {
    const cw = w / 10, ch = h / 10, k = Math.min(ch * 1.02 / 64, cw * 1.05 / 40)
    for (let i = 0; i < 100; i++) {
      const p = card.people(i), on = i < n, ink = { a: p.a, b: p.b, k: p.k, h: p.h }
      g.save(); g.globalAlpha = on ? 1 : 0.38
      g.translate(x + (i % 10 + 0.5) * cw + p.x * cw * 0.6 - 20 * k, y + Math.floor(i / 10) * ch + p.y * ch * 0.5); g.scale(k, k)
      for (const e of document.getElementById(p.kind).children) {
        g.fillStyle = on ? ink[e.getAttribute('fill').slice(6, 7)] : '#fff'
        g.fill(e.tagName === 'circle' ? (() => { const c = new Path2D(); c.arc(+e.getAttribute('cx'), +e.getAttribute('cy'), +e.getAttribute('r'), 0, 7); return c })() : new Path2D(e.getAttribute('d')))
      }
      g.restore()
    }
  }

  g.fillStyle = col('--on')
  let y = 118
  write(card.place, PAD, y, fit(card.place, 72, 800, W - 2 * PAD), 800); y += 50
  write(card.state, PAD, y, fit(card.state, 36, 500, W - 2 * PAD), 500)
  const FLOOR = H - 150
  if (card.crowds.length === 1) {
    const c = card.crowds[0], long = c.big.length > 3
    y += 40
    if (card.lead) y = para(card.lead, PAD, y + 34, 42, 700, W - 2 * PAD) - 22
    if (long) { y += 104; write(c.big, PAD, y, fit(c.big, 124, 800, W - 2 * PAD), 800); y = para(card.rest, PAD, y + 66, 50, 700, W - 2 * PAD) } else {
      g.font = face(230, 800); const nw = g.measureText(c.big).width, x = PAD + nw + 34, L = wrap(card.rest, 50, 700, W - PAD - x), top = y
      write(c.big, PAD - 6, top + 178, 230, 800)
      let ty = top + 100 + 50 * 0.36 - (L.length - 1) * 31
      for (const l of L) { write(l, x, ty, 50, 700); ty += 62 }
      y = Math.max(top + 238, ty + 14)
    }
    y = para(card.note, PAD, y + 6, 31, 500, W - 2 * PAD)
    crowd(c.n, PAD - 10, y + 2, W - 2 * PAD + 20, FLOOR - y - 2)
  } else {
    y = para(card.title, PAD, y + 88, 58, 800, W - 2 * PAD)
    y = para(card.lead, PAD, y - 12, 36, 500, W - 2 * PAD)
    const half = (W - 2 * PAD - 60) / 2, top = y + 16
    card.crowds.forEach((c, i) => {
      const x = PAD + i * (half + 60); g.fillStyle = col('--on')
      write(c.year, x, top + 24, 38, 700)
      write(c.big, x - 4, top + 164, fit(c.big, 164, 800, half), 800)
    })
    const below = para(card.note, PAD, top + 226, 31, 500, W - 2 * PAD)
    card.crowds.forEach((c, i) => crowd(c.n, PAD + i * (half + 60) - 6, below - 4, half + 12, FLOOR - below + 4))
  }
  g.fillStyle = '#0b0b20'; g.globalAlpha = 0.78; g.fillRect(0, H - 118, W, 118); g.globalAlpha = 1; g.fillStyle = '#fff'
  // On the public website the address goes under the name
  write(card.foot[1], W - PAD, card.address ? H - 62 : H - 47, 40, 800, 'right'); let r = g.measureText(card.foot[1]).width
  if (card.address) { write(card.address, W - PAD, H - 26, fit(card.address, 26, 500, 420), 500, 'right'); r = Math.max(r, g.measureText(card.address).width) }
  write(card.foot[0], PAD, H - 47, fit(card.foot[0], 30, 500, W - 2 * PAD - r - 30), 500)
}
