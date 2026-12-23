// Die Strecke: Orte, Texte, Rätsel. Hier lässt sich am leichtesten etwas ändern.
// Alles davon kann man auch in der App im Elternbereich anpassen und als Link weitergeben.

export const KARTE = {
  bild: 'karte/wengern.webp',
  grenzen: [[51.3986075, 7.3338650], [51.4040090, 7.3526297]]
};

// art: 'eingabe'      -> loesungen = alle Antworten, die gelten
// art: 'reihenfolge'  -> loesungen = die Teile in der richtigen Reihenfolge
export const STANDARD = {
  version: 1,
  titel: 'Klappers Schatz',
  code: '4729',
  zielZeigen: false,
  intro: 'Im alten Mühlchen von Wengern wohnt Klapper, der Mühlenkobold. Er hat eure Schatzkiste mit einem Zahlenschloss verriegelt und die Zahlen im Dorf versteckt. Wer seine Rätsel löst, bekommt sie zurück.',
  finale: {
    ort: 'Spielplatz am Mühlchen', lat: 51.401251, lon: 7.342759, radius: 20,
    weg: 'Alle Zahlen sind da! Lauft zurück zu dem Ort, den ihr gerade entziffert habt.',
    text: 'Hier in der Nähe steht die Kiste. Dreht eure Zahlen ins Schloss.',
    ende: 'Klapper gibt sich geschlagen. Der Schatz gehört euch!'
  },
  stationen: [
    { ort: 'Dorfkirche', lat: 51.401178, lon: 7.341965, radius: 20,
      weg: 'Sucht das alte Haus mit Turm und Glocken.',
      frage: 'Klapper zählt Glockenschläge: Um ein Uhr schlägt es einmal, um zwei Uhr zweimal, um drei Uhr dreimal. Wie viele Schläge sind das zusammen?',
      art: 'eingabe', loesungen: ['6', 'sechs'],
      tipps: ['Rechnet alle drei Uhrzeiten zusammen.', '1 + 2 + 3'] },
    { ort: 'Das Mühlchen', lat: 51.401211, lon: 7.343017, radius: 20,
      weg: 'Klapper ist nach Hause gelaufen. Sucht das kleine Fachwerkhaus am Bach.',
      frage: 'In der Mühle ist alles durcheinander. Tippt der Reihe nach an: Wie wird aus Korn ein Brot?',
      art: 'reihenfolge', loesungen: ['Korn ernten', 'Mehl mahlen', 'Teig kneten', 'Brot backen', 'Aufessen'],
      tipps: ['Womit fängt der Bauer an?', 'Erst kommt das Korn, dann das Mehl.'] },
    { ort: 'Brücke über die Elbsche', lat: 51.401727, lon: 7.343832, radius: 20,
      weg: 'Folgt dem Wasser, bis ihr trocken auf die andere Seite kommt.',
      frage: 'Ich habe ein Bett und schlafe nie. Ich laufe immer und habe keine Beine. Wer bin ich?',
      art: 'eingabe', loesungen: ['Bach', 'der Bach', 'Fluss', 'der Fluss', 'Elbsche', 'die Elbsche', 'Elbschebach', 'Wasser', 'das Wasser', 'Ruhr', 'die Ruhr'],
      tipps: ['Schaut mal nach unten.', 'Es ist nass und fließt zur Ruhr.'] },
    { ort: 'Uferweg', lat: 51.401937, lon: 7.344594, radius: 20,
      weg: 'Geht am Wasser entlang weiter, immer mit der Strömung.',
      frage: 'Klapper hat euch einen Zettel hingelegt, aber er schreibt gern verkehrt herum: ZTALPLEIPS',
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

export function pruefe(s) {
  const f = [], text = v => typeof v === 'string' && v.length <= 2000;
  const ortOk = o => o && text(o.ort) && text(o.weg) && Number.isFinite(o.lat) && Math.abs(o.lat) <= 85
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
