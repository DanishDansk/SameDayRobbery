// The history corner: one timeline that compares all places, and a full page for each of them. No game rules in here.
import { HISTORY } from './history/index.js';
import { ATLAS } from './atlas.js';
import { DRAWINGS } from './drawings.js';
import { LOOK } from './sets.js';

const FROM = -3500, NOW = 2026, box = document.querySelector('#museum'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const pos = (y) => ((Math.max(y, FROM) - FROM) / (NOW - FROM)) * 100, span = (y) => (y >= NOW ? 'today' : y < 0 ? `${-y} BC` : y < 1000 ? `AD ${y}` : `${y}`), tone = (h) => LOOK[h.place].field;
const range = (e) => (e.from < 0 && e.to < 0 ? `${-e.from} to ${-e.to} BC` : `${span(e.from)} to ${e.to >= NOW ? 'today' : e.from >= 0 ? e.to : span(e.to)}`);
const at = (h, y) => h.eras.find((e) => y >= e.from && y < e.to) || (y >= NOW ? h.eras.at(-1) : null);
let leave = () => {}, watch = null, year = 1350;

const top = (left) => `<header class="mtop">${left}<button data-out>Main menu</button></header>`;
function show(html, label) { watch?.disconnect(); watch = null; box.innerHTML = html; box.scrollTop = 0; box.hidden = false; box.setAttribute('aria-label', label); box.querySelector('h1').focus({ preventScroll: true }); }

function all() {
  const ticks = [-3000, -2000, -1000, 1, 1000, 2000];
  show(`${top('<span></span>')}<main class="mwrap"><h1 tabindex="-1">History corner</h1><p class="lead">The real history of all 14 places in the game, from the first cities to today. Pick a place to read its full timeline, or move the year to see what was going on everywhere at once.</p>
    <section class="world" aria-label="All places on one timeline"><div class="pick"><span><label for="year">Year</label> <output id="when" for="year"></output></span><input id="year" type="range" min="${FROM}" max="${NOW}" step="1" value="${year}"></div>
      <div class="axis" aria-hidden="true"><i></i><div>${ticks.map((t) => `<span style="left:${pos(t)}%">${t < 0 ? `${-t} BC` : t === 1 ? 'AD 1' : t}</span>`).join('')}</div></div>
      <div class="rows">${HISTORY.map((h, i) => `<button class="lane" data-go="${i}" style="--p:${tone(h)}"><b>${h.name}</b><span class="track">${h.eras.map((e, k) => `<i class="${k % 2 ? 'odd' : ''}" style="left:${pos(e.from)}%;width:${pos(e.to) - pos(e.from)}%"></i>`).join('')}<u></u></span><em data-era="${i}"></em></button>`).join('')}</div></section>
    <p class="fine">Written from the sources listed on each page and from general historical knowledge. Dates before about 700 BC are approximate. Where experts disagree, the page says so. It hasn’t been checked by a historian, so look things up before you use them for school or work.</p></main>`, 'History corner');
  const move = () => { year = +box.querySelector('#year').value; box.querySelector('#when').textContent = year >= NOW ? 'Today' : year < 0 ? `${-year} BC` : year === 0 ? '1 BC' : span(year); box.querySelector('.world').style.setProperty('--x', pos(year) / 100); HISTORY.forEach((h, i) => { const e = at(h, year); box.querySelector(`em[data-era="${i}"]`).textContent = e ? e.name : year < h.eras[0].from ? 'Before this timeline' : 'Between two periods'; }); };
  box.querySelector('#year').addEventListener('input', move); move();
}

function map(h) {
  const m = ATLAS[h.place];
  return `<figure class="map"><svg viewBox="0 0 640 ${m.h}" role="img" aria-label="Map of ${h.name} with ${m.sites.map((s) => s[0].replace(' →', '')).join(', ')}"><rect width="640" height="${m.h}" fill="#cfe4ea"/><path d="${m.land}" fill="#f6eedb" stroke="#8d8a86" stroke-width=".8"/><path d="${m.lines}" fill="none" stroke="#b3a48d" stroke-width="1.1" stroke-dasharray="4 3"/>${m.seas.map(([t, x, y]) => `<text class="sea" x="${x}" y="${y}">${t}</text>`).join('')}${m.sites.map(([t, x, y, d, v], i) => `<g class="${i ? '' : 'main'}"><circle cx="${x}" cy="${y}" r="${i ? 4 : 6}"/><text x="${x + d * 9}" y="${y + 5 + v * 13}" text-anchor="${d > 0 ? 'start' : 'end'}">${t}</text></g>`).join('')}</svg><figcaption>Places from this page, with today’s coastlines and borders. Some borders are disputed. Map data: Natural Earth.</figcaption></figure>`;
}

function place(i) {
  const h = HISTORY[i], [title, note, draw] = DRAWINGS[h.place], next = HISTORY[i + 1];
  show(`${top('<button data-all>All places</button>')}<div class="eraline" style="--p:${tone(h)}"><nav aria-label="Periods">${h.eras.map((e, k) => `<button data-jump="e${k}"><b>${e.name}</b><span>${range(e)}</span></button>`).join('')}<button data-jump="life"><b>Daily life</b><span>back then</span></button><button data-jump="debate"><b>Open questions</b><span>and sources</span></button></nav></div>
  <main class="mwrap place" style="--p:${tone(h)}"><div class="intro"><div><h1 tabindex="-1">${h.name}</h1><p class="lead">${h.line}</p>${h.intro.map((p) => `<p>${p}</p>`).join('')}<dl>${h.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>${map(h)}</div>
  ${h.eras.map((e, k) => `<section class="era" id="e${k}"><h2>${e.name}<span>${range(e)}</span></h2><ol>${e.events.map(([w, t, p]) => `<li><time>${w}</time><div><h3>${t}</h3><p>${p}</p></div></li>`).join('')}</ol></section>`).join('')}
  <section class="extra" id="life"><h2>Daily life back then</h2><div class="cols">${h.life.map(([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`).join('')}</div>
  <figure class="scale"><figcaption><b>${title}</b> ${note}</figcaption>${draw()}<p class="fine">Simplified drawing, to scale.</p></figure></section>
  <section class="extra" id="debate"><h2>What experts still argue about</h2><div class="cols">${h.debate.map(([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`).join('')}</div>
  <h2>Read more</h2><ul class="src">${h.read.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a></li>`).join('')}</ul></section>
  <div class="mend"><button data-all>All places</button>${next ? `<button class="go" data-go="${i + 1}">Next: ${next.name}</button>` : ''}</div></main>`, h.name);
  // A label that would run off the map goes to the other side of its dot.
  for (const g of box.querySelectorAll('.map g')) { const t = g.querySelector('text'), c = +g.querySelector('circle').getAttribute('cx'), b = t.getBBox(); if (b.x < 3 || b.x + b.width > 637) { const right = b.x < 3; t.setAttribute('x', c + (right ? 9 : -9)); t.setAttribute('text-anchor', right ? 'start' : 'end'); } }
  // Mark the period that is on screen, and keep its button in view.
  const nav = box.querySelector('.eraline nav'), tabs = [...nav.children]; let cur = null;
  const mark = () => { const line = box.getBoundingClientRect().top + 190; let on = null; for (const b of tabs) if (box.querySelector(`#${b.dataset.jump}`).getBoundingClientRect().top <= line) on = b; if (box.scrollTop + box.clientHeight >= box.scrollHeight - 4) on = tabs.at(-1); if (on === cur) return; cur = on; tabs.forEach((b) => (b === on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))); if (on) nav.scrollTo({ left: on.offsetLeft - nav.clientWidth / 2 + on.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); };
  box.addEventListener('scroll', mark, { passive: true }); watch = { disconnect: () => box.removeEventListener('scroll', mark) }; mark();
}

box.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if ('out' in b.dataset) close(); else if ('all' in b.dataset) all(); else if (b.dataset.go) place(+b.dataset.go); else if (b.dataset.jump) box.querySelector(`#${b.dataset.jump}`).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
});
export function open(name, done) { leave = done; const i = HISTORY.findIndex((h) => h.place === name); if (i < 0) all(); else place(i); }
export function back() { if (box.querySelector('.place')) all(); else close(); }
export function close() { watch?.disconnect(); watch = null; box.hidden = true; box.textContent = ''; leave(); }
