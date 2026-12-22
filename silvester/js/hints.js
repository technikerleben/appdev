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
// Auch situationsabhängige Tipps verwenden eine aufgenommene Zeile.
export function contextualTip(c, n) {
  if (c === 'sicherung') {
    if (has('sicherung')) return 'tipp_fach';
    if (S.f.katzeWeg) return 'tipp_kiste';
    if (!S.f.licht && n === 2) return 'tipp_licht';
    if (has('knallerbsen') && n === 2) return 'tipp_knall';
    if (S.f.licht && has('knallerbsen') && n === 3) return 'tipp_erbsen';
  }
  if (c === 'schluessel' && has('schluessel')) return 'tipp_schloss';
  if (c === 'schluessel' && S.f.pkGesehen && n === 2)
    return has('knallerbsen') ? 'tipp_teilen' : 'tipp_tausch';
  if (c === 'code' && has('wimmelbild') && n === 2) return 'tipp_zaehlen';
  if (c === 'hebel' && has('polaroid') && n === 2) return 'tipp_foto';
}
