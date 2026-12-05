// Ideen entlang der Route nachschlagen und eintragen.
//   node scripts/ideen.mjs lookup <baseUrl> <key>   -> ideen.json (Orte über die App, Fotos über Wikipedia)
//   node scripts/ideen.mjs apply  <baseUrl> <key>   -> trägt ideen.json ein, vorhandene Titel werden übersprungen
import { readFileSync, writeFileSync } from 'node:fs';
const [cmd, base, key] = process.argv.slice(2), api = `${base}/api/trips/${key}`, FILE = new URL('ideen.json', import.meta.url);
const W = p => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/' + p;
// t Titel, q Suchbegriff, ll erwartete Lage, p Aufenthalt (Titelanfang), f Punkte, w Wikipedia-Artikel, img festes Bild
const IDEAS = [
  { t: 'Bastei – Felsenbrücke über der Elbe', q: 'Basteibrücke Lohmen', ll: [50.962, 14.073], w: 'de:Bastei', f: ['Aussichtsfelsen in der Sächsischen Schweiz', 'Kurzer Spaziergang ab Parkplatz, ca. 1 h', 'Kleiner Abstecher ab Dresden', 'Stark für Fotos am Morgen'] },
  { t: 'Świnoujście: Strand und Mühlenbake', q: 'Stawa Młyny Świnoujście', ll: [53.925, 14.286], w: 'en:Stawa Młyny', f: ['Weißes Seezeichen in Windmühlenform an der Mole', 'Breiter Sandstrand zum Beinevertreten', 'Gut vor der Nachtfähre'] },
  { t: 'Ales Stenar – Steinschiff über der Ostsee', q: 'Ales stenar Kåseberga', ll: [55.383, 14.054], w: 'de:Ales stenar', f: ['59 Steine in Schiffsform auf der Steilküste', 'Ca. 20 Min. östlich von Ystad', 'Kurzer Fußweg ab Hafen Kåseberga', 'Räucherfisch im Hafen'] },
  { t: 'Nationalpark Stenshuvud', q: 'Stenshuvud nationalpark', ll: [55.66, 14.27], w: 'de:Nationalpark Stenshuvud', f: ['Aussichtshügel direkt an der Küste', 'Kurze Wanderung, ca. 1,5 h', 'Weißer Sandstrand zum Baden', 'Liegt an der Küstenstraße Richtung Norden'] },
  { t: 'Burgruine Stegeborg', p: 'Hütte Schweden', q: 'Stegeborgs slottsruin', ll: [58.441, 16.6], w: 'en:Stegeborg Castle', f: ['Ruine mit Turm direkt gegenüber der Hütte', 'Blick über die Schären', 'Zu Fuß oder mit dem Boot'] },
  { t: 'Schärenangeln mit dem Boot', p: 'Hütte Schweden', q: 'Sankt Anna Söderköping', ll: [58.36, 16.82], img: [W('4/45/Stanna.jpg/1280px-Stanna.jpg')], f: ['Angelplatz: flache, bewachsene Buchten im inneren Schärengarten', 'Viele Hechte, eher kleinere Fische', 'Starker Barschbestand, im Sommer an Kanten und Steinhaufen', 'Zander im Juli und August mit Gummifisch', 'Hecht: nur 40–75 cm entnehmen, Zander ab 45 cm', 'Stahlvorfach verwenden', 'Achtung: fast alles Privatwasser, Regeln bei Länsstyrelsen prüfen'] },
  { t: 'Kajaktour im Sankt-Anna-Schärengarten', p: 'Hütte Schweden', q: 'Tyrislöt', ll: [58.335, 16.905], img: [W('8/8e/Asp%C3%B6ja_-_KMB_-_16001000092424.jpg/1280px-Asp%C3%B6ja_-_KMB_-_16001000092424.jpg')], f: ['Tausende kleine Inseln, ruhiges Wasser', 'Kajakverleih in Tyrislöt, vorab buchen', 'Halber oder ganzer Tag', 'Badepause auf einer Insel'] },
  { t: 'Badepause am Vänern bei Karlstad', q: 'Karlstad', ll: [59.38, 13.504], w: 'de:Vänern', f: ['Größter See Schwedens', 'Badestellen nahe der Stadt', 'Letzte Pause vor der norwegischen Grenze'] },
  { t: 'Holmenkollen-Schanze', q: 'Holmenkollbakken Oslo', ll: [59.964, 10.668], w: 'de:Holmenkollbakken', f: ['Blick vom Schanzenturm über Oslo und den Fjord', 'Skimuseum im Turm', 'Zipline von der Schanze, Öffnungszeiten prüfen'] },
  { t: 'Låtefossen – Zwillingswasserfall an der Straße', q: 'Låtefossen', ll: [59.948, 6.584], w: 'de:Låtefossen', f: ['Zwei Fälle stürzen unter der Straßenbrücke durch', 'Parkplatz direkt daneben', 'Kurz vor Odda, 10 Min. Stopp', 'Stark für Aufnahmen'] },
  { t: 'Gletscherwanderung zum Buerbreen', p: 'Übernachtung Odda', q: 'Buerbreen', ll: [60.03, 6.42], w: 'de:Buerbreen', f: ['Wanderung zur Gletscherzunge, ca. 3 h hin und zurück', 'Seile und Hängebrücken am Weg', 'Start im Buerdalen bei Odda', 'Feste Schuhe, bei Regen rutschig'] },
  { t: 'Bondhusvatnet – Gletschersee', q: 'Bondhusvatnet', ll: [60.037, 6.315], w: 'de:Bondhusvatnet', f: ['Leichte Wanderung zum See, ca. 1 h pro Richtung', 'Blick auf den Bondhusbreen', 'Von Odda durch den Folgefonntunnel', 'Gut als Stopp auf dem Weg nach Sotra'] },
  { t: 'Husedalen: vier Wasserfälle', q: 'Kinsarvik', ll: [60.376, 6.72], w: 'en:Husedalen', f: ['Wanderung an vier großen Wasserfällen entlang', 'Ganze Runde ca. 5 h, bis zum ersten Fall 1 h', 'Start in Kinsarvik am Hardangerfjord'] },
  { t: 'Vøringsfossen', q: 'Vøringsfossen', ll: [60.427, 7.251], w: 'de:Vøringsfossen', f: ['182 m hoher Wasserfall', 'Stahlbrücke über die Schlucht', 'Abstecher über Eidfjord, ca. 1 h pro Richtung'] },
  { t: 'Steinsdalsfossen – hinter den Wasserfall gehen', q: 'Steinsdalsfossen', ll: [60.371, 6.103], w: 'de:Steinsdalsfossen', f: ['Weg führt hinter dem Wasserfall durch', 'Parkplatz direkt daneben, 20 Min. Stopp', 'Liegt auf dem Weg von Odda nach Bergen'] },
  { t: 'Stoltzekleiven – Treppe über Bergen', p: 'Hütte Norwegen', q: 'Stoltzekleiven Bergen', ll: [60.409, 5.335], w: 'en:Stoltzekleiven', f: ['Rund 900 Steinstufen steil nach oben', 'Ca. 30–45 Min. Aufstieg', 'Blick über Stadt und Fjord', 'Oben weiter Richtung Fløyen möglich'] },
  { t: 'Nordnes Sjøbad: Meerwasserbad mit Sauna', p: 'Hütte Norwegen', q: 'Nordnes sjøbad Bergen', ll: [60.3995, 5.3025], w: 'en:Nordnes', f: ['Beheiztes Meerwasserbecken direkt am Fjord', 'Sauna und Sprung ins Meer', 'Öffnungszeiten prüfen'] },
  { t: 'Fjell Festning – Bunkeranlage auf Sotra', p: 'Hütte Norwegen', q: 'Fjell festning', ll: [60.33, 5.08], w: 'no:Fjell festning', f: ['Deutsche Küstenfestung aus dem Zweiten Weltkrieg', 'Tunnel und Geschützstellung auf dem Berg', 'Weiter Blick über Sotra', 'Öffnungszeiten prüfen'] },
  { t: 'Meeresangeln vor Sotra', p: 'Hütte Norwegen', q: 'Sotra', ll: [60.3, 5.0], img: [W('e/e5/Sotra-Bergen-Norwegia.JPG/1280px-Sotra-Bergen-Norwegia.JPG')], f: ['Zielfische: Seelachs, Pollack, Dorsch, Leng, Lumb, Makrele', 'Leng und Seehecht auf 90–150 m mit Makrelenfetzen', 'Lumb schon ab ca. 40 m', 'Pollack und Seelachs an Kanten mit Pilker oder Gummifisch', 'Echolot nutzen, Drift beachten', 'Achtung: mit kleinem Boot nur bei wenig Wind hinaus', 'Im Meer ohne Angelkarte, Mindestmaße beachten'] },
  { t: 'Rubjerg Knude Fyr – Leuchtturm in der Düne', q: 'Rubjerg Knude Fyr', ll: [57.449, 9.774], w: 'de:Rubjerg Knude Fyr', f: ['Leuchtturm mitten in einer Wanderdüne', 'Ca. 30 Min. südlich von Hirtshals', 'Fußweg durch den Sand, ca. 20 Min.', 'Stark für Aufnahmen'] },
  { t: 'Grenen bei Skagen – wo zwei Meere sich treffen', q: 'Grenen Skagen', ll: [57.744, 10.65], w: 'de:Grenen', f: ['Nordspitze Dänemarks, Nordsee trifft Ostsee', 'Ca. 45 Min. Abstecher ab Hirtshals', 'Spaziergang über den Strand zur Spitze'] },
  { t: 'Råbjerg Mile – Wanderdüne', q: 'Råbjerg Mile', ll: [57.65, 10.406], w: 'de:Råbjerg Mile', f: ['Größte Wanderdüne Nordeuropas', 'Frei begehbar, wirkt wie Wüste', 'Liegt auf dem Weg nach Skagen'] },
  { t: 'Oslo: Fjordsauna und Operndach', q: 'Operahuset Oslo', ll: [59.907, 10.753], c: 'Oslo floating sauna fjord', f: ['Schwimmende Saunen direkt am Hafen, z. B. KOK Oslo', 'Sauna und Sprung in den Oslofjord', 'Vorab online buchen', 'Danach aufs Dach der Oper, kostenlos'] },
  { t: 'Klettern am Ågelsjön', p: 'Hütte Schweden', q: 'Ågelsjön', ll: [58.66, 16.05], c: 'Ågelsjön', f: ['Bekanntestes Klettergebiet in Östergötland', 'Granitwände direkt am See, weit über 100 Routen', 'Baden und Grillen am Ufer', 'Parkplatz am Ostufer, Anfahrt über Straße 55', 'Achtung: Naturreservat, Sperrungen wegen Vogelbrut prüfen', 'Topo vorab bei 27crags ansehen'] },
  { t: 'Nationalpark Tiveden – Urwald und Felsen', q: 'Tivedens nationalpark', ll: [58.72, 14.6], w: 'de:Nationalpark Tiveden', f: ['Wilder Wald mit riesigen Felsblöcken', 'Rundwege von 2 bis 9 km', 'Baden am See Trehörningen', 'Abstecher auf dem Weg nach Oslo', 'Stark für Aufnahmen'] },
  { t: 'Kolsåstoppen – Wandern und Klettern bei Oslo', q: 'Kolsåstoppen', ll: [59.94, 10.5], c: 'Kolsåstoppen', f: ['Klassisches Klettergebiet vor Oslo', 'Wanderung zum Gipfel ca. 1,5 h', 'Blick über den Oslofjord'] },
  { t: 'Gaustatoppen – Gipfel über Telemark', q: 'Gaustatoppen', ll: [59.854, 8.648], w: 'de:Gaustatoppen', f: ['1.883 m, einer der weitesten Ausblicke Norwegens', 'Aufstieg ab Stavsro ca. 2–3 h', 'Abstecher von der E134 über Rjukan', 'Nur bei gutem Wetter lohnend', 'Stark für Aufnahmen'] },
  { t: 'Via Ferrata Kyrkjeveggen am Åkrafjord', p: 'Übernachtung Odda', q: 'Fjæra', ll: [59.87, 6.38], c: 'Åkrafjorden Fjæra', f: ['Einer der anspruchsvollsten Klettersteige Norwegens', 'Ca. 900 m lang, geführt 5–7 h', 'Nur mit Guide, früh buchen', 'Langfoss-Wasserfall direkt daneben', 'Fjordsauna Heit Åkrafjorden in der Nähe'] },
  { t: 'Blaueis-Wanderung auf dem Folgefonna', q: 'Jondal', ll: [60.215, 6.43], c: 'Folgefonna glacier hike', f: ['Geführte Gletschertour mit Steigeisen und Seil', '5–6 h, Start am Fonna-Skizentrum, 19 km ab Jondal', 'Täglich von Juni bis Oktober', 'Ab ca. 790–1.190 NOK pro Person', 'Anbieter: Folgefonni Breførarlag, vorab buchen'] },
  { t: 'Dronningstien – Panoramaweg über dem Sørfjord', q: 'Lofthus', ll: [60.33, 6.66], c: 'Dronningstien', f: ['Höhenweg von Kinsarvik nach Lofthus', 'Ganzer Tag, ca. 16 km, steiler Auf- und Abstieg', 'Blick auf Fjord und Folgefonna', 'Stark für Aufnahmen'] },
  { t: 'Heit Grimo Sauna am Sørfjord', q: 'Grimo', ll: [60.33, 6.63], c: 'Sørfjorden Hardanger', f: ['Fjordsauna am Kai, an der Straße Odda – Utne', 'Wird zur gebuchten Zeit vorgeheizt', 'Sprung in den Fjord', 'Vorab buchen'] },
  { t: 'Heit Bergen Sauna – schwimmende Sauna', p: 'Hütte Norwegen', q: 'Laksevåg Bergen', ll: [60.386, 5.3], c: 'Bergen floating sauna', f: ['Schwimmende Saunen im Hafen, Standort Laksevåg liegt Richtung Sotra', 'Sauna und Sprung in den Fjord', 'Ab ca. 169 NOK pro Person', 'Mindestens 12 h vorher online buchen'] },
  { t: 'Klettern auf Sotra', p: 'Hütte Norwegen', q: 'Sotra', ll: [60.3, 5.1], c: 'Sotra klatring', f: ['Laut Visit Norway einige der besten Kletterfelsen Norwegens', 'Küstenfels mit Blick aufs Meer', 'Genaue Sektoren und Topo vorab heraussuchen'] },
  { t: 'Abseilen an den Küstenklippen in Øygarden', p: 'Hütte Norwegen', q: 'Øygarden', ll: [60.52, 4.93], c: 'Øygarden coast cliffs', f: ['Geführte Tour mit Abseilen in eine Schlucht am Hjeltefjord', 'Auch Coasteering wird in der Region angeboten', 'Anbieter und Termine prüfen, vorab buchen'] },
  { t: 'Lyderhorn – Hausberg Richtung Sotra', p: 'Hütte Norwegen', q: 'Lyderhorn', ll: [60.375, 5.24], w: 'en:Lyderhorn', f: ['Einer der sieben Berge Bergens, 396 m', 'Aufstieg ca. 1 h', 'Blick über Schären, Sotra und Stadt', 'Gut für Aufnahmen bei Sonnenuntergang'] },
  { t: 'Rafting in Voss', q: 'Voss', ll: [60.628, 6.42], c: 'Voss rafting', f: ['Wildwasser-Rafting auf der Raundalselva', 'Ca. 3 h, ab ca. 150 € pro Person', 'Voss ist das Zentrum für Extremsport in Norwegen', 'Vorab buchen'] },
  { t: 'Angelplatz Slätbaken – große Hechte und Zander', p: 'Hütte Schweden', q: 'Slätbaken', ll: [58.47, 16.45], c: 'Slätbaken', f: ['Bucht direkt vor der Hütte, vom Göta-Kanal bis Stegeborg', 'Weniger Fische als in den Schären, dafür größere Hechte', 'Hecht, Barsch und Zander', 'Flaches Wasser mit Schilf, 1–4 m Tiefe absuchen', 'Hecht: nur 40–75 cm entnehmen, Zander ab 45 cm'] },
  { t: 'Angelplatz Korsfjord', p: 'Hütte Norwegen', q: 'Korsfjorden', ll: [60.17, 5.17], c: 'Korsfjorden Hordaland', f: ['Fjord zwischen Sotra und Austevoll', 'Viele gute Strecken zum Bootsangeln', 'Seelachs und Pollack an den Kanten', 'Leng und Lumb in der Tiefe', 'Entfernung per Boot ab der Hütte vorher prüfen'] },
  { t: 'Angelplatz Marsteinen – Leuchtturm am offenen Meer', p: 'Hütte Norwegen', q: 'Marstein fyr', ll: [60.13, 5.012], c: 'Marstein fyr', f: ['Von Anglern oft empfohlen: Marstein, Tekslo und Golta', 'Große Pollack, Leng und Lumb', 'Liegt am Ausgang des Korsfjords zum offenen Meer', 'Achtung: nur bei ruhigem Wetter, lange Anfahrt per Boot', 'Entfernung ab der Hütte vorher prüfen'] },
  { t: 'Angelplatz Golta und Tekslo', p: 'Hütte Norwegen', q: 'Golta', ll: [60.22, 5.0], c: 'Golta Sotra', f: ['Inseln vor der Südwestküste von Sotra', 'Pollack und Seelachs an den Schären', 'Makrele im Sommer in der Strömung', 'Achtung: offene Lage, Wind und Seegang prüfen'] },
  { t: 'Angelplatz Austefjord – Seelachs mit kleinen Pilkern', p: 'Hütte Norwegen', q: 'Austefjorden Sotra', ll: [60.2, 5.13], c: 'Austefjorden Sund', f: ['Geschützter Fjord im Süden von Sotra', 'Seelachs am Fjordende mit kleinen Pilkern', 'Gute Wahl bei Wind, wenn es draußen zu rau ist'] },
];
// Wieder entfernt, weil sie nicht zum Fokus passen (Abenteuer, Angeln, Wandern, Klettern, Filmen, Sauna)
const REMOVED = ['Schloss Kalmar', 'Söderköping: Göta-Kanal und Eisdiele', 'Norrköping: Industrielandschaft am Wasser', 'Tierpark Kolmården', 'Schleusentreppe Berg am Göta-Kanal', 'Stockholm: Altstadt und Vasa-Museum', 'Schloss Örebro', 'Vigelandpark', 'Stabkirche Heddal', 'Stabkirche Røldal', 'Hardangerbrücke', 'Bergen: Bryggen und Fischmarkt', 'Telavåg: Nordsee-Museum und Küste', 'Glesvær – altes Handelsdorf', 'Miniatur Wunderland', 'Alter Elbtunnel und Landungsbrücken', 'Oslo: Oper und Hafenpromenade'];
const km = (a, b) => 111 * Math.hypot(a[0] - b[0], (a[1] - b[1]) * Math.cos(a[0] * Math.PI / 180));
const get = async u => (await fetch(u, { headers: { 'user-agent': 'trip-planner-script/1.0' } })).json();

if (cmd === 'lookup') {
  // Fotos: ein Aufruf je Sprache; Wappen und Karten (svg/png) zählen nicht.
  const pics = {};
  for (const lang of new Set(IDEAS.filter(i => i.w).map(i => i.w.split(':')[0]))) {
    const titles = IDEAS.filter(i => i.w?.startsWith(lang + ':')).map(i => i.w.slice(lang.length + 1));
    const j = await get(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=1000&titles=${encodeURIComponent(titles.join('|'))}`);
    const back = Object.fromEntries([...(j.query.normalized || []), ...(j.query.redirects || [])].map(r => [r.to, r.from]));
    for (const p of Object.values(j.query.pages)) { const src = p.thumbnail?.source?.split('?')[0]; if (src && /\.jpe?g$/i.test(src)) pics[`${lang}:${back[p.title] || p.title}`] = src; }
    await new Promise(r => setTimeout(r, 1500));
  }
  let old = []; try { old = JSON.parse(readFileSync(FILE)); } catch {}
  const out = [];
  for (const i of IDEAS) {
    const known = old.find(o => o.title === i.t);
    if (known) { out.push({ ...known, features: i.f }); continue; }
    if (i.c) {
      const j = await get(`https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=4&gsrsearch=${encodeURIComponent(i.c + ' filetype:bitmap')}&prop=imageinfo&iiprop=url&iiurlwidth=1280`).catch(() => null);
      i.img = Object.values(j?.query?.pages || {}).sort((a, b) => a.index - b.index).map(p => p.imageinfo?.[0]?.thumburl?.split('?')[0]).filter(u => /\.jpe?g$/i.test(u || '') && !/kort|map|karte/i.test(u)).slice(0, 2);
      await new Promise(r => setTimeout(r, 2500));
    }
    const hit = (await get(`${api}/geocode?q=${encodeURIComponent(i.q)}`).catch(() => []))[0];
    const d = hit ? km([hit.lat, hit.lon], i.ll) : Infinity, ok = d < 25;
    const images = i.img || (pics[i.w] ? [pics[i.w]] : []);
    console.log(`${ok ? 'ok ' : 'ICH'} ${String(Math.round(d)).padStart(5)} km | ${images.length ? 'Bild' : '----'} | ${i.t} | ${hit?.name?.slice(0, 50) ?? '-'}`);
    out.push({ title: i.t, kind: 'aktivitaet', author: 'Claude', parent: i.p || null, features: i.f, images, lat: ok ? hit.lat : i.ll[0], lon: ok ? hit.lon : i.ll[1], place: ok ? hit.name.slice(0, 200) : i.q });
    await new Promise(r => setTimeout(r, 400));
  }
  writeFileSync(FILE, JSON.stringify(out, null, 1));
} else if (cmd === 'remove') {
  const trip = await get(api);
  let n = 0;
  for (const i of trip.items.filter(i => REMOVED.includes(i.title) && i.author === 'Claude' && !i.date)) n += (await fetch(`${api}/items/${i.id}`, { method: 'DELETE' })).ok;
  console.log(n, 'entfernt');
} else if (cmd === 'apply') {
  const trip = await get(api), have = new Set(trip.items.map(i => i.title));
  let n = 0;
  for (const { parent, ...i } of JSON.parse(readFileSync(FILE))) {
    const cur = trip.items.find(x => x.title === i.title);
    if (cur) {
      if (cur.author === 'Claude' && cur.features !== i.features.join('\n')) { const { id, trip_id, ...b } = cur; await fetch(`${api}/items/${id}`, { method: 'PUT', body: JSON.stringify({ ...b, images: (b.images || '').split('\n').filter(Boolean), features: i.features }) }); console.log('aktualisiert:', i.title); }
      continue;
    }
    const p = parent && trip.items.find(x => x.title.startsWith(parent));
    if (parent && !p) { console.log('Aufenthalt fehlt:', parent); continue; }
    const r = await fetch(`${api}/items`, { method: 'POST', body: JSON.stringify({ ...i, parent_id: p?.id ?? null }) });
    if (r.ok) n++; else console.log(r.status, i.title, await r.text());
  }
  console.log(n, 'neu eingetragen, vorher', trip.items.length);
}
