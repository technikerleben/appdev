import { S, has, CHAINS } from './state.js';

// Die letzte Interaktion hat Vorrang. Ein gefundener Hinweis ist noch keine Bitte um Auflösung.
export function focusHint() {
  const f = S.f,
    open = CHAINS.filter((c) => !f['ok_' + c]);
  const near = {
    fernglas: ['buchstaben', 'schluessel'],
    schuppen: [f.licht && !f.zange && f.fotoGesehen ? 'hebel' : 'sicherung', 'hebel'],
    lager: [f.pkGesehen && !f.pkSchluessel ? 'schluessel' : 'code', 'code', 'schluessel'],
  };
  return [
    S.focus,
    ...(near[S.scene] || []),
    has('sicherung') && 'sicherung',
    has('schluessel') && 'schluessel',
    has('polaroid') && 'hebel',
    has('wimmelbild') && 'code',
    has('zettel') && 'buchstaben',
    ...open,
  ].find((c) => open.includes(c));
}
export function contextualTip(c, n) {
  if (c === 'sicherung') {
    if (has('sicherung')) return 'Das leere Fach links am Pult wartet auf die Sicherung.';
    if (S.f.katzeWeg) return 'Schau nach, was unter Brummel auf der Kiste lag.';
    if (has('spielzeug')) return 'Probier dein neues Spielzeug bei Brummel im Schuppen aus!';
    if (!S.f.licht && n === 2)
      return 'Auf der Fensterbank im Bauwagen findest du eine Taschenlampe. Benutze sie im Schuppen.';
    if (S.f.licht && has('knallerbsen') && n === 2) return 'Brummel spitzt die Ohren, wenn etwas raschelt.';
    if (S.f.licht && has('knallerbsen') && n === 3)
      return 'Tippe auf die Knallerbsen und dann auf Brummel. Das Rascheln der Schachtel lockt ihn von der Kiste.';
  }
  if (c === 'schluessel' && has('schluessel')) return 'Steck den Schlüssel rechts neben den Hebeln ins Schloss.';
  if (c === 'schluessel' && S.f.pkGesehen && n === 2)
    return 'Pumpernickel möchte etwas, das knallt. Durchsuche die Holzkiste im Bauwagen.';
  if (c === 'code' && has('wimmelbild') && n === 2)
    return 'Öffne das Bild. Schalte „Markieren“ ein und tippe jeden Glücksbringer einmal an.';
  if (c === 'hebel' && has('polaroid') && n === 2)
    return 'Öffne das Foto am Pult und tippe auf „Anheften“. Vergleiche jeden Hebel mit dem Foto.';
}
