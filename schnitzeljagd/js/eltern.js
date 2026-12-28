// Elternbereich: Notfallknöpfe, Strecke bearbeiten, Strecke weitergeben
import { pruefe, packe } from './strecke.js';

let entwurf = null, offen = -1;

export function zeigeEltern(u) {
  const { h } = u;
  entwurf ||= structuredClone(u.strecke());
  const s = entwurf, fehler = h('p', { className: 'warn', role: 'alert' });
  const feld = (name, o, k, art = 'input', extra = {}) => {
    const e = h(art, { value: o[k], oninput: () => { o[k] = extra.type === 'number' ? Number(e.value) : e.value; }, ...extra });
    return h('label', {}, name, e);
  };
  const zeilen = (name, o, k) => {
    const e = h('textarea', { value: o[k].join('\n'), oninput: () => { o[k] = e.value.split('\n').map(t => t.trim()).filter(Boolean); } });
    return h('label', {}, name, e);
  };
  const pokemon = o => { o.pokemon ??= ''; return feld('Pokémon (darf leer bleiben)', o, 'pokemon'); };
  const ort = (o, nr) => {
    const k = h('p', { className: 'koord' });
    const male = z => { k.textContent = `${o.lat.toFixed(5)}, ${o.lon.toFixed(5)}${z || ''}`; }; male();
    return h('div', {},
      h('div', { className: 'zeile' },
        h('button', { type: 'button', onclick: async e => {
          const b = e.currentTarget; b.disabled = true; b.textContent = 'Messe 10 Sekunden …';
          try { const p = await u.messeOrt(); o.lat = p.lat; o.lon = p.lon; male(`, auf etwa ${Math.round(p.genau)} m genau`); u.hinweis('Ort gesetzt. Speichern nicht vergessen.'); }
          catch (f) { u.hinweis(f.message, 5000); }
          b.disabled = false; b.textContent = 'Hier stehe ich';
        } }, 'Hier stehe ich'),
        h('button', { type: 'button', onclick: async () => { offen = nr; Object.assign(o, await u.waehleAufKarte(o)); zeigeEltern(u); } }, 'Auf der Karte')), k);
  };
  const station = (o, n) => {
    const loes = h('div'), wahl = h('select', { onchange: () => { o.art = wahl.value; maleL(); } },
      h('option', { value: 'eingabe' }, 'Antwort eintippen'), h('option', { value: 'reihenfolge' }, 'Reihenfolge antippen'));
    wahl.value = o.art;
    const maleL = () => loes.replaceChildren(zeilen(o.art === 'reihenfolge' ? 'Teile in richtiger Reihenfolge, je Zeile eins' : 'Gültige Antworten, je Zeile eine', o, 'loesungen')); maleL();
    return h('details', { open: offen === n }, h('summary', {}, `${n + 1}. ${o.ort}`), ort(o, n),
      feld('Name', o, 'ort'), pokemon(o), feld('Hinweis zum Ort', o, 'weg', 'textarea'), feld('Rätsel', o, 'frage', 'textarea'),
      h('label', {}, 'Art', wahl), loes, zeilen('Tipps, je Zeile einer', o, 'tipps'),
      feld('Radius in Metern', o, 'radius', 'input', { type: 'number', min: 5, max: 200 }),
      h('div', { className: 'zeile' },
        s.stationen.length < 12 ? h('button', { type: 'button', onclick: () => {
          s.stationen.splice(n + 1, 0, { ...structuredClone(o), ort: 'Neue Station', pokemon: '', weg: '', frage: '', art: 'eingabe', loesungen: [], tipps: [] });
          s.code = s.code.slice(0, n + 1) + '1' + s.code.slice(n + 1); offen = n + 1; zeigeEltern(u); } }, 'Station danach einfügen') : null,
        s.stationen.length > 1 ? h('button', { type: 'button', onclick: () => {
          if (!confirm(`„${o.ort}“ entfernen?`)) return;
          s.stationen.splice(n, 1); s.code = s.code.slice(0, n) + s.code.slice(n + 1); offen = -1; zeigeEltern(u); } }, 'Entfernen') : null));
  };
  const speichern = () => {
    const f = pruefe(s); fehler.textContent = f.join(' ');
    if (f.length) { fehler.scrollIntoView({ block: 'center' }); return false; }
    u.speichere(s); return true;
  };
  const raus = () => { entwurf = null; offen = -1; };
  const haken = h('input', { type: 'checkbox', checked: s.zielZeigen, onchange: () => { s.zielZeigen = haken.checked; } });

  const b = u.blatt(false, h('h2', {}, 'Für Eltern'),
    u.stand() ? h('div', {}, h('p', {}, 'Falls das GPS streikt:'), h('div', { className: 'zeile' },
      h('button', { type: 'button', onclick: () => { raus(); u.freigeben(); } }, 'Rätsel jetzt freigeben'),
      h('button', { type: 'button', onclick: () => { raus(); u.ueberspringen(); } }, 'Station überspringen'),
      h('button', { type: 'button', onclick: () => { raus(); u.zeigeStart(); } }, 'Zum Startbildschirm'))) : null,
    h('h3', {}, 'Strecke'),
    h('p', {}, 'Lauft die Strecke einmal ab und tippt an jeder Station auf „Hier stehe ich“.'),
    ...s.stationen.map(station),
    h('details', { open: offen === 99 }, h('summary', {}, `Ziel: ${s.finale.ort}`), ort(s.finale, 99), feld('Name', s.finale, 'ort'), feld('Hinweis zum Ort', s.finale, 'weg', 'textarea'),
      feld('Text am Ziel', s.finale, 'text', 'textarea'), feld('Schlusstext', s.finale, 'ende', 'textarea'), feld('Radius in Metern', s.finale, 'radius', 'input', { type: 'number', min: 5, max: 200 })),
    h('details', {}, h('summary', {}, 'Titel, Geschichte und Zahlencode'), feld('Titel', s, 'titel'), feld('Geschichte am Anfang', s, 'intro', 'textarea'),
      feld('Zahlencode der Schatzkiste', s, 'code', 'input', { inputMode: 'numeric' }), h('label', { className: 'haken' }, haken, 'Ziel auf der Karte zeigen (leichter)')),
    fehler,
    h('button', { className: 'gross', onclick: () => { if (speichern()) { raus(); u.zurueck(); u.hinweis('Gespeichert'); } } }, 'Speichern'),
    h('button', { className: 'gross zweit', onclick: async () => {
      if (!speichern()) return;
      const url = `${location.origin}/schnitzeljagd/#s=${packe(s)}`;
      try { if (navigator.share) await navigator.share({ title: s.titel, url }); else { await navigator.clipboard.writeText(url); u.hinweis('Link kopiert'); } }
      catch (f) { if (f.name !== 'AbortError') prompt('Link zum Kopieren:', url); }
    } }, 'Speichern und Link teilen'),
    h('button', { className: 'text', onclick: () => { raus(); u.zurueck(); } }, 'Abbrechen'),
    h('button', { className: 'text', onclick: () => { if (confirm('Alle Änderungen verwerfen und die Beispielstrecke laden?')) { entwurf = u.standard(); offen = -1; zeigeEltern(u); } } }, 'Beispielstrecke laden'));
  b.classList.add('eltern');
  b.querySelector('details[open]')?.scrollIntoView();
}
