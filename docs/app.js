{
const D = window.L100, M = window.L100MAP, TEXT = window.L100TEXT, $ = (i) => document.getElementById(i)
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

/* ---------- The story: every fact, in the order of a life ----------
   Each fact: [chapter, who to draw]. The wording is in text.js. */
const SKY = ['dawn', 'morning', 'noon', 'afternoon', 'evening', 'night']
const F = {
  institutional_births: [0, 'baby'],
  sex_ratio_at_birth: [0, 'baby'],
  full_vaccination_12_23m: [1, 'child'],
  stunting_under5: [1, 'child'],
  underweight_under5: [1, 'child'],
  anaemia_children_6_59m: [1, 'child'],
  preschool_age5: [1, 'child'],
  females_6plus_ever_attended_school: [2, 'girl woman'],
  women_10plus_years_schooling: [2, 'woman'],
  menstrual_hygiene_15_24: [2, 'woman girl'],
  women_20_24_married_before_18: [3, 'woman'],
  women_15_19_mothers_or_pregnant: [3, 'girl'],
  any_family_planning_method: [3, 'woman'],
  anaemia_all_women_15_49: [4, 'woman'],
  overweight_obese_women_15_49: [4, 'woman'],
  high_blood_pressure_women_15plus: [4, 'woman'],
  high_blood_pressure_men_15plus: [4, 'man'],
  high_blood_sugar_women_15plus: [4, 'woman'],
  high_blood_sugar_men_15plus: [4, 'man'],
  tobacco_women_15plus: [4, 'woman'],
  tobacco_men_15plus: [4, 'man'],
  alcohol_women_15plus: [4, 'woman'],
  alcohol_men_15plus: [4, 'man'],
  electricity: [5, 'woman man girl child'],
  improved_drinking_water: [5, 'woman man girl child'],
  improved_sanitation: [5, 'woman man girl child'],
  clean_cooking_fuel: [5, 'house'],
  health_insurance: [5, 'house'],
}
const ORDER = Object.keys(F), COL = ORDER.map((k) => D.facts.indexOf(k)), SR = 'sex_ratio_at_birth'
if (COL.includes(-1) || ORDER.length !== D.facts.length) throw Error('facts and data do not match')
const COL4 = ORDER.map((k) => D.facts4.indexOf(k))
const N = D.d.length
const val = (i, f) => D.d[i][2][COL[f]]
// 2015-16: the value, its mark, and the change since in points
const was = (i, f) => (COL4[f] < 0 || !D.d[i][8] ? null : D.d[i][8][COL4[f]])
const wasMark = (i, f) => (D.d[i][9] || '')[COL4[f]] || '.'
const moved = (i, f) => { const a = was(i, f), b = val(i, f); return a === null || b === null ? null : +(b - a).toFixed(1) }
const SMALL = ['full_vaccination_12_23m', 'women_20_24_married_before_18', 'women_15_19_mothers_or_pregnant']
const sure = (i, f) => Math.abs(moved(i, f)) >= (SMALL.includes(ORDER[f]) ? 10 : 5) && mark(i, f) !== 's' && wasMark(i, f) !== 's'
const mark = (i, f) => (D.d[i][3] || '')[COL[f]] || '.'
let lang = 'en', T = TEXT.en
const W = (f) => T.facts[ORDER[f]]
const hindi = (i) => D.d[i][4], english = (i) => D.d[i][0]
const name = (i) => (lang === 'hi' && hindi(i)) || english(i), stateName = (t) => T.states?.[D.states[t]] || D.states[t], state = (i) => stateName(D.d[i][1]), full = (i) => `${name(i)}, ${state(i)}`, also = (i) => D.d[i][5], people = (i) => D.d[i][6]
const ratio = (f) => ORDER[f] === SR
const show = (v, f) => (v === null ? T.noFigure : ratio(f) ? v.toLocaleString('en-IN') : `${v}%`)
const slug = (i) => `${english(i)}, ${D.states[D.d[i][1]]}`.normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const SLUG = new Map(D.d.map((_, i) => [slug(i), i]))
const SORTED = ORDER.map((_, f) => D.d.map((_, i) => val(i, f)).filter((v) => v !== null).sort((a, b) => a - b))
const MID = SORTED.map((v) => v[Math.floor(v.length / 2)])
const below = (i, f) => { const v = val(i, f); let n = 0; for (const x of SORTED[f]) if (x < v) n++; else break; return n }
const above = (i, f) => { const v = val(i, f); return SORTED[f].filter((x) => x > v).length }
// How many of 100 to colour. "Some but under 1" still gets one person; "nearly all" still leaves one out.
const of100 = (v, f) => { const p = ratio(f) ? (100 * v) / (1000 + v) : v, n = Math.round(p); return p > 0 && n === 0 ? 1 : p < 100 && n === 100 ? 99 : n }
const words = (v, f) => { const p = ratio(f) ? (100 * v) / (1000 + v) : v; return p > 0 && p < 0.5 ? T.few : p < 100 && p >= 99.5 ? T.most : String(Math.round(p)) }

/* ---------- State ---------- */
const KEY = '100-lives'
let s = { i: SLUG.get('varanasi-uttar-pradesh'), f: 0, j: null, st: null, zoom: false, before: false, change: false }
try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); if (SLUG.has(o.i)) s.i = SLUG.get(o.i); if (F[o.f]) s.f = ORDER.indexOf(o.f); if (TEXT[o.lang]) lang = o.lang } catch { /* start fresh */ }
const fromHash = () => { const h = location.hash.slice(1), hi = h.endsWith('-hi'), i = SLUG.get(hi ? h.slice(0, -3) : h); if (i !== undefined) { lang = hi ? 'hi' : 'en'; s.i = i; s.j = null; s.st = null; return true } }
fromHash()

/* ---------- People ---------- */
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="baby" viewBox="0 0 40 64"><path d="M9 45c0-9 5-14 11-14s11 5 11 14c0 10-5 17-11 17S9 55 9 45z" fill="var(--a)"/><path d="M12 53l17-14 2 6-15 13z" fill="var(--b)"/><circle cx="20" cy="27" r="9" fill="var(--k)"/><path d="M11 26c0-7 4-10 9-10s9 3 9 10c-3-4-6-5-9-5s-6 1-9 5z" fill="var(--b)"/></symbol>
<symbol id="child" viewBox="0 0 40 64"><path d="M14 50h5v12h-5zM21 50h5v12h-5z" fill="var(--k)"/><path d="M11 33h18l2 11-4 1v7H13v-7l-4-1z" fill="var(--a)"/><path d="M13 45h14v8H13z" fill="var(--b)"/><circle cx="20" cy="23" r="9.5" fill="var(--k)"/><path d="M10 23c-1-8 4-12 10-12s11 4 10 12c-2-4-4-6-7-6-4 0-9 0-13 6z" fill="var(--h)"/></symbol>
<symbol id="girl" viewBox="0 0 40 64"><path d="M15 50h4v12h-4zM21 50h4v12h-4z" fill="var(--k)"/><path d="M14 27h12l3 11-3 1 5 14H9l5-14-3-1z" fill="var(--a)"/><path d="M9 53l2-5h18l2 5z" fill="var(--b)"/><circle cx="20" cy="17" r="8.5" fill="var(--k)"/><path d="M11 18c-1-8 4-11 9-11s10 3 9 11c-2-4-5-5-9-5s-7 1-9 5z" fill="var(--h)"/><path d="M9 17h4v14c-3 0-4-2-4-5zM27 17h4v9c0 3-1 5-4 5z" fill="var(--h)"/><path d="M8 29h6v3H8zM26 29h6v3h-6z" fill="var(--b)"/></symbol>
<symbol id="woman" viewBox="0 0 40 64"><path d="M12 22c0-11 3-18 8-18s8 7 8 18z" fill="var(--h)"/><path d="M13 23h14l4 15-4 1 3 23H10l3-23-4-1z" fill="var(--a)"/><path d="M13 23h6l10 17 1 22h-6c0-16-5-26-13-32z" fill="var(--b)"/><circle cx="20" cy="14" r="7.5" fill="var(--k)"/><path d="M12 14c0-7 3-10 8-10s8 3 8 10c-2-3-4-5-8-6-4 1-6 3-8 6z" fill="var(--h)"/></symbol>
<symbol id="man" viewBox="0 0 40 64"><path d="M13 46h6v16h-6zM21 46h6v16h-6z" fill="var(--b)"/><path d="M12 23h16l4 17-4 1v10H12V41l-4-1z" fill="var(--a)"/><path d="M18 23h4l-2 9z" fill="var(--k)"/><circle cx="20" cy="14" r="8" fill="var(--k)"/><path d="M12 14c-1-7 3-10 8-10s9 3 8 10c-2-4-4-5-8-5s-6 1-8 5z" fill="var(--h)"/></symbol>
<symbol id="house" viewBox="0 0 40 64"><path d="M6 36h28v25H6z" fill="var(--a)"/><path d="M2 38L20 19l18 19z" fill="var(--b)"/><path d="M16 46h8v15h-8z" fill="var(--h)"/><path d="M9 43h4v5H9zM27 43h4v5h-4z" fill="var(--k)"/></symbol>
</defs></svg>`
document.body.insertAdjacentHTML('afterbegin', DEFS)
const CLOTH = [['#d8344a', '#ffc845'], ['#14746f', '#f6e7c1'], ['#6a3fa0', '#ff9e6d'], ['#f07f22', '#8c1c3a'], ['#2360b5', '#ffd9e0'], ['#c2307a', '#7fd1c7'], ['#f2b01e', '#1f5d50']]
const SKIN = ['#8d5a36', '#a86f45', '#74462a', '#bd8556']
const rnd = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }
const person = (i, cast) => {
  const [a, b] = CLOTH[Math.floor(rnd(i) * 7)], kinds = cast.split(' ')
  return { a, b, k: cast === 'house' ? '#ffe9a8' : SKIN[Math.floor(rnd(i + 200) * 4)], h: '#22171c', x: +(rnd(i + 50) * 0.16 - 0.08).toFixed(2), y: +(rnd(i + 90) * 0.1 - 0.05).toFixed(2), kind: kinds[Math.floor(rnd(i + 400) * kinds.length)] }
}
let shown = ''
function crowd(n, cast) {
  const box = $('crowd')
  if (shown !== cast) {
    box.innerHTML = Array.from({ length: 100 }, (_, i) => { const p = person(i, cast); return `<svg style="--ca:${p.a};--cb:${p.b};--ck:${p.k};--x:${p.x * 100}%;--y:${p.y * 100}%"><use href="#${p.kind}"/></svg>` }).join('')
    shown = cast
  }
  ;[...box.children].forEach((e, i) => { e.style.setProperty('--t', `${i * 5}ms`); e.classList.toggle('on', i < n) })
}

/* ---------- Draw ---------- */
function story() {
  const k = ORDER[s.f], [c, cast] = F[k], [, who, yes, note] = W(s.f), old = was(s.i, s.f), back = s.before && old !== null, v = back ? old : val(s.i, s.f), m = back ? wasMark(s.i, s.f) : mark(s.i, s.f)
  document.documentElement.dataset.sky = SKY[c]
  $('story').style.setProperty('--p', s.f / (ORDER.length - 1))
  $('place').textContent = name(s.i)
  const n = people(s.i)
  $('facts').innerHTML = [state(s.i), lang === 'hi' ? english(s.i) : hindi(s.i), lang === 'en' && also(s.i) && T.also(also(s.i)), n && T.people(n >= 1e5 ? T.lakh((n / 1e5).toFixed(1)) : n.toLocaleString('en-IN'))].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join('')
  if (v === null) {
    $('say').innerHTML = T.noSay(esc(who))
    crowd(0, cast)
  } else {
    $('say').innerHTML = T.say(words(v, s.f), esc(who), esc(yes))
    crowd(of100(v, s.f), cast)
  }
  $('say').classList.toggle('long', v === null || words(v, s.f).length > 3)
  const bits = []
  if (v !== null) bits.push(ratio(s.f) ? T.ratio(show(v, s.f)) : back ? T.sayBefore(v, val(s.i, s.f)) : T.survey(v, MID[s.f]) + (old === null ? '' : ' ' + T.was(old)))
  if (m === 's') bits.push(T.rough)
  if (note) bits.push(note)
  $('about').textContent = bits.join(' ')
  $('crowd').setAttribute('aria-label', v === null ? T.noFigure : T.crowd(words(v, s.f)))
  $('chapters').innerHTML = T.chapters.map((x, i) => {
    const mine = ORDER.map((q, f) => [q, f]).filter(([q]) => F[q][0] === i)
    return `<button type="button" data-f="${mine[0][1]}" ${i === c ? 'aria-current="step"' : ''}>${x}<i>${mine.map(([, f]) => `<u class="${f <= s.f ? 'did' : ''}"></u>`).join('')}</i></button>`
  }).join('')
  $('count').textContent = T.count(s.f + 1, ORDER.length)
  $('prev').disabled = s.f === 0
  $('next').textContent = s.f === ORDER.length - 1 ? T.again : T.next
  $('when').hidden = moved(s.i, s.f) === null
  $('share').hidden = v === null
  $('when').setAttribute('aria-label', T.when)
  ;[...$('when').children].forEach((b) => { b.textContent = b.dataset.w ? T.before : T.now; b.setAttribute('aria-pressed', !!b.dataset.w === back) })
}

const place = (i, f) => {
  const lo = below(i, f), hi = above(i, f), tot = SORTED[f].length - 1
  return hi === 0 ? (lo === tot ? T.top : T.topJoint) : lo === 0 ? (hi === tot ? T.low : T.lowJoint)
    : lo >= hi ? T.higher(lo, tot) : T.lower(hi, tot)
}
function stand() {
  $('standT').textContent = T.stand(name(s.i))
  const pick = [], used = {}
  const r = ORDER.map((_, f) => f).filter((f) => val(s.i, f) !== null && mark(s.i, f) === '.' && !ratio(f))
    .map((f) => ({ f, x: Math.max(below(s.i, f), above(s.i, f)) / SORTED[f].length, gap: Math.abs(val(s.i, f) - MID[f]) })).filter((o) => o.gap >= 1).sort((a, b) => b.x - a.x || b.gap - a.gap)
  for (const o of r) { const c = F[ORDER[o.f]][0]; if (pick.length < 4 && (used[c] = (used[c] || 0) + 1) <= 2) pick.push(o.f) }
  $('cards').innerHTML = pick.map((f) => { const v = val(s.i, f); return `<button type="button" data-f="${f}"><strong>${v}%</strong><b>${esc(W(f)[0])}</b><span class="mini"><i style="width:${v}%"></i><em style="left:${MID[f]}%"></em></span><small>${place(s.i, f)}${T.end} ${T.middle(MID[f])}</small></button>` }).join('')
}

const quant = (f, v) => { const a = SORTED[f]; let q = 0; for (const p of [0.2, 0.4, 0.6, 0.8]) if (v >= a[Math.floor(p * a.length)]) q++; return q }
// Join the 2011 borders to the survey districts by Census code
const CODE = new Map(D.d.map((x, i) => [x[7], i]).filter(([c]) => c)), AT = M.areas.map((x) => CODE.get(x[0]) ?? -1), SHAPE = {}
AT.forEach((i, n) => { if (i >= 0) SHAPE[i] = M.areas[n] })
$('map').innerHTML = `<svg id="india" role="group" aria-label="Map of India by district. The list has the same figures."><defs><pattern id="stripes" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" class="s1"/><rect width="3" height="8" class="s2"/></pattern></defs><g id="areas">${M.areas.map((x, n) => `<path d="${x[2]}" data-n="${n}"><title></title></path>`).join('')}</g><path id="lines" d="${M.states.join('')}"/><path id="outline"/><path id="ring"/></svg>`
const AREA = [...$('areas').children]
function where() {
  const f = s.f, ch = s.change && COL4[f] >= 0, get = ch ? moved : val, v = get(s.i, f), st = s.st ?? D.d[s.i][1]
  const say = (x) => (x === null ? (ch ? T.noEarlier : T.noFigure) : ch ? T.points(x) : show(x, f)), paint = (x) => (ch ? 'c' + (x <= -15 ? 0 : x <= -5 ? 1 : x < 5 ? 2 : x < 15 ? 3 : 4) : 'q' + quant(f, x))
  $('whereT').textContent = W(f)[0]
  $('whereP').textContent = (s.change && !ch ? T.changeNo + ' ' : '') + (ch && v !== null ? T.moved(name(s.i), was(s.i, f), val(s.i, f), v ? T.unit(v) : T.same) : (v === null ? (ch ? T.changeNone(name(s.i)) : T.noFor(name(s.i))) : `${name(s.i)}: ${show(v, f)}${T.end} ${place(s.i, f)}${T.end}`))
  $('view').value = s.change ? 'change' : 'now'
  $('fact').value = ORDER[f]
  // How all districts spread out
  const a = ch ? D.d.map((_, i) => moved(i, f)).filter((x) => x !== null) : SORTED[f], most = ch ? Math.ceil(Math.max(...a.map(Math.abs)) / 25) * 25 : 0, pc = ratio(f) || ch ? '' : '%', num = (x) => (ch ? T.points(x) : x.toLocaleString('en-IN')) + pc
  const lo = ch ? -most : ratio(f) ? 600 : 0, hi = ch ? most : ratio(f) ? 1500 : 100, nb = 50, w = (hi - lo) / nb, bins = Array(nb).fill(0), at = (x) => Math.min(nb - 1, Math.floor((x - lo) / w))
  a.forEach((x) => bins[at(x)]++)
  const top = Math.max(...bins), me = v === null ? -1 : at(v)
  $('hist').innerHTML = `<p>${ch ? T.histChange : T.hist}${me < 0 ? '' : T.red(esc(name(s.i)))}</p><div class="bins">${bins.map((n, b) => `<span title="${T.bin(num(+(lo + b * w).toFixed(0)).replace('%', ''), num(+(lo + (b + 1) * w).toFixed(0)), n)}" class="${b === me ? 'me' : ''}"><i style="height:${n ? Math.max(3, (100 * n) / top) : 0}%"></i></span>`).join('')}</div><div class="ends">${[lo, (lo + hi) / 2, hi].map((x) => `<span>${num(x)}</span>`).join('')}</div>`
  // Map: the shapes are drawn once; only colours change
  AREA.forEach((e, n) => { const t = AT[n]; e.setAttribute('class', t < 0 ? 'qx' : get(t, f) === null ? 'qn' : paint(get(t, f))); e.firstChild.textContent = t < 0 ? (M.areas[n][1] < 0 ? T.notSurveyed : T.changed(stateName(M.areas[n][1]))) : `${full(t)}: ${say(get(t, f))}` })
  $('ring').setAttribute('d', SHAPE[s.i] ? SHAPE[s.i][2] : '')
  $('outline').setAttribute('d', M.states[st])
  const b = s.zoom ? $('outline').getBBox() : { x: 0, y: 0, width: 1000, height: M.h }, pad = Math.max(b.width, b.height) * 0.05 + 2
  $('india').setAttribute('viewBox', `${b.x - pad} ${b.y - pad} ${b.width + 2 * pad} ${b.height + 2 * pad}`)
  $('zoom').textContent = s.zoom ? T.allIndia : T.zoom(stateName(st))
  const cut = [0.2, 0.4, 0.6, 0.8].map((p) => a[Math.floor(p * a.length)])
  $('key').innerHTML = `<div class="keys">${ch ? T.steps.map((x, q) => `<span><i class="c${q}"></i>${x}</span>`).join('') + `<span>(${T.pts})</span><span><i class="qn"></i>${T.noEarlier}</span>` : [0, 1, 2, 3, 4].map((q) => `<span><i class="q${q}"></i>${q === 0 ? T.under(show(cut[0], f)) : q === 4 ? T.orMore(show(cut[3], f)) : T.range(cut[q - 1], show(cut[q], f))}</span>`).join('')}<span><i class="hatch"></i>${T.striped}</span></div>`
  $('state').value = st
  const order = (i) => get(i, f) ?? -999, rows = D.d.map((x, i) => i).filter((i) => D.d[i][1] === st).sort((p, q) => order(q) - order(p))
  const bar = (x) => (x === null ? '' : ch ? `<i style="margin-left:${50 + (Math.min(0, x) / most) * 50}%;width:${(Math.abs(x) / most) * 50}%"></i>` : `<i style="width:${(x / hi) * 100}%"></i>`)
  $('list').innerHTML = rows.map((i) => `<li><button type="button" data-i="${i}" ${i === s.i ? 'aria-current="true"' : ''}><span>${esc(name(i))}</span><span class="bar${ch ? ' mid' : ''}">${bar(get(i, f))}</span><b>${get(i, f) === null ? T.none : say(get(i, f))}</b></button></li>`).join('')
  $('list').querySelector('[aria-current]')?.parentNode.scrollIntoView && ($('list').scrollTop = Math.max(0, ($('list').querySelector('[aria-current]')?.parentNode.offsetTop ?? 0) - $('list').clientHeight / 2))
}

const SD = SORTED.map((a) => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length) })
const far = (i, j) => { let t = 0, n = 0; for (let f = 0; f < ORDER.length; f++) { const a = val(i, f), b = val(j, f); if (a === null || b === null) continue; t += ((a - b) / SD[f]) ** 2; n++ } return Math.sqrt(t / n) }
// Straight-line distance between the centres of two districts, in km
const km = (i, j) => { const r = Math.PI / 180, [, , , a, b] = SHAPE[i], [, , , c, d] = SHAPE[j]; return 12742 * Math.asin(Math.sqrt(Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2)) }
function near() {
  $('nearT').textContent = T.near(name(s.i))
  const all = SHAPE[s.i] ? Object.keys(SHAPE).map(Number).filter((j) => j !== s.i).map((j) => [j, km(s.i, j)]).filter(([, d]) => d >= 60 && d <= 140) : []
  if (!all.length) { $('nearP').textContent = SHAPE[s.i] ? T.nearNone : T.nearUnknown(name(s.i)); $('gaps').innerHTML = ''; return }
  $('nearP').textContent = T.nearSay(all.length)
  const best = ORDER.map((_, f) => { const a = val(s.i, f); let r = null; if (a === null || mark(s.i, f) === 's' || ratio(f)) return null; for (const [j, d] of all) { const b = val(j, f); if (b === null || mark(j, f) === 's') continue; const g = Math.abs(a - b) / SD[f]; if (!r || g > r.g) r = { f, j, d, g } } return r }).filter(Boolean).sort((x, y) => y.g - x.g)
  const used = {}, pick = best.filter((x) => { const c = F[ORDER[x.f]][0]; return (used[c] = (used[c] || 0) + 1) <= 1 }).slice(0, 4)
  $('gaps').innerHTML = pick.map(({ f, j, d }) => `<div><h3>${esc(W(f)[0])}</h3>${[[s.i, 'a', T.here], [j, 'b', T.away(Math.round(d))]].map(([i, c, t]) => `<p><span>${c === 'b' ? `<button type="button" data-i="${i}">${esc(name(i))}</button>` : `<b>${esc(name(i))}</b>`} <span style="white-space:nowrap">${t}</span></span><span class="ln"><i class="${c}" style="width:calc((100% - 66px)*${val(i, f) / 100})"></i><b>${show(val(i, f), f)}</b></span></p>`).join('')}</div>`).join('')
}
function change() {
  $('changeT').textContent = T.changeT(name(s.i))
  const all = ORDER.map((_, f) => f).filter((f) => moved(s.i, f) !== null).sort((a, b) => sure(s.i, b) - sure(s.i, a) || Math.abs(moved(s.i, b)) - Math.abs(moved(s.i, a)))
  $('changeP').textContent = all.length ? !sure(s.i, all[0]) ? T.changeSmall(name(s.i)) : T.changeSay(W(all[0])[0], was(s.i, all[0]), val(s.i, all[0])) : T.changeNone(name(s.i))
  $('moves').innerHTML = (all.length ? `<p class="legend"><span><i class="then"></i>${T.before}</span><span><i class="dot"></i>${T.now}</span></p>` : '') + `<div>${all.map((f) => { const a = was(s.i, f), b = val(s.i, f), d = moved(s.i, f); return `<button type="button" data-f="${f}" class="${sure(s.i, f) ? '' : 'pale'}"><span>${esc(W(f)[0])}</span><span class="track" title="${a}% → ${b}%"><u style="left:${Math.min(a, b)}%;width:${Math.abs(b - a)}%"></u><i class="then" style="left:${a}%"></i><i class="dot" style="left:${b}%"></i></span><span class="num">${a}% → <b>${b}%</b></span></button>` }).join('')}</div>`
}
const twins = new Map()
const twin = (i) => { if (!twins.has(i)) { let b = -1, m = 1e9; for (let j = 0; j < N; j++) if (D.d[j][1] !== D.d[i][1]) { const x = far(i, j); if (x < m) { m = x; b = j } } twins.set(i, b) } return twins.get(i) }
function pair() {
  const t = twin(s.i), j = s.j ?? t, close = j === t
  $('pairT').textContent = close ? T.match(full(j)) : T.both(name(s.i), name(j))
  $('pairP').textContent = close ? T.matchSay(ORDER.filter((_, f) => val(s.i, f) !== null && val(j, f) !== null).length, state(s.i), name(s.i)) : T.beside(full(s.i), full(j))
  $('find2').value = full(j); $('twin').hidden = close
  const same = name(s.i) === name(j), A = same ? full(s.i) : name(s.i), B = same ? full(j) : name(j)
  $('legend').innerHTML = `<span><i class="a"></i>${esc(A)}</span><span><i class="b"></i>${esc(B)}</span>`
  $('table').innerHTML = T.chapters.map((c, n) => `<section><h3>${c}</h3>${ORDER.map((k, f) => f).filter((f) => F[ORDER[f]][0] === n).map((f) => {
    const a = val(s.i, f), b = val(j, f), max = ratio(f) ? 1500 : 100, line = (v, c, m) => `<span class="ln"><i class="${c}" style="width:calc((100% - 66px)*${(v ?? 0) / max})"></i><b>${v === null ? T.none : show(v, f)}${m === 's' ? '*' : ''}</b></span>`
    return `<div class="row"><span>${esc(W(f)[0])}</span><div>${line(a, 'a', mark(s.i, f))}${line(b, 'b', mark(j, f))}</div></div>`
  }).join('')}</section>`).join('') + (ORDER.some((_, f) => mark(s.i, f) === 's' || mark(j, f) === 's') ? `<p class="fine">${T.roughStar}</p>` : '')
}
function save() { try { localStorage.setItem(KEY, JSON.stringify({ i: slug(s.i), f: ORDER[s.f], lang })) } catch { /* fine without */ } }
// English page text comes from index.html, Hindi from text.js
const PAGE = Object.fromEntries([...document.querySelectorAll('[data-t]')].map((e) => [e.dataset.t, e.innerHTML]))
function speak(l) {
  lang = l; T = TEXT[l]; document.documentElement.lang = l
  document.querySelectorAll('[data-t]').forEach((e) => { e.innerHTML = l === 'hi' ? T.page[e.dataset.t] : PAGE[e.dataset.t] })
  $('lang').textContent = T.other; $('lang').lang = l === 'hi' ? 'en' : 'hi'
  $('india').setAttribute('aria-label', T.mapLabel)
  $('viewL').textContent = T.view
  $('view').innerHTML = `<option value="now">${T.viewNow}</option><option value="change">${T.viewChange}</option>`
  $('fact').innerHTML = T.chapters.map((c, n) => `<optgroup label="${c}">${ORDER.filter((k) => F[k][0] === n).map((k) => `<option value="${k}">${esc(T.facts[k][0])}</option>`).join('')}</optgroup>`).join('')
  $('state').innerHTML = D.states.map((n, t) => `<option value="${t}">${esc(stateName(t))}</option>`).join('')
}
function draw() { $('find').value = full(s.i); story(); stand(); change(); near(); where(); pair(); save() }
const hash = () => '#' + slug(s.i) + (lang === 'hi' ? '-hi' : '')  // a link ending in -hi opens in Hindi
function go(i, j = null) { s.i = i; s.j = j; s.before = false; if (j === null) s.st = null; try { history.replaceState(null, '', hash()) } catch { /* fine without */ } draw() }
function fact(f) { s.f = f; s.before = false; story(); where(); save() }

/* ---------- Search boxes ---------- */
// Hindi is matched whether or not dots and moon-dots are typed
const plain = (t) => t.normalize('NFC').toLowerCase().replace(/\u093c/g, '').replace(/\u0901/g, '\u0902').replace(/[^a-z0-9 \u0900-\u097f]/g, '')
const INDEX = D.d.map((_, i) => [english(i), also(i), hindi(i), D.states[D.d[i][1]], TEXT.hi.states[D.states[D.d[i][1]]]].map(plain))
function combo(inp, list, pick, current) {
  let hits = [], at = 0
  const close = () => { list.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant') }
  const paint = () => { list.innerHTML = hits.length ? hits.map((i, n) => `<li role="option" id="${list.id}-${n}" data-i="${i}" aria-selected="${n === at}">${esc(name(i))} <small>${esc(state(i))}${lang === 'hi' ? `, ${esc(english(i))}` : also(i) ? `, ${T.also(esc(also(i)))}` : ''}</small></li>`).join('') : `<li class="none">${T.notFound}</li>`; list.hidden = false; inp.setAttribute('aria-expanded', 'true'); if (hits.length) { inp.setAttribute('aria-activedescendant', `${list.id}-${at}`); list.children[at].scrollIntoView({ block: 'nearest' }) } }
  const look = () => { const q = plain(inp.value).trim(); if (!q) return close(); hits = INDEX.map((t, i) => [t.slice(0, 3).includes(q) ? -1 : t.slice(0, 3).some((x) => x.startsWith(q)) ? 0 : t.slice(0, 3).some((x) => x.includes(' ' + q)) ? 1 : t[3].startsWith(q) || (t[0] + ' ' + t[3]).startsWith(q) ? 2 : t.some((x) => x.includes(q)) ? 3 : 9, i]).filter(([r]) => r < 9).sort((a, b) => a[0] - b[0]).slice(0, 60).map(([, i]) => i); at = 0; paint() }
  const take = (i) => { close(); inp.blur(); pick(i) }
  inp.addEventListener('focus', () => inp.select())
  inp.addEventListener('input', look)
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { inp.value = full(current()); close() }
    if (list.hidden || !hits.length) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; paint() }
    if (e.key === 'Enter') { e.preventDefault(); take(hits[at]) }
  })
  inp.addEventListener('blur', () => { close(); inp.value = full(current()) })
  list.addEventListener('pointerdown', (e) => e.preventDefault())
  list.addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) take(+li.dataset.i) })
}
combo($('find'), $('found'), go, () => s.i)
combo($('find2'), $('found2'), (j) => { if (j !== s.i) s.j = j; pair() }, () => s.j ?? twin(s.i))

/* ---------- Clicks ---------- */
$('any').onclick = () => { let i; do i = Math.floor(Math.random() * N); while (i === s.i); go(i) }
$('next').onclick = () => fact((s.f + 1) % ORDER.length)
$('prev').onclick = () => fact(Math.max(0, s.f - 1))
$('chapters').onclick = (e) => { const b = e.target.closest('[data-f]'); if (b) fact(+b.dataset.f) }
$('cards').onclick = (e) => { const b = e.target.closest('[data-f]'); if (b) { fact(+b.dataset.f); $('story').scrollIntoView() } }
$('fact').onchange = (e) => fact(ORDER.indexOf(e.target.value))
$('state').onchange = (e) => { s.st = +e.target.value; where() }
$('map').onclick = (e) => { const p = e.target.closest('[data-n]'); if (!p) return; const i = AT[+p.dataset.n], t = M.areas[+p.dataset.n][1]; if (i >= 0) go(i); else if (t >= 0) { s.st = t; where() } }
$('view').onchange = (e) => { s.change = e.target.value === 'change'; where() }
$('when').onclick = (e) => { const b = e.target.closest('button'); if (b) { s.before = !!b.dataset.w; story() } }
$('moves').onclick = (e) => { const b = e.target.closest('[data-f]'); if (b) { fact(+b.dataset.f); $('story').scrollIntoView() } }
$('zoom').onclick = () => { s.zoom = !s.zoom; where() }
$('gaps').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) { s.j = +b.dataset.i; pair(); $('pair').scrollIntoView() } }
$('list').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) { go(+b.dataset.i); $('story').scrollIntoView() } }
$('twin').onclick = () => { s.j = null; pair() }
/* ---------- Pictures to share ---------- */
let kind = 'one', picture = null, turn = 0
function card() {
  const f = s.f, [, cast] = F[ORDER[f]], [title, who, yes] = W(f), old = was(s.i, f), back = s.before && old !== null, now = val(s.i, f), v = back ? old : now
  const address = location.protocol === 'https:' && !inClaude ? (location.host + location.pathname).replace(/\/(index\.html)?$/, '') : ''
  const base = { address, place: name(s.i), state: state(s.i), people: (i) => person(i, cast) }, credit = (y) => [T.credit(y), '100 Lives']
  if (kind === 'two') return { ...base, title, lead: T.ofEvery(who), rest: '', note: `${old}% → ${now}%.${sure(s.i, f) ? '' : ' ' + T.maybe}`.replace('%.', '%' + T.end), foot: credit(`${T.before}, ${T.now}`), crowds: [[old, T.before], [now, T.now]].map(([x, year]) => ({ n: of100(x, f), big: words(x, f), year })) }
  const rough = (back ? wasMark(s.i, f) : mark(s.i, f)) === 's' ? ' ' + T.rough : ''
  return { ...base, title: '', lead: lang === 'hi' ? T.ofEvery(who) : '', rest: lang === 'hi' ? yes : `${T.ofEvery(who).replace('Of', 'of')} ${yes}`, note: (ratio(f) ? T.ratio(show(v, f)) : back ? T.sayBefore(v, now) : T.survey(v, MID[f])) + rough, foot: credit(back ? T.before : T.now), crowds: [{ n: of100(v, f), big: words(v, f), year: '' }] }
}
async function paintCard() {
  const mine = ++turn, c = card(), canvas = document.createElement('canvas')
  $('keepIt').disabled = true
  ;[...$('kinds').children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === kind))
  await window.L100DRAW(canvas, c)
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'))
  if (mine !== turn || !blob) return
  picture = new File([blob], `100-lives-${slug(s.i)}-${ORDER[s.f].replace(/_/g, '-')}${kind === 'two' ? '-change' : ''}.png`, { type: 'image/png' })
  const src = canvas.toDataURL('image/png')
  $('shot').src = src
  $('shot').alt = [c.place, c.state, c.title, c.lead, ...c.crowds.map((x) => `${x.year} ${x.big}`), c.rest, c.note].filter(Boolean).join(', ')
  $('keepIt').disabled = false
}
// In Claude the page asks Claude to save the file. Elsewhere, phones open their share menu and computers download it.
const inClaude = !!window.claude?.use
let saver = null
if (inClaude) window.claude.use('downloads').then((d) => { saver = d; $('keepIt').hidden = !d }).catch(() => {})
$('keepIt').hidden = inClaude
$('share').onclick = () => { kind = 'one'; $('kinds').hidden = moved(s.i, s.f) === null; $('shot').removeAttribute('src'); $('told').textContent = T.hold; $('card').showModal(); paintCard() }
$('kinds').onclick = (e) => { const b = e.target.closest('button'); if (b) { kind = b.dataset.k; paintCard() } }
$('shut').onclick = () => $('card').close()
$('card').onclick = (e) => { if (e.target === $('card')) $('card').close() }
$('keepIt').onclick = async () => {
  try {
    if (saver) await saver.save({ filename: picture.name, data: picture })
    else if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [picture] })) await navigator.share({ files: [picture] })
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(picture); a.download = picture.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000) }
    $('told').textContent = T.saved
  } catch { $('told').textContent = T.hold }
}
addEventListener('hashchange', () => { if (fromHash()) { speak(lang); draw() } })
$('lang').onclick = () => { speak(lang === 'hi' ? 'en' : 'hi'); go(s.i, s.j) }
addEventListener('keydown', (e) => { if ($('card').open || e.target.matches('input,select') || scrollY > innerHeight * 0.6) return; if (e.key === 'ArrowRight') $('next').click(); if (e.key === 'ArrowLeft') $('prev').click() })
speak(lang)
draw()
}
