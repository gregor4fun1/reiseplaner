const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; };
// Art: Bezeichnung, Farbe, Symbol (SVG-Pfad auf 24x24)
const KINDS = {
  unterkunft: ['Aufenthalt', '#8944ab', 'M3 11 12 3l9 8v10h-6v-6H9v6H3z'],
  aktivitaet: ['Aktivität', '#248a3d', 'M2 20 9 7l4 7 2-3 7 9z'],
  fahrt: ['Fahrt', '#0071e3', 'M4 11h12.2l-4.6-4.6L13 5l7 7-7 7-1.4-1.4 4.6-4.6H4z'],
  sonstiges: ['Sonstiges', '#a05a00', 'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.500a2.500 2.500 0 1 1 0-5 2.500 2.500 0 0 1 0 5z'],
};
// Symbole für die Punkteliste (Strichzeichnung 24x24). Erster Treffer gewinnt, sonst ein Häkchen.
const ICONS = [
  [/haustier/i, 'M12 20c-3 0-5-1.500-5-3.500S9.500 12 12 12s5 2.500 5 4.500S15 20 12 20zM6 10.500h.01M9.500 6.500h.01M14.500 6.500h.01M18 10.500h.01'],
  [/achtung|verbot|genehmigung|registrier|nichtraucher/i, 'M12 3 2 20h20zM12 10v4M12 17h.01'],
  [/sauna|whirlpool/i, 'M5 20h14M7 20v-6h10v6M9 10c-1-1.500 1-2.500 0-4M12 10c-1-1.500 1-2.500 0-4M15 10c-1-1.500 1-2.500 0-4'],
  [/boot|fähre|fjord line|unity line|kabine|an bord/i, 'M4 15h16l-2 4H6zM12 4v8M12 5l5 7h-5'],
  [/angel|fisch|filetier|echolot/i, 'M3 12c3-5 9-6 13-2l4-3v10l-4-3c-4 4-10 3-13-2zM8 11h.01'],
  [/wlan|wi-?fi|internet/i, 'M3 9.500a13 13 0 0 1 18 0M6 13a9 9 0 0 1 12 0M9 16.500a4.500 4.500 0 0 1 6 0M12 20h.01'],
  [/€|\b(SEK|NOK|DKK|PLN|CHF|GBP|USD)\b|preis|reinigung/i, 'M3 12V4h8l10 10-8 8zM7.500 8h.01'],
  [/bett|schlafzimmer|übernachtung|unterkunft|nacht/i, 'M3 18v-7h13a5 5 0 0 1 5 5v2M3 7v11M3 18h18M7 11V9h4v2'],
  [/person|erwachsene/i, 'M12 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM5 20a7 7 0 0 1 14 0'],
  [/küche|geschirr|mikrowelle|kühl|gefrier|kaffee|essen|restaurant/i, 'M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 1-3 4-3 7h3zM17 3v18'],
  [/waschmaschine/i, 'M5 3h14v18H5zM5 8h14M12 18a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM8 5.500h.01'],
  [/dusche|wc|bade|strand|steg/i, 'M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0'],
  [/\btv\b|fernseh/i, 'M3 5h18v12H3zM8 21h8M12 17v4'],
  [/grill|kamin|heizung/i, 'M12 21a6 6 0 0 0 6-6c0-4-3-6-4-9-1 2-2 3-3 3-.5-1.500-.5-2.500 0-4-3 2-5 6-5 10a6 6 0 0 0 6 6z'],
  [/klima/i, 'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z'],
  [/terrasse|garten|sonnen/i, 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M5 19l1.500-1.500M17.500 6.500 19 5'],
  [/film|foto|aufnahme|drohne|blick/i, 'M3 8h4l2-3h6l2 3h4v11H3zM12 17a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z'],
  [/wander|tour|kletter|niveau|fels|gesichert|ausflug/i, 'M2 20 9 7l4 7 2-3 7 9z'],
  [/einkauf/i, 'M3 4h2l2.500 11h10L20 7H6.500M9 20h.01M17 20h.01'],
  [/buchen|prüfen|anfragen|kombinier|offen/i, 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4'],
  [/\bm²/i, 'M4 4h16v16H4zM4 9h3M4 14h3M9 20v-3M14 20v-3'],
  [/parkplatz|\bkm\b|fahrt|diesel|route|strecke|weiter|→/i, 'M5 11l1.500-5h11L19 11M3 17v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4zM6 17v2M18 17v2M7 14h.01M17 14h.01'],
  [/\bh\b|\bmin\b|uhr|ankunft|abfahrt|tag/i, 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2'],
  [/./, 'm5 12.500 4.500 4.500L19 7.500'],
];
const icon = text => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS.find(([re]) => re.test(text))[1]}"/></svg>`;

// Fremdwährungen: Betrag in Euro dahinter setzen. Kurse einmal am Tag von der EZB (frankfurter.dev), sonst die letzten bekannten.
let fx = { SEK: 11.24, NOK: 10.75, DKK: 7.47, PLN: 4.45, CHF: 0.92, GBP: 0.83, USD: 1.08 };
try {
  const c = JSON.parse(localStorage.fx || 'null');
  if (c) fx = c.rates;
  if (!c || Date.now() - c.at > 864e5) fetch('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=' + Object.keys(fx)).then(r => r.json()).then(j => { if (j.rates) { fx = j.rates; localStorage.fx = JSON.stringify({ at: Date.now(), rates: fx }); } }).catch(() => {});
} catch { /* ohne Speicher bleiben die festen Kurse */ }
const NUM = String.raw`\d{1,3}(?:[. ]\d{3})+|\d+`;
const MONEY = new RegExp(String.raw`(${NUM})(?:\s?[–-]\s?(${NUM}))?\s?(SEK|NOK|DKK|PLN|CHF|GBP|USD)\b`, 'g');
function euro(text) {
  const eur = (n, cur) => { const v = Number(n.replace(/[. ]/g, '')) / fx[cur]; return Math.round(v >= 100 ? v / 10 : v) * (v >= 100 ? 10 : 1); };
  return text.replace(MONEY, (m, a, b, cur) => `${m} (≈ ${eur(a, cur).toLocaleString('de-DE')}${b ? '–' + eur(b, cur).toLocaleString('de-DE') : ''} €)`);
}

const LEGS = { faehre: 'Fähre', flug: 'Flug', zug: 'Zug' };
const FORM_FIELDS = ['title', 'kind', 'date', 'end_date', 'time', 'note', 'url', 'images', 'features', 'leg'];
const key = location.hash.slice(1);
const saved = () => { try { return JSON.parse(localStorage.trips || '{}'); } catch { return {}; } };
const msg = x => (x.status ? x.message : 'Keine Verbindung. Bitte später noch einmal versuchen.');
// Knopf während einer Anfrage sperren und beschriften, damit sichtbar ist, dass etwas passiert.
async function busy(btn, label, fn) {
  const old = btn.textContent;
  btn.disabled = true; btn.textContent = label;
  try { return await fn(); } finally { btn.disabled = false; btn.textContent = old; }
}
const fail = x => alert(msg(x));

addEventListener('hashchange', () => location.reload());
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');

async function api(method, path = '', body) {
  const r = await fetch(`/api/trips${path}`, { method, body: body && JSON.stringify(body) });
  const data = await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error(data?.error || 'Fehler'), { status: r.status });
  return data;
}

// ---------- Startseite ----------

function start() {
  $('#trip').hidden = true;
  $('#start').hidden = false;
  $('#mine').replaceChildren(...Object.entries(saved()).map(([k, name]) => el('li', {}, el('a', { href: '#' + k, textContent: name }))));
  $('#mineBox').hidden = !$('#mine').children.length;
  $('#create').onsubmit = async e => {
    e.preventDefault();
    try {
      const t = await busy(e.submitter, 'Wird angelegt …', () => api('POST', '', { name: new FormData(e.target).get('name') }));
      sessionStorage.fresh = '1';
      location.hash = t.adminKey;
    } catch (x) { fail(x); }
  };
  $('#open').onsubmit = e => {
    e.preventDefault();
    const k = new FormData(e.target).get('link').trim().split('#').pop();
    if (k) location.hash = k;
  };
}

// ---------- Reiseseite ----------

let trip, last = '', map, layer, fitted = false, gen = 0, draft = null, reading = false, picking = false, timer;
const routes = new Map();
const isAdmin = () => trip.role === 'admin';
const me = () => localStorage.me || (localStorage.me = (prompt('Dein Name (steht an deinen Einträgen):') || '').trim().slice(0, 50));
const parentOf = i => i.parent_id && trip.items.find(p => p.id === i.parent_id);
const imgs = i => (i.images || '').split('\n').filter(Boolean);
// Kleinere Fassung eines Bildes laden, wo der Anbieter das kann (Wikimedia, Stugknuten); spart am Handy viele Megabyte.
const thumb = (src, w) => src
  .replace(/^https:\/\/upload\.wikimedia\.org\/(wikipedia\/commons)\/(\w\/\w\w\/)([^/?]+\.jpe?g)$/i, (m, a, b, f) => (w <= 120 ? `https://thumb.wikimedia.org/${a}/thumb/${b}${f}/${w}px-${f}` : m))
  .replace(/(thumb\.wikimedia\.org\/.+\/)\d+px-/, `$1${w}px-`)
  .replace(/(stugknuten\.com\/img\/[^?]+)\?.*/, `$1?w=${w}&h=${w}&fit=max`);
// Bild mit kleiner Fassung; klappt die nicht, das Original, sonst weg damit.
const pic = (src, w, lost) => el('img', { src: thumb(src, w), alt: '', loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer', onerror() { if (this.src !== src) this.src = src; else { this.remove(); lost?.(); } } });
const kindLabel = i => (i.parent_id ? 'Tagesausflug' : KINDS[i.kind][0]);

async function load() {
  let t;
  try { t = await api('GET', '/' + key); } catch (x) {
    if (x.status === 404) {
      clearInterval(timer);
      const s = saved(); delete s[key]; localStorage.trips = JSON.stringify(s);
      $('#missing').hidden = false;
      start();
    }
    return;
  }
  const s = JSON.stringify(t);
  if (s === last) return;
  last = s; trip = t;
  render();
}

function span(a, b) { // alle Tage von a bis b, höchstens 60
  const out = [];
  for (let t = Date.parse(a); t <= Date.parse(b || a) && out.length < 60; t += 864e5) out.push(new Date(t).toISOString().slice(0, 10));
  return out;
}
const date = (d, opts) => new Date(d + 'T12:00:00').toLocaleDateString('de-AT', opts);
const fmtDay = d => date(d, { weekday: 'short', day: 'numeric', month: 'long' });
const fmtShort = d => date(d, { day: 'numeric', month: 'short' });
const fmtDur = m => (m >= 60 ? `${Math.floor(m / 60)} h ` : '') + `${Math.round(m % 60)} min`;
const clock = i => i.time || '99';
const when = i => (i.date ? fmtShort(i.date) + (i.end_date ? ' bis ' + fmtShort(i.end_date) : '') + (i.time ? ', ' + i.time : '') : 'Idee');

// Symbol oder erstes Bild des Eintrags; dieselbe Form auf der Karte und in den Listen.
function badge(i, cls = '') {
  const d = el('span', { className: `pin ${cls}${i.date ? '' : ' idea'}${i.parent_id ? ' sub' : ''}` });
  d.style.setProperty('--c', KINDS[i.kind][1]);
  d.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${KINDS[i.kind][2]}"/></svg>`;
  const src = imgs(i)[0];
  if (src) {
    d.classList.add('photo');
    d.append(pic(src, 120, () => d.classList.remove('photo')));
  }
  return d;
}

function strip(i, w = 500) {
  const list = imgs(i);
  return list.length ? el('div', { className: 'strip' }, ...list.map(src => pic(src, w))) : null;
}

// Galerie der Leseansicht: ein Bild pro Seite, wischen oder Pfeile, Zähler.
function gallery(i, w = 960) {
  const s = strip(i, w);
  if (!s || s.children.length < 2) return s || '';
  const count = el('span', { className: 'count' });
  const show = () => { count.textContent = `${Math.round(s.scrollLeft / s.clientWidth) + 1 || 1} / ${s.children.length}`; };
  const arrow = (dir, cls, label) => el('button', { type: 'button', className: cls, ariaLabel: label, textContent: dir < 0 ? '‹' : '›', onclick: () => s.scrollBy({ left: dir * s.clientWidth, behavior: 'smooth' }) });
  s.onscroll = show; show();
  return el('div', { className: 'gallery' }, s, arrow(-1, 'prev', 'Vorheriges Bild'), arrow(1, 'next', 'Nächstes Bild'), count);
}

const nights = i => { const n = i.end_date ? span(i.date, i.end_date).length - 1 : 0; return n > 0 ? `${n} ${n === 1 ? 'Nacht' : 'Nächte'}` : ''; };
const kids = p => trip.items.filter(i => i.parent_id === p.id).sort((a, b) => ((a.date || '9') + clock(a)).localeCompare((b.date || '9') + clock(b)) || a.id - b.id);
const openStays = new Set(); // aufgeklappte Aufenthalte, bleibt beim Neuzeichnen erhalten

// Eine Zeile im Plan. Aufenthalte sind eine farbige Karte, ihre Ausflüge und Ideen klappen darunter auf.
// Bilder groß über den ganzen Bildschirm, beim angeklickten Bild beginnend.
function zoom(i, n) {
  const d = $('#photoDlg');
  d.replaceChildren(el('button', { type: 'button', className: 'close', ariaLabel: 'Schließen', textContent: '×', onclick: () => d.close() }), gallery(i, 1280));
  d.showModal();
  const s = d.querySelector('.strip');
  s.scrollLeft = n * s.clientWidth;
}

function row(i, sub) {
  const stay = i.kind === 'unterkunft';
  const meta = [sub && (i.date ? fmtDay(i.date) : 'Idee'), i.end_date && `${fmtShort(i.date)} bis ${fmtShort(i.end_date)}`, nights(i), i.place].filter(Boolean).join(' · ');
  const leg = el('p', { className: 'leg' });
  leg.dataset.leg = i.id;
  const list = stay ? kids(i) : [];
  const more = list.length && el('details', { open: openStays.has(i.id), ontoggle() { openStays[this.open ? 'add' : 'delete'](i.id); } },
    el('summary', { textContent: list.length === 1 ? '1 Ausflug oder Idee' : `${list.length} Ausflüge und Ideen` }),
    el('ul', {}, ...list.map(k => row(k, true))));
  return el('li', { className: stay ? 'stay' : i.kind }, el('button', { type: 'button', className: 'item', onclick: () => openItem(i) },
    badge(i, 'rowpin'),
    el('span', {}, el('strong', { textContent: (i.time ? i.time + ' ' : '') + i.title }), el('small', { textContent: meta }))), more, leg);
}

// Karte, die sich beim Klick auf einen Marker öffnet: Bilder, Text, Knopf zum Eintrag.
function card(i) {
  // Die ganze Karte öffnet den Eintrag, nur der Website-Link nicht.
  return el('div', { className: 'card', onclick: e => { if (!e.target.closest('a')) { map.closePopup(); openItem(i); } } }, strip(i), el('div', { className: 'cardBody' },
    el('h3', { textContent: i.title }),
    el('p', { className: 'meta', textContent: [kindLabel(i), when(i), i.place].filter(Boolean).join(' · ') }),
    (i.features || i.note) && el('p', { className: 'note', textContent: i.features ? i.features.split('\n').slice(0, 4).map(euro).join(' · ') : euro(i.note) }),
    i.url && el('a', { href: i.url, target: '_blank', rel: 'noopener noreferrer', textContent: 'Website öffnen' }),
    el('button', { type: 'button', className: 'primary wide', textContent: 'Details' })));
}

function render() {
  document.title = trip.name;
  $('#name').textContent = trip.name;
  localStorage.trips = JSON.stringify({ ...saved(), [key]: trip.name });
  document.body.classList.toggle('viewer', !isAdmin());

  const dated = trip.items.filter(i => i.date).sort((a, b) => (a.date + clock(a)).localeCompare(b.date + clock(b)) || a.id - b.id);
  // Tagesausflüge und Ideen zu einem Aufenthalt stehen aufklappbar bei ihm, nicht in der Tagesliste.
  const days = new Map();
  for (const i of dated.filter(i => !parentOf(i))) days.set(i.date, [...(days.get(i.date) || []), i]);
  $('#days').replaceChildren(...[...days.keys()].sort().flatMap(d => [el('h3', { textContent: fmtDay(d) }), el('ul', {}, ...days.get(d).map(i => row(i)))]));
  if (!dated.length) $('#days').append(el('p', { className: 'foot', textContent: 'Noch nichts geplant. Einträge mit Datum erscheinen hier.' }));

  const loose = trip.items.filter(i => !i.date && !parentOf(i));
  $('#ideas').replaceChildren(el('ul', {}, ...loose.map(i => row(i))));
  if (!loose.length) $('#ideas').append(el('p', { className: 'foot', textContent: 'Noch keine Ideen. Einträge ohne Datum erscheinen hier.' }));

  layer.clearLayers();
  const located = trip.items.filter(i => i.lat != null);
  for (const i of located) {
    const size = i.kind === 'unterkunft' ? 56 : i.parent_id ? 40 : 48;
    L.marker([i.lat, i.lon], {
      icon: L.divIcon({ html: badge(i), className: '', iconSize: [size, size], iconAnchor: [size / 2, size / 2], popupAnchor: [0, -size / 2] }),
      title: i.title, alt: i.title, zIndexOffset: i.kind === 'unterkunft' ? 1000 : i.date ? 0 : -1000, // Ideen liegen unter den Stationen
    }).bindPopup(() => card(i), { minWidth: 280, maxWidth: 280, autoPanPaddingTopLeft: [16, 90], autoPanPaddingBottomRight: [16, 16] }).addTo(layer);
  }
  if (!fitted && located.length) {
    map.fitBounds(located.map(i => [i.lat, i.lon]), { paddingTopLeft: [40, 110], paddingBottomRight: [innerWidth >= 900 ? 440 : 40, 60], maxZoom: 12 });
    fitted = true;
  }
  drawRoute(
    dated.filter(i => i.lat != null && !i.parent_id),
    located.filter(i => parentOf(i)?.lat != null).map(i => [parentOf(i), i]));
}

function route(a, b, mode = '') {
  const p = i => `${i.lat.toFixed(5)},${i.lon.toFixed(5)}`, k = `${mode}${p(a)};${p(b)}`;
  if (!routes.has(k)) routes.set(k, fetch(`/api/trips/${key}/route?from=${p(a)}&to=${p(b)}&mode=${mode}`).then(r => (r.ok ? r.json() : null)).catch(() => null));
  return routes.get(k);
}

// Hauptroute verbindet die Stationen der Reise; Tagesausflüge hängen als eigene Linie an ihrem Aufenthalt.
async function drawRoute(chain, spokes) {
  const g = ++gen;
  const main = chain.slice(1).map((b, n) => [chain[n], b]).filter(([a, b]) => a.lat !== b.lat || a.lon !== b.lon);
  const all = [...main, ...spokes];
  // Fähre, Flug und Zug bekommen keine Autoroute. Fähren folgen der Fährlinie aus OpenStreetMap, wenn es eine gibt.
  const other = n => n < main.length && all[n][0].leg;
  const legs = await Promise.all(all.map(([a, b], n) => (other(n) === 'faehre' ? route(a, b, 'faehre') : other(n) ? null : route(a, b))));
  if (g !== gen) return; // inzwischen neu gezeichnet
  all.forEach(([a, b], n) => {
    const r = legs[n], spoke = n >= main.length;
    // Gestrichelt: Fähre, Flug, Zug oder keine Straßenroute gefunden.
    L.polyline(r ? r.coords : [[a.lat, a.lon], [b.lat, b.lon]], { className: spoke ? 'route spoke' : 'route', weight: spoke ? 3 : 5, dashArray: r && !other(n) ? null : '6 8', interactive: false })
      .addTo(layer).bringToBack();
    const out = document.querySelector(`[data-leg="${spoke ? b.id : a.id}"]`);
    if (!out) return;
    if (other(n)) {
      // Dauer aus Abfahrt und Ankunft, wenn beide eine Uhrzeit haben.
      const min = a.time && b.time ? (Date.parse(`${b.date}T${b.time}Z`) - Date.parse(`${a.date}T${a.time}Z`)) / 6e4 : 0;
      out.textContent = `↓ ${LEGS[a.leg]}${min > 0 ? ' · ' + fmtDur(min) : ''}`;
    } else if (r) out.textContent = `${spoke ? '' : '↓ '}${Math.round(r.km)} km · ${fmtDur(r.min)}${spoke ? ' Fahrt ab hier' : ''}`;
  });
}

// ---------- Eintrag ----------

function openItem(i) {
  draft = i ? { ...i } : { kind: 'aktivitaet' };
  reading = !!i; // vorhandene Einträge zuerst lesen, bearbeiten erst auf Wunsch
  showDraft();
}

// Leseansicht: ganzer Titel, ganze Notiz, nur Zeilen, die etwas sagen.
function view(i) {
  const long = d => date(d, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  const line = (k, v) => v && el('p', { className: 'rowText' }, el('span', { textContent: k }), el('strong', { textContent: v }));
  // Punkte mit Geldbetrag stehen als Kosten oben im Kasten, der Rest in der Liste.
  const pts = (i.features || '').split('\n').filter(Boolean), isCost = x => /€|\b(SEK|NOK|DKK|PLN|CHF|GBP|USD)\b/.test(x);
  const rest = pts.filter(x => !isCost(x));
  const rows = [
    line('Wann', i.date ? long(i.date) + (i.end_date ? ' bis ' + long(i.end_date) : '') + (i.time ? ', ' + i.time + ' Uhr' : '') : 'Idee, noch ohne Datum'),
    line('Dauer', nights(i)),
    line('Ort', i.place || (i.lat != null && 'Punkt auf der Karte')),
    line('Ausflug ab', parentOf(i)?.title),
    line('Weiter mit', LEGS[i.leg]),
    line('Kosten', pts.filter(isCost).map(euro).join('\n')),
  ];
  return [
    el('h3', { textContent: i.title }),
    el('div', { className: 'group' }, ...rows),
    rest.length && el('h4', { textContent: 'Informationen' }),
    rest.length && el('ul', { className: 'features' }, ...rest.map(x => el('li', { innerHTML: icon(x) }, euro(x)))),
    i.note && el('h4', { textContent: 'Notiz' }),
    i.note && el('p', { className: 'note', textContent: euro(i.note) }),
  ].filter(Boolean);
}

function showPlace() {
  $('#placeInfo').textContent = draft.lat != null ? `${draft.place || 'Gewählter Punkt'} (${draft.lat.toFixed(4)}, ${draft.lon.toFixed(4)})` : 'Kein Ort';
  $('#noPlace').hidden = draft.lat == null;
}

function showParent() {
  const f = $('#itemForm'), stays = trip.items.filter(i => i.kind === 'unterkunft' && i.id !== draft.id);
  f.elements.parent_id.replaceChildren(el('option', { value: '', textContent: 'Kein Aufenthalt' }), ...stays.map(s => el('option', { value: s.id, textContent: s.title })));
  f.elements.parent_id.value = draft.parent_id ?? '';
  $('#parentRow').hidden = !stays.length || f.elements.kind.value === 'unterkunft';
  $('#legRow').hidden = !!f.elements.parent_id.value; // Tagesausflüge fahren immer ab der Hütte
}

function showDraft() {
  const f = $('#itemForm');
  for (const n of FORM_FIELDS) f.elements[n].value = draft[n] ?? '';
  f.elements.q.value = '';
  f.elements.fields.disabled = !isAdmin();
  if (!isAdmin()) reading = true;
  $('#itemDlg').classList.toggle('reading', reading);
  $('#itemHead').textContent = reading ? kindLabel(draft) : draft.id ? 'Bearbeiten' : 'Neuer Eintrag';
  $('#itemImgs').replaceChildren(reading ? gallery(draft) : strip(draft) || '');
  $('#itemView').replaceChildren(...(reading ? view(draft) : []));
  $('#urlOpen').hidden = !draft.url;
  $('#urlOpen').href = draft.url || '';
  $('#itemBy').textContent = draft.author ? `Eingetragen von ${draft.author}` : '';
  $('#del').hidden = !draft.id;
  $('#results').replaceChildren();
  $('#itemErr').hidden = true;
  showParent();
  showPlace();
  $('#itemDlg').showModal();
}

function readForm() {
  const f = $('#itemForm');
  for (const n of FORM_FIELDS) draft[n] = f.elements[n].value || null;
  draft.parent_id = draft.kind === 'unterkunft' ? null : Number(f.elements.parent_id.value) || null;
}

async function search() {
  const q = $('#itemForm').elements.q.value.trim();
  if (!q) return;
  try {
    const found = await busy($('#search'), 'Sucht …', () => api('GET', `/${key}/geocode?q=${encodeURIComponent(q)}`));
    $('#results').replaceChildren(...found.map(p => el('li', {}, el('button', {
      type: 'button', className: 'plain', textContent: p.name,
      onclick: () => { Object.assign(draft, { lat: p.lat, lon: p.lon, place: p.name.slice(0, 200) }); $('#results').replaceChildren(); showPlace(); },
    }))));
    if (!found.length) $('#results').append(el('li', { className: 'foot', textContent: 'Nichts gefunden. Versuch es mit einem anderen Namen oder wähle den Ort auf der Karte.' }));
  } catch (x) { fail(x); }
}

function setPicking(on) {
  picking = on;
  $('#hint').hidden = !on;
  if (on) setView('map'); else showDraft();
}

async function saveItem(e) {
  e.preventDefault();
  readForm();
  const body = { ...draft, author: draft.author || me() || null };
  try {
    await busy($('#save'), 'Sichert …', () => api(draft.id ? 'PUT' : 'POST', `/${key}/items${draft.id ? '/' + draft.id : ''}`, body));
    $('#itemDlg').close();
    load();
  } catch (x) {
    // Fehler im Formular zeigen, nicht als Systemmeldung.
    $('#itemErr').textContent = msg(x);
    $('#itemErr').hidden = false;
    $('#itemErr').scrollIntoView({ block: 'nearest' });
  }
}

async function deleteItem() {
  if (!confirm(`„${draft.title}“ endgültig löschen?`)) return;
  try { await api('DELETE', `/${key}/items/${draft.id}`); $('#itemDlg').close(); load(); } catch (x) { fail(x); }
}

// ---------- Teilen und Verwalten ----------

function openShare() {
  const base = location.origin + '/';
  $('#adminLink').value = isAdmin() ? base + '#' + key : '';
  $('#viewLink').value = base + '#' + trip.viewKey;
  $('#mcpLink').value = base + 'mcp';
  $('#rename').elements.name.value = trip.name;
  $('#shareDlg').showModal();
}

function setView(v) {
  document.body.dataset.view = v;
  for (const b of document.querySelectorAll('.tabs button')) b.setAttribute('aria-pressed', b.dataset.view === v);
  map.invalidateSize();
}

function openTrip() {
  $('#trip').hidden = false;
  map = L.map('map', { zoomControl: false, attributionControl: false }).setView([62, 12], 4); // Skandinavien als Startausschnitt
  L.control.zoom({ position: 'bottomleft' }).addTo(map);
  L.control.attribution({ position: 'bottomleft', prefix: false }).addTo(map);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
  layer = L.layerGroup().addTo(map);
  // Weit herausgezoomt werden Ideen zu kleinen Punkten, damit die Route sichtbar bleibt.
  const far = () => $('#map').classList.toggle('far', map.getZoom() < 8);
  map.on('zoomend', far); far();
  map.on('click', e => {
    if (!picking) return;
    const p = e.latlng.wrap();
    Object.assign(draft, { lat: p.lat, lon: p.lng, place: null });
    setPicking(false);
  });

  for (const b of document.querySelectorAll('.tabs button')) b.onclick = () => setView(b.dataset.view);
  $('#add').onclick = () => openItem();
  $('#share').onclick = openShare;
  $('#itemForm').onsubmit = saveItem;
  $('#itemForm').elements.kind.onchange = showParent;
  $('#itemForm').elements.parent_id.onchange = () => { $('#legRow').hidden = !!$('#itemForm').elements.parent_id.value; };
  $('#itemClose').onclick = () => $('#itemDlg').close();
  $('#del').onclick = deleteItem;
  // Klick neben das Blatt schließt es; beim Bearbeiten nicht, damit keine Eingabe verloren geht.
  $('#itemDlg').onclick = e => { if (e.target === e.currentTarget && reading) e.currentTarget.close(); };
  $('#shareDlg').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };
  $('#itemImgs').onclick = e => { if (reading && e.target.tagName === 'IMG') zoom(draft, [...e.target.parentNode.children].indexOf(e.target)); };
  // Schließen bei Klick neben das Bild. Das img-Element füllt die ganze Fläche, das sichtbare Bild nur einen Teil davon.
  $('#photoDlg').onclick = e => {
    const t = e.target;
    if (t.closest('button')) return;
    if (t.tagName === 'IMG' && t.naturalWidth) {
      const r = t.getBoundingClientRect(), k = Math.min(r.width / t.naturalWidth, r.height / t.naturalHeight);
      const dx = Math.abs(e.clientX - (r.left + r.width / 2)), dy = Math.abs(e.clientY - (r.top + r.height / 2));
      if (dx <= t.naturalWidth * k / 2 && dy <= t.naturalHeight * k / 2) return;
    }
    e.currentTarget.close();
  };
  $('#photoDlg').onkeydown = e => { const s = e.currentTarget.querySelector('.strip'), dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (dir) s.scrollBy({ left: dir * s.clientWidth, behavior: 'smooth' }); };
  $('#edit').onclick = () => { reading = false; showDraft(); };
  $('#search').onclick = search;
  $('#itemForm').elements.q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); search(); } };
  $('#pick').onclick = () => { readForm(); $('#itemDlg').close(); setPicking(true); };
  $('#pickCancel').onclick = () => setPicking(false);
  $('#noPlace').onclick = () => { Object.assign(draft, { lat: null, lon: null, place: null }); showPlace(); };
  $('#shareClose').onclick = () => $('#shareDlg').close();
  for (const b of document.querySelectorAll('[data-copy]')) b.onclick = () => navigator.clipboard.writeText($('#' + b.dataset.copy).value).then(() => { b.textContent = 'Kopiert'; });
  $('#rename').onsubmit = async e => {
    e.preventDefault();
    try { await api('PATCH', '/' + key, { name: new FormData(e.target).get('name') }); $('#shareDlg').close(); load(); } catch (x) { fail(x); }
  };
  $('#rotate').onclick = async () => {
    if (!confirm('Beide Links erneuern? Die alten Links funktionieren danach nicht mehr, du musst die neuen wieder verteilen.')) return;
    try { const t = await api('POST', `/${key}/rotate`); sessionStorage.fresh = '1'; location.hash = t.adminKey; } catch (x) { fail(x); }
  };
  $('#delTrip').onclick = async () => {
    if (!confirm(`Reise „${trip.name}“ mit allen Einträgen endgültig löschen?`)) return;
    try { await api('DELETE', '/' + key); location.hash = ''; } catch (x) { fail(x); }
  };

  const net = () => document.body.classList.toggle('offline', !navigator.onLine);
  addEventListener('online', net); addEventListener('offline', net); net();

  setView('map');
  $('#days').replaceChildren(el('p', { className: 'foot', textContent: 'Reise wird geladen …' }));
  load().then(() => {
    if (!trip) return;
    if (isAdmin()) me();
    if (sessionStorage.fresh) { delete sessionStorage.fresh; openShare(); }
  });
  timer = setInterval(() => { if (document.visibilityState === 'visible' && !$('#itemDlg').open) load(); }, 8000);
}

key ? openTrip() : start();
