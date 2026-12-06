/* Mountain Residence 301 – zajednički JS (bez servera, radi na GitHub Pages) */
(() => {
'use strict';

/* ---------- KONSTANTE (menjati samo ovde) ---------- */
const PHONE = '381606432064';            // telefon, Viber i WhatsApp
const WHATSAPP = true;                   // [PROVERITI] da li je isti broj na WhatsApp-u; false = sakrij WhatsApp
const MAX_GUESTS = 5;
// [PROVERITI] zauzete noći sa oglasa
const BOOKED_DATES = ['2026-12-27','2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03'];
const MAP_QUERY = 'Vila Nikola, Jovana Cvijića 44, Kopaonik';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const conn = navigator.connection || {};
const slowNet = !!(conn.saveData || /2g/.test(conn.effectiveType || ''));
const desktop = () => innerWidth > 960;
const canVideo = () => !reduced && !slowNet && desktop();
const store = {
  get(s, k) { try { return window[s].getItem(k); } catch (e) { return null; } },
  set(s, k, v) { try { v === null ? window[s].removeItem(k) : window[s].setItem(k, v); } catch (e) {} }
};

/* ---------- TEKSTOVI ZA JS ---------- */
const T = {
  sr: {
    hello: 'Zdravo, zanima me apartman 301 u Vili Nikola na Kopaoniku.',
    intro: 'Zdravo, zanima me apartman 301 (Vila Nikola, Kopaonik).',
    arrival: 'Dolazak', departure: 'odlazak', pick: '(izaberite datum)',
    nights: n => (n % 10 === 1 && n % 100 !== 11) ? 'noć' : 'noći',
    guests: 'Osoba', adults: 'odraslih', kids: 'dece', ski: 'Skije', yes: 'da', no: 'ne', name: 'Ime', note: 'Poruka',
    eDates: 'Izaberite dolazak i odlazak.', ePast: 'Datum dolaska je u prošlosti.', eOrder: 'Odlazak mora biti posle dolaska.',
    eBooked: 'U tom terminu je apartman zauzet (precrtani dani). Izaberite drugi.', eMax: 'Apartman prima najviše 5 osoba.',
    copied: 'Poruka je kopirana. Otvorite Viber i nalepite.', copiedShort: 'Kopirano', copyFail: 'Kopiranje nije uspelo. Označite tekst i kopirajte ga.',
    opening: 'Otvaramo aplikaciju sa porukom. Ništa nije poslato dok ne pritisnete Pošalji u aplikaciji.',
    booked: 'zauzeto', mapTitle: 'Mapa: Vila Nikola, Jovana Cvijića 44, Kopaonik',
    week: ['Po','Ut','Sr','Če','Pe','Su','Ne'], locale: 'sr-Latn-RS'
  },
  en: {
    hello: "Hello, I'm interested in apartment 301 in Vila Nikola on Kopaonik.",
    intro: "Hello, I'm interested in apartment 301 (Vila Nikola, Kopaonik).",
    arrival: 'Arrival', departure: 'departure', pick: '(choose a date)',
    nights: n => n === 1 ? 'night' : 'nights',
    guests: 'Guests', adults: 'adults', kids: 'children', ski: 'Skis', yes: 'yes', no: 'no', name: 'Name', note: 'Message',
    eDates: 'Choose arrival and departure.', ePast: 'The arrival date is in the past.', eOrder: 'Departure must be after arrival.',
    eBooked: 'The apartment is taken on those dates (crossed-out days). Please pick others.', eMax: 'The apartment sleeps 5 at most.',
    copied: 'Message copied. Open Viber and paste it.', copiedShort: 'Copied', copyFail: 'Copying failed. Select the text and copy it.',
    opening: 'Opening the app with your message. Nothing is sent until you press Send in the app.',
    booked: 'taken', mapTitle: 'Map: Vila Nikola, Jovana Cvijića 44, Kopaonik',
    week: ['Mo','Tu','We','Th','Fr','Sa','Su'], locale: 'en-GB'
  }
};
let lang = /[?&]lang=en/.test(location.search) ? 'en' : /[?&]lang=sr/.test(location.search) ? 'sr' : (store.get('localStorage', 'mr301-lang') || 'sr');
const t = () => T[lang];

/* ---------- LINKOVI ---------- */
const waUrl = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
const viberUrl = text => `viber://chat?number=%2B${PHONE}` + (text ? `&draft=${encodeURIComponent(text)}` : '');
function hydrateContacts() {
  $$('[data-wa]').forEach(a => { a.href = waUrl(t().hello); if (!WHATSAPP) a.hidden = true; });
  $$('[data-viber]').forEach(a => { a.href = viberUrl(); });
  $$('[data-send="wa"]').forEach(b => { if (!WHATSAPP) b.hidden = true; });
}

/* ---------- JEZIK ---------- */
const ATTRS = [['alt', 'enAlt'], ['aria-label', 'enAria'], ['content', 'enContent'], ['placeholder', 'enPlaceholder']];
function applyLang(l) {
  lang = l;
  root.lang = l;
  $$('[data-en]').forEach(el => {
    if (el.dataset.sr === undefined) el.dataset.sr = el.innerHTML;
    el.innerHTML = l === 'en' ? el.dataset.en : el.dataset.sr;
  });
  ATTRS.forEach(([attr, key]) => {
    $$(`[data-${key.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}]`).forEach(el => {
      const srKey = 'sr' + key;
      if (el.dataset[srKey] === undefined) el.dataset[srKey] = el.getAttribute(attr) || '';
      el.setAttribute(attr, l === 'en' ? el.dataset[key] : el.dataset[srKey]);
    });
  });
  $$('meta[property="og:locale"]').forEach(m => m.content = l === 'en' ? 'en_GB' : 'sr_RS');
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  // interni linkovi nose jezik
  $$('a[href]').forEach(a => {
    const h = a.getAttribute('href');
    if (!/^[\w-]+\.html/.test(h)) return;
    const u = new URL(h, location.href);
    l === 'en' ? u.searchParams.set('lang', 'en') : u.searchParams.delete('lang');
    a.setAttribute('href', u.pathname.split('/').pop() + u.search + u.hash);
  });
  store.set('localStorage', 'mr301-lang', l);
  const u = new URL(location.href);
  l === 'en' ? u.searchParams.set('lang', 'en') : u.searchParams.delete('lang');
  history.replaceState(history.state, '', u);
  hydrateContacts();
  document.dispatchEvent(new CustomEvent('langchange'));
}
$$('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang)));
applyLang(lang);

/* ---------- NAV + MENI ---------- */
const nav = $('#nav');
const onScrollNav = () => nav && nav.classList.toggle('solid', scrollY > 40 || document.body.classList.contains('page'));
addEventListener('scroll', onScrollNav, { passive: true });
onScrollNav();
const burger = $('.burger'), menu = $('#menu');
function setMenu(open) {
  if (!burger) return;
  burger.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
  nav.classList.toggle('solid', !open && (scrollY > 40 || document.body.classList.contains('page')));
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) $('a', menu).focus();
}
burger && burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
menu && menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && menu && menu.classList.contains('open')) { setMenu(false); burger.focus(); } });

/* mobilna traka posle 1 s */

/* ---------- VRATA LIFTA (preloader + prelaz stranica) ---------- */
const doors = $('.doors');
const pageFloor = root.dataset.floorPage || '0';
function openDoors() {
  if (!doors) return;
  const seen = store.get('sessionStorage', 'mr301-seen');
  const going = store.get('sessionStorage', 'mr301-go');
  store.set('sessionStorage', 'mr301-seen', '1');
  store.set('sessionStorage', 'mr301-go', null);
  if (!root.classList.contains('doors-shut')) { startHero(); return; }
  $('.screen span', doors).textContent = going || pageFloor;
  const wait = seen ? 120 : 600;
  if (!seen) doors.classList.add('blink');
  setTimeout(() => {
    doors.classList.add('open');
    root.classList.remove('doors-shut');
    setTimeout(startHero, 250);
    setTimeout(() => doors.classList.remove('open', 'blink'), 580);
  }, wait);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || reduced || !doors || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || !/\.html$|\/$/.test(u.pathname)) return;
  if (u.pathname === location.pathname) return; // isto stranica: samo skrol
  e.preventDefault();
  const floor = a.dataset.floorTo || ({ 'index.html': '0', 'kopaonik.html': '2', 'apartman.html': '3', 'upit.html': '301', 'privatnost.html': '-1' })[u.pathname.split('/').pop() || 'index.html'] || '0';
  store.set('sessionStorage', 'mr301-go', floor);
  $('.screen span', doors).textContent = floor;
  doors.classList.remove('open');
  doors.classList.add('closing');
  setTimeout(() => { location.href = u.href; }, 320);
});
addEventListener('pageshow', e => { if (e.persisted && doors) { doors.classList.remove('closing'); root.classList.remove('doors-shut'); } });

/* ---------- POSMATRAČI ---------- */
function onSee(els, fn, opts = { threshold: .25 }) {
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) return els.forEach(fn);
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { fn(en.target); io.unobserve(en.target); } }), opts);
  els.forEach(el => io.observe(el));
}
onSee($$('.anim:not(#hero-copy), .stag'), el => el.classList.add('go'));
// clip-path skriva element od posmatrača, zato se posmatra roditelj
onSee($$('.reveal-door').map(el => el.parentElement), p => {
  const r = $('.reveal-door', p);
  $$('img', r).forEach(i => { i.loading = 'eager'; }); // lazy slika u isečenom elementu se inače ne učita
  r.classList.add('go');
}, { threshold: .2, rootMargin: '0px 0px 200px 0px' });
onSee($$('.shot'), el => el.classList.add('seen'), { threshold: .3 });
onSee($$('.gap'), el => el.classList.add('run'), { rootMargin: '0px 0px -45% 0px' });

/* ---------- HERO ---------- */
let heroStarted = false;
function startHero() {
  if (heroStarted) return; heroStarted = true;
  const copy = $('#hero-copy');
  copy && copy.classList.add('go');
}

/* ---------- TRAKA KOPAONIKA ---------- */
const strip = $('#strip');
if (strip) {
  const track = $('.strip-track', strip);
  let down = false, sx = 0, sl = 0, moved = false;
  strip.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; strip.setPointerCapture(e.pointerId); down = true; moved = false; sx = e.clientX; sl = strip.scrollLeft; strip.classList.add('dragging'); });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; strip.scrollLeft = sl - dx; });
  addEventListener('pointerup', () => { down = false; strip.classList.remove('dragging'); });
  strip.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  // sama se lista u krug: sadržaj je dupliran, kad pređe polovinu vraća se za tačno pola (ne vidi se skok)
  if (!reduced) {
    [...track.children].forEach(f => { const c = f.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.inert = true; c.classList.add('seen'); track.append(c); });
    strip.style.scrollSnapType = 'none';
    let pos = strip.scrollLeft, last = 0, hold = false, visible = false, pauseUntil = 0;
    const SPEED = 45; // px u sekundi
    const pause = () => { pauseUntil = performance.now() + 2500; };
    strip.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold = true; });
    strip.addEventListener('pointerleave', () => { hold = false; });
    ['pointerdown', 'wheel', 'touchstart', 'focusin'].forEach(ev => strip.addEventListener(ev, pause, { passive: true }));
    const tick = now => {
      const dt = last ? Math.min(now - last, 100) : 0; last = now;
      const half = track.scrollWidth / 2;
      if (hold || down || now < pauseUntil) pos = strip.scrollLeft; // korisnik pomera: preuzmi njegovu poziciju
      else { pos += SPEED * dt / 1000; strip.scrollLeft = pos; }
      if (pos >= half) { pos -= half; strip.scrollLeft = pos; }
      if (visible) requestAnimationFrame(tick); else last = 0;
    };
    new IntersectionObserver(([en]) => { const was = visible; visible = en.isIntersecting; if (visible && !was) requestAnimationFrame(tick); }).observe(strip);
  }
}
// petlje se pokreću kad uđu u ekran i staju kad izađu
const loops = $$('video[data-src]:not(#hero-video)');
if (loops.length && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(en => {
    const v = en.target;
    if (en.isIntersecting && canVideo()) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }
    else if (!v.paused) v.pause();
  }), { threshold: .35 });
  loops.forEach(v => io.observe(v));
}

/* ---------- MAPA NA KLIK ---------- */
$$('[data-map]').forEach(b => b.addEventListener('click', () => {
  const box = b.nextElementSibling;
  if (!box.firstChild) {
    const f = document.createElement('iframe');
    f.src = `https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`;
    f.title = t().mapTitle; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    box.append(f);
  }
  box.hidden = false; b.hidden = true;
}));

/* ---------- PORUKA ---------- */
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmt = s => s ? s.split('-').reverse().join('.') : '';
const todayIso = iso(new Date());
const nightsBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
function nightsFree(a, b) {
  for (let d = parse(a); d < parse(b); d.setDate(d.getDate() + 1)) if (BOOKED_DATES.includes(iso(d))) return false;
  return true;
}
function validate(from, to, total) {
  if (!from || !to) return 'eDates';
  if (from < todayIso) return 'ePast';
  if (to <= from) return 'eOrder';
  if (!nightsFree(from, to)) return 'eBooked';
  if (total > MAX_GUESTS) return 'eMax';
  return null;
}
// vraća niz delova; {k,v} su vrednosti koje se ističu u pregledu
function buildParts(o) {
  const L = t(), p = [L.intro + ' '];
  p.push(L.arrival + ': ', { k: 'from', v: fmt(o.from) || L.pick }, ', ' + L.departure + ': ', { k: 'to', v: fmt(o.to) || L.pick });
  if (o.from && o.to && o.to > o.from) { const n = nightsBetween(o.from, o.to); p.push(' (', { k: 'n', v: `${n} ${L.nights(n)}` }, ')'); }
  p.push('. ' + L.guests + ': ', { k: 'total', v: String(o.total) });
  if (o.adults !== undefined) {
    p.push(' (' + L.adults + ': ', { k: 'adults', v: String(o.adults) });
    if (o.kids) p.push(', ' + L.kids + ': ', { k: 'kids', v: String(o.kids) });
    p.push(')');
  }
  p.push('.');
  if (o.ski) p.push(' ' + L.ski + ': ', { k: 'ski', v: o.ski === 'da' ? L.yes : L.no }, '.');
  if (o.name) p.push(' ' + L.name + ': ', { k: 'name', v: o.name }, '.');
  if (o.note) p.push('\n' + L.note + ': ', { k: 'note', v: o.note });
  return p;
}
const partsText = p => p.map(x => typeof x === 'string' ? x : x.v).join('');

async function copyText(s) {
  try { await navigator.clipboard.writeText(s); return true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove(); return ok;
  }
}
async function sendTo(app, text, statusEl, btn) {
  if (btn && !reduced) { btn.style.transform = 'scale(.97)'; setTimeout(() => btn.style.transform = '', 150); }
  if (app === 'wa') { window.open(waUrl(text), '_blank', 'noopener'); if (statusEl) statusEl.textContent = t().opening; return; }
  const copied = await copyText(text);
  let left = false;
  const mark = () => { left = true; };
  addEventListener('blur', mark, { once: true });
  setTimeout(() => {
    location.href = viberUrl(text);
    if (statusEl) statusEl.textContent = t().opening;
    setTimeout(() => {
      removeEventListener('blur', mark);
      if (!left && !document.hidden && statusEl) statusEl.textContent = copied ? t().copied : t().copyFail;
    }, 1600);
  }, 160);
}

/* mini forma na početnoj */
const mini = $('#mini');
if (mini) {
  const err = $('#mini-err');
  mini.from.min = todayIso; mini.to.min = todayIso;
  mini.from.addEventListener('change', () => { mini.to.min = mini.from.value || todayIso; });
  $$('[data-send]', mini).forEach(b => b.addEventListener('click', () => {
    const o = { from: mini.from.value, to: mini.to.value, total: +mini.guests.value };
    const e = validate(o.from, o.to, o.total);
    if (e) { err.textContent = t()[e]; (o.from ? mini.to : mini.from).focus(); return; }
    err.textContent = '';
    sendTo(b.dataset.send, partsText(buildParts(o)), err, b);
  }));
}

/* ---------- STRANICA UPIT ---------- */
const inq = $('#inq');
if (inq) {
  const S = { from: null, to: null, adults: 2, kids: 0, ski: 'ne', name: '', note: '' };
  const first = new Date(); first.setDate(1);
  let view = new Date(first);
  const cal = $('#cal'), errEl = $('#inq-err'), bubble = $('#bubble'), status = $('#status');
  const maxView = new Date(first); maxView.setMonth(maxView.getMonth() + 18);
  let prev = {};

  function monthTable(m) {
    const L = t();
    const y = m.getFullYear(), mo = m.getMonth();
    const title = new Intl.DateTimeFormat(L.locale, { month: 'long', year: 'numeric' }).format(m).replace(/\.$/, '');
    let h = `<div class="cal"><table><caption>${title}</caption><thead><tr>${L.week.map(w => `<th scope="col">${w}</th>`).join('')}</tr></thead><tbody><tr>`;
    const startDay = (new Date(y, mo, 1).getDay() + 6) % 7;
    const days = new Date(y, mo + 1, 0).getDate();
    for (let i = 0; i < startDay; i++) h += '<td></td>';
    for (let d = 1; d <= days; d++) {
      const s = `${y}-${pad(mo + 1)}-${pad(d)}`;
      const booked = BOOKED_DATES.includes(s);
      const past = s < todayIso;
      const asDeparture = S.from && !S.to && s > S.from && nightsFree(S.from, s);
      const dis = past || (booked && !asDeparture);
      const cls = [booked ? 'booked' : '', s === S.from || s === S.to ? 'sel' : '', S.from && S.to && s > S.from && s < S.to ? 'in' : ''].join(' ').trim();
      const label = new Intl.DateTimeFormat(L.locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(parse(s)) + (booked ? `, ${L.booked}` : '');
      h += `<td><button type="button" data-d="${s}" class="${cls}" aria-label="${label}" aria-pressed="${s === S.from || s === S.to}"${dis ? ' disabled' : ''}>${d}</button></td>`;
      if ((startDay + d) % 7 === 0 && d !== days) h += '</tr><tr>';
    }
    return h + '</tr></tbody></table></div>';
  }
  function renderCal(focusIso) {
    const m2 = new Date(view); m2.setMonth(m2.getMonth() + 1);
    $('#cal-months').innerHTML = monthTable(view) + monthTable(m2);
    $('#cal-prev').disabled = view <= first;
    $('#cal-next').disabled = view >= maxView;
    if (focusIso) { const b = $(`[data-d="${focusIso}"]`, cal); b && !b.disabled && b.focus(); }
  }
  cal.addEventListener('click', e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    const d = b.dataset.d;
    if (!S.from || S.to || d <= S.from) { S.from = d; S.to = null; }
    else if (nightsFree(S.from, d)) S.to = d;
    else { errEl.textContent = t().eBooked; return; }
    errEl.textContent = '';
    renderCal(d); update();
  });
  $('#cal-prev').addEventListener('click', () => { view.setMonth(view.getMonth() - 1); renderCal(); });
  $('#cal-next').addEventListener('click', () => { view.setMonth(view.getMonth() + 1); renderCal(); });

  // gosti
  $$('[data-step]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.key, dlt = +b.dataset.step;
    if (dlt > 0 && S.adults + S.kids >= MAX_GUESTS) { errEl.textContent = t().eMax; return; }
    S[k] = Math.max(k === 'adults' ? 1 : 0, S[k] + dlt);
    errEl.textContent = '';
    update();
  }));
  $$('input[name="ski"]').forEach(r => r.addEventListener('change', () => { S.ski = r.value; update(); }));
  $('#f-name').addEventListener('input', e => { S.name = e.target.value.trim(); update(); });
  $('#f-note').addEventListener('input', e => { S.note = e.target.value.trim(); update(); });

  let nightsShown = 0;
  function update() {
    $('#out-adults').textContent = S.adults;
    $('#out-kids').textContent = S.kids;
    $$('[data-step="1"]').forEach(b => b.setAttribute('aria-disabled', String(S.adults + S.kids >= MAX_GUESTS)));
    $('#from-out').textContent = fmt(S.from) || '–';
    $('#to-out').textContent = fmt(S.to) || '–';
    const n = S.from && S.to ? nightsBetween(S.from, S.to) : 0;
    const nEl = $('#nights-n');
    if (n !== nightsShown && !reduced) {
      const a = nightsShown, t0 = performance.now();
      const step = now => { const p = Math.min(1, (now - t0) / 400); nEl.textContent = Math.round(a + (n - a) * p); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    } else nEl.textContent = n;
    nightsShown = n;
    $('#nights-w').textContent = t().nights(n || 5);
    const parts = buildParts({ ...S, total: S.adults + S.kids });
    const now = {};
    bubble.innerHTML = parts.map(x => {
      if (typeof x === 'string') return esc(x);
      now[x.k] = x.v;
      return `<mark data-k="${x.k}">${esc(x.v)}</mark>`;
    }).join('');
    if (!reduced) $$('mark', bubble).forEach(m => {
      if (prev[m.dataset.k] !== undefined && prev[m.dataset.k] !== now[m.dataset.k]) {
        m.classList.add('hl'); requestAnimationFrame(() => requestAnimationFrame(() => m.classList.remove('hl')));
      }
    });
    prev = now;
  }
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const text = () => partsText(buildParts({ ...S, total: S.adults + S.kids }));
  function ok() {
    const e = validate(S.from, S.to, S.adults + S.kids);
    if (e) { errEl.textContent = t()[e]; $('#step-1').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); return false; }
    errEl.textContent = ''; return true;
  }
  $$('[data-send]', inq).forEach(b => b.addEventListener('click', () => { if (ok()) sendTo(b.dataset.send, text(), status, b); }));
  const cp = $('#copy');
  cp.addEventListener('click', async () => {
    const done = await copyText(text());
    const lbl = $('span', cp), old = lbl.innerHTML;
    if (done) { $('use', cp).setAttribute('href', 'icons.svg#check'); lbl.textContent = t().copiedShort; setTimeout(() => { $('use', cp).setAttribute('href', 'icons.svg#copy'); lbl.innerHTML = old; }, 1800); }
    else status.textContent = t().copyFail;
  });
  document.addEventListener('langchange', () => { status.textContent = ''; renderCal(); update(); });
  renderCal(); update();
}

/* ---------- GALERIJA + LIGHTBOX ---------- */
const lb = $('#lb');
const gal = $('#gal');
if (gal && lb) {
  const tabs = $$('.tabs [role="tab"]');
  // telefon: kategorije u jednom redu, strelice ga pomeraju
  const row = $('.tabs');
  if (row) {
    const prev = $('.tabs-arr.prev'), next = $('.tabs-arr.next');
    const upd = () => { prev.disabled = row.scrollLeft < 4; next.disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 4; };
    prev.addEventListener('click', () => row.scrollBy({ left: -row.clientWidth * .7 }));
    next.addEventListener('click', () => row.scrollBy({ left: row.clientWidth * .7 }));
    row.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }
  const items = $$('button', gal);
  const select = (cat, focus) => {
    tabs.forEach(b => { const on = b.dataset.tab === cat; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    items.forEach(it => { it.hidden = cat !== 'all' && it.dataset.cat !== cat; });
    gal.classList.remove('swap'); void gal.offsetWidth; gal.classList.add('swap');
  };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => select(b.dataset.tab));
    b.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length].dataset.tab, true); }
    });
  });
  const h = location.hash.slice(1);
  if (tabs.some(b => b.dataset.tab === h)) { select(h); }

  const img = $('img', lb), cap = $('figcaption', lb);
  let list = [], idx = 0, opener = null;
  const show = i => {
    idx = (i + list.length) % list.length;
    const th = $('img', list[idx]);
    img.src = list[idx].dataset.full; img.alt = th.alt; cap.textContent = th.alt;
  };
  const open = btn => {
    list = items.filter(x => !x.hidden); opener = btn;
    const th = $('img', btn), r = th.getBoundingClientRect();
    show(list.indexOf(btn));
    if (!reduced) { // Flip: sličica preraste u veliku sliku
      // FLIP: ghost stoji na krajnjem mestu, a transform ga vraća na sličicu pa pušta (samo transform, bez layouta)
      const H = Math.min(innerHeight * .8, innerWidth * .92 * 4 / 3), W = H * 3 / 4, L = (innerWidth - W) / 2, T = (innerHeight - H) / 2 - 12;
      const g = document.createElement('img'); g.src = th.currentSrc || th.src; g.className = 'flip-ghost';
      Object.assign(g.style, { left: L + 'px', top: T + 'px', width: W + 'px', height: H + 'px', transform: `translate(${r.left - L}px,${r.top - T}px) scale(${r.width / W},${r.height / H})` });
      document.body.append(g);
      requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transform = 'none'; }));
      setTimeout(() => { lb.classList.add('open'); g.remove(); $('.x', lb).focus(); }, 300);
    } else { lb.classList.add('open'); $('.x', lb).focus(); }
    document.body.style.overflow = 'hidden';
  };
  const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; opener && opener.focus(); };
  items.forEach(b => b.addEventListener('click', () => open(b)));
  $('.x', lb).addEventListener('click', close);
  $('.prev', lb).addEventListener('click', () => show(idx - 1));
  $('.next', lb).addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
    if (e.key === 'Tab') { // fokus ostaje u lightboxu
      const f = $$('button', lb); const i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  let tx = null;
  lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); tx = null; });
}

/* ---------- VIDEO ŠETNJE (učitava se tek na klik) ---------- */
$$('[data-play]').forEach(b => b.addEventListener('click', () => {
  const box = b.parentElement;
  const v = document.createElement('video');
  v.src = b.dataset.play; v.controls = true; v.playsInline = true; v.autoplay = true; v.muted = true;
  v.setAttribute('aria-label', b.getAttribute('aria-label'));
  box.append(v); b.remove(); $('img', box) && $('img', box).remove();
  v.play().catch(() => {}); v.focus();
}));

openDoors();
})();
