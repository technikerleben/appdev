// Dauerhafte Spielregeln. Übergangszustände aus früheren Spielständen reparieren.
export const CHAINS = ['sicherung', 'hebel', 'code', 'buchstaben', 'schluessel'];
export const HEBEL_ZIEL = [2, 0, 2],
  HEBEL_START = [1, 2, 0],
  CODE_ZIEL = [3, 5, 2, 4];
export const WORT = 'PENG',
  LEER = '____',
  BUCHSTABEN = ['A', 'E', 'G', 'N', 'P', 'U']; // jede der vier Tasten blättert durch diese Auswahl
export const SCHILDER = ['G', 'E', 'N', 'P']; // Blume, Mond, Herz, Stern
export const SAVE_KEY = 'wichtel-alarm-spielstand-v2';
export const fertig = () => CHAINS.filter((c) => S.f['ok_' + c]).length;
export const S = {
  scene: 'titel',
  inv: [],
  sel: null,
  busy: false,
  talking: false,
  pop: new Set(),
  newItem: null,
  hint: Object.fromEntries(CHAINS.map((c) => [c, 0])),
  f: { lev: [...HEBEL_START], code: [0, 0, 0, 0], eingabe: LEER },
  voice: true,
};
export const has = (i) => S.inv.includes(i);
export function repair(data, items) {
  const f = { ...data.f };
  if (f.heard !== undefined) {
    f.heard = Array.isArray(f.heard) ? f.heard.filter(t => t && CHAINS.includes(t.chain)
      && [1, 2, 3].includes(t.n) && typeof t.id === 'string' && /^tipp_[a-z_0-9]+$/.test(t.id)).slice(0, 15) : [];
  }
  if (f.marks !== undefined) {
    f.marks = Array.isArray(f.marks) ? f.marks.filter(m =>
      Array.isArray(m) && m.length === 3 && m.slice(0, 2).every(v => Number.isFinite(v) && v >= 0 && v <= 1)
      && Number.isInteger(m[2]) && m[2] >= 0 && m[2] < 4).slice(0, 100) : [];
  }
  const inv = new Set(data.inv.filter((i) => Object.hasOwn(items, i)));
  const valid = (a, n, max) =>
    Array.isArray(a) && a.length === n && a.every((i) => Number.isInteger(i) && i >= 0 && i <= max);
  if (!valid(f.lev, 3, 2)) f.lev = [...HEBEL_START];
  if (!valid(f.code, 4, 9)) f.code = [0, 0, 0, 0];
  if (typeof f.eingabe !== 'string' || f.eingabe.length !== 4 || [...f.eingabe].some((l) => l !== '_' && !BUCHSTABEN.includes(l)))
    f.eingabe = LEER;
  if (f.eingabe === WORT) f.ok_buchstaben = true;
  if (f.lev.every((v, i) => v === HEBEL_ZIEL[i])) f.ok_hebel = true;
  if (f.code.every((v, i) => v === CODE_ZIEL[i])) f.ok_code = true;
  if (f.ok_hebel) f.lev = [...HEBEL_ZIEL];
  if (f.ok_code) f.code = [...CODE_ZIEL];
  if (f.ok_buchstaben) f.eingabe = WORT;
  if (f.erbsenPk || f.pkSchluessel || inv.has('schluessel') || f.ok_schluessel) {
    f.pkSchluessel = f.pkGesehen = f.erbsen = true;
    if (!f.ok_schluessel) inv.add('schluessel');
  }
  // Auch ältere Spielstände nach dem Tausch erhalten die Schachtel zurück.
  if (f.erbsen) inv.add('knallerbsen');
  if (f.ok_schluessel) inv.delete('schluessel');
  if (f.sicherung || f.ok_sicherung || inv.has('sicherung')) {
    f.katzeWeg = f.sicherung = true;
    if (f.ok_sicherung) inv.delete('sicherung');
    else inv.add('sicherung');
  }
  // Altes Katzenspielzeug vor dem ersten Knall wieder in seine Teile zerlegen.
  if (!f.katzeWeg && (f.gebastelt || data.inv.includes('spielzeug'))) {
    f.korken = f.luftschlange = true;
    inv.add('korken');
    inv.add('luftschlange');
  } else if (f.luftschlangeWeg) {
    f.luftschlange = false;
  }
  delete f.luftschlangeWeg;
  delete f.mitSchachtelGelockt;
  delete f.gebastelt;
  delete f.gezaehlt;
  delete f.katzeRennt;
  f.bereit = CHAINS.every((c) => f['ok_' + c]);
  return {
    ...data,
    inv: [...inv],
    f,
    hint: data.version === 3 ? data.hint : {},
    playMs: Math.max(0, Number(data.playMs) || 0),
  };
}
