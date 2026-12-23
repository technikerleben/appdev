// Die Strecke: Orte, Texte, Rätsel. Hier lässt sich am leichtesten etwas ändern.
// Alles davon kann man auch in der App im Elternbereich anpassen und als Link weitergeben.

export const KARTE = {
  bild: 'karte/spielkarte.webp', // vereinfacht, für die Kinder
  genau: 'karte/wengern.webp',   // zum Setzen der Stationen
  grenzen: [[51.3986075, 7.3338650], [51.4040090, 7.3526297]]
};

// pokemon: wer an der Station wartet (darf fehlen)
// art: 'eingabe'      -> loesungen = alle Antworten, die gelten
// art: 'reihenfolge'  -> loesungen = die Teile in der richtigen Reihenfolge
export const STANDARD = {
  version: 1,
  titel: 'Relaxo und der Schatz',
  code: '4729',
  zielZeigen: false,
  intro: 'In Wengern sind wilde Pokémon aufgetaucht! Ein Relaxo ist vor eurer Schatzkiste eingeschlafen, und die Zahlen für das Schloss haben sich vier andere Pokémon geschnappt. Findet sie, löst ihre Rätsel und holt sie in euer Team.',
  finale: {
    ort: 'Spielplatz am Mühlchen', pokemon: 'Relaxo', lat: 51.401251, lon: 7.342759, radius: 20,
    weg: 'Euer Team ist komplett! Lauft zu dem Ort, den Enton euch verraten hat.',
    text: 'Pssst, hier schläft Relaxo. Stellt leise eure Zahlen ein, dann wacht es auf und gibt die Kiste frei.',
    ende: 'Relaxo gähnt, streckt sich und rollt zur Seite. Der Schatz gehört euch!'
  },
  stationen: [
    { ort: 'Dorfkirche', pokemon: 'Palimpalim', lat: 51.401178, lon: 7.341965, radius: 20,
      weg: 'Hört ihr das Klingeln? Dieses Pokémon mag Glocken. Sucht das alte Haus mit dem Turm.',
      frage: 'Palimpalim läutet mit der Kirche um die Wette. Um ein Uhr schlägt es einmal, um zwei Uhr zweimal, um drei Uhr dreimal. Wie viele Schläge sind das zusammen?',
      art: 'eingabe', loesungen: ['6', 'sechs'],
      tipps: ['Rechnet alle drei Uhrzeiten zusammen.', '1 + 2 + 3'] },
    { ort: 'Das Mühlchen', pokemon: 'Hefel', lat: 51.401211, lon: 7.343017, radius: 20,
      weg: 'Hier duftet es nach frischem Teig. Sucht das kleine Fachwerkhaus am Bach.',
      frage: 'Hefel hat Hunger und bringt alles durcheinander. Tippt der Reihe nach an: Wie wird aus Korn ein Brot?',
      art: 'reihenfolge', loesungen: ['Korn ernten', 'Mehl mahlen', 'Teig kneten', 'Brot backen', 'Aufessen'],
      tipps: ['Womit fängt der Bauer an?', 'Erst kommt das Korn, dann das Mehl.'] },
    { ort: 'Brücke über die Elbsche', pokemon: 'Karpador', lat: 51.401727, lon: 7.343832, radius: 20,
      weg: 'Platsch! Folgt dem Bach, bis ihr trocken auf die andere Seite kommt.',
      frage: 'Karpador kann fast nur platschen. Aber wehe, es entwickelt sich! Welches riesige Pokémon wird aus ihm?',
      art: 'eingabe', loesungen: ['Garados'],
      tipps: ['Es ist blau, lang und sieht aus wie ein wütender Drache.', 'G A R _ D _ S'] },
    { ort: 'Uferweg', pokemon: 'Enton', lat: 51.401937, lon: 7.344594, radius: 20,
      weg: 'Da watschelt etwas Gelbes am Wasser. Geht am Bach entlang weiter, immer mit der Strömung.',
      frage: 'Enton weiß, wo Relaxo schläft. Aber es hat Kopfweh und redet verkehrt herum: ZTALPLEIPS',
      art: 'eingabe', loesungen: ['Spielplatz', 'der Spielplatz', 'zum Spielplatz'],
      tipps: ['Fangt beim letzten Buchstaben an.', 'Dort gibt es etwas zum Klettern und Rutschen.'] }
  ]
};

export const norm = s => String(s).trim().toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .replace(/[^a-z0-9]/g, '');

export function richtig(station, antwort) {
  if (station.art === 'reihenfolge')
    return antwort.length === station.loesungen.length && antwort.every((a, i) => a === station.loesungen[i]);
  const a = norm(antwort);
  return a !== '' && station.loesungen.some(l => norm(l) === a);
}

// Strecken mit der alten Kobold-Geschichte: gesetzte Orte und Code behalten, Texte erneuern
export function erneuere(s) {
  if (s?.titel !== 'Klappers Schatz' || pruefe(s).length || s.stationen.length !== STANDARD.stationen.length) return s;
  const n = structuredClone(STANDARD), ort = (neu, alt) => Object.assign(neu, { lat: alt.lat, lon: alt.lon, radius: alt.radius });
  n.code = s.code; n.zielZeigen = !!s.zielZeigen; ort(n.finale, s.finale); n.stationen.forEach((o, i) => ort(o, s.stationen[i]));
  return n;
}

export function pruefe(s) {
  const f = [], text = v => typeof v === 'string' && v.length <= 2000;
  const ortOk = o => o && text(o.ort) && text(o.weg) && (o.pokemon === undefined || text(o.pokemon)) && Number.isFinite(o.lat) && Math.abs(o.lat) <= 85
    && Number.isFinite(o.lon) && Math.abs(o.lon) <= 180 && o.radius >= 5 && o.radius <= 200;
  if (!s || s.version !== 1 || !text(s.titel) || !text(s.intro)) return ['Das ist keine gültige Strecke.'];
  if (!Array.isArray(s.stationen) || !s.stationen.length || s.stationen.length > 12) return ['Es braucht 1 bis 12 Stationen.'];
  if (!/^\d+$/.test(s.code) || s.code.length !== s.stationen.length)
    f.push(`Der Code braucht genau ${s.stationen.length} Ziffern, eine pro Station.`);
  s.stationen.forEach((o, i) => {
    if (!ortOk(o)) f.push(`Station ${i + 1}: Ort oder Radius fehlt.`);
    else if (!text(o.frage) || !['eingabe', 'reihenfolge'].includes(o.art) || !Array.isArray(o.loesungen)
      || !o.loesungen.length || !o.loesungen.every(text) || !Array.isArray(o.tipps) || !o.tipps.every(text))
      f.push(`Station ${i + 1}: Frage oder Lösung fehlt.`);
    else if (o.art === 'reihenfolge' && new Set(o.loesungen).size !== o.loesungen.length)
      f.push(`Station ${i + 1}: Zwei Teile der Reihenfolge sind gleich.`);
  });
  if (!ortOk(s.finale) || !text(s.finale.text) || !text(s.finale.ende)) f.push('Das Ziel ist unvollständig.');
  return f;
}

export function packe(s) {
  let b = ''; for (const c of new TextEncoder().encode(JSON.stringify(s))) b += String.fromCharCode(c);
  return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function entpacke(t) {
  const b = atob(t.replace(/-/g, '+').replace(/_/g, '/'));
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0))));
}
