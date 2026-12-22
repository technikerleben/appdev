// Die Welt: Orte, Wege, Wörter. Hier darf nach Herzenslust geändert werden.

// x, y in Karteneinheiten (0–100 breit, 0–125 hoch)
export const ORTE = {
  ursprung: { aus:'aus dem Tal', lage:'Im Tal, wo alles anfing', x:50, y:59, seite:'r' },
  bogen:    { aus:'von der Flussbiegung', lage:'An der Flussbiegung', x:58, y:77, von:'ursprung', jahr:80, seite:'l' },
  hochtal:  { aus:'aus dem Hochtal', lage:'Im Hochtal', x:27, y:27, von:'ursprung', jahr:150, seite:'r' },
  moor:     { aus:'vom Moor', lage:'Am Moor', x:17, y:65, von:'ursprung', jahr:260, seite:'r' },
  muendung: { aus:'von der Flussmündung', lage:'An der Flussmündung', x:45, y:99, von:'bogen', jahr:330, seite:'r' },
  wald:     { aus:'aus dem Ostwald', lage:'Im Ostwald', x:80, y:46, von:'ursprung', jahr:430, seite:'l' },
  bucht:    { aus:'von der Bucht', lage:'Über der Bucht', x:84, y:87, von:'bogen', jahr:560, seite:'l' },
  quelle:   { aus:'von der Quelle', lage:'An der Quelle, unterm Eis', x:62, y:16, von:'hochtal', jahr:640, seite:'r' },
  westkap:  { aus:'vom Westkap', lage:'Am Westkap', x:13, y:87, von:'muendung', jahr:710, seite:'r' },
  insel:    { aus:'von der Insel', lage:'Auf der Insel', x:80, y:112, von:'bucht', jahr:860, seite:'l' },
};
// naehe: wie leicht Leute und Laute hin und her wandern
export const WEGE = [
  ['ursprung','bogen',.8], ['ursprung','moor',.5], ['ursprung','hochtal',.3], ['ursprung','wald',.4],
  ['bogen','muendung',.7], ['bogen','bucht',.5], ['hochtal','quelle',.35], ['hochtal','moor',.2],
  ['quelle','wald',.15], ['wald','bucht',.3], ['moor','westkap',.35], ['muendung','westkap',.4],
  ['muendung','insel',.25], ['bucht','insel',.35],
];

// [Schlüssel, Bedeutung, Urform, Ersatz-Zusammensetzungen, Feld]
const W = (s, d, form, ersatz=[], feld='', mehr={}) => ({ s, d, form, ersatz, feld, ...mehr });
export const WOERTER = [
  W('fluss','Fluss','t a p a k',[['wasser','weg']],'land'),
  W('wartelicht','Wartelicht','h i l a m',[['weg','feuer']],'mensch',{ erklaert:'das Licht, das man brennen lässt, solange noch jemand unterwegs ist' }),
  W('eisstille','Eisstille','u n s o l',[['winter','fluss']],'land',{ erklaert:'die Stille am Morgen, an dem der Fluss zugefroren ist' }),
  W('ufermensch','Ufermensch','n e r i t',[['fluss','nachbar']],'mensch',{ erklaert:'jemand, den man nur vom anderen Ufer kennt' }),
  W('wasser','Wasser','n o m i',[['regen','fluss']],'land'),
  W('stein','Stein','k e d u',[['berg','knochen']],'land'),
  W('feuer','Feuer','h o s a',[['baum','sonne']],'land'),
  W('rauch','Rauch','s u g e',[['feuer','wind']],'land'),
  W('haus','Haus','b a l o',[['stein','herz']],'mensch'),
  W('berg','Berg','g a r u n',[['stein','gross'],['alt','stein']],'land'),
  W('wald','Wald','w i d e k a',[['baum','nacht']],'land'),
  W('baum','Baum','l u t o',[['wald','knochen']],'land'),
  W('fisch','Fisch','l i s a p',[['fluss','vogel']],'tier'),
  W('vogel','Vogel','p i l u',[['wind','lied']],'tier'),
  W('wolf','Wolf','r u k a s',[['wald','hund'],['nacht','hund']],'tier'),
  W('hund','Hund','k u n a',[['haus','wolf']],'tier'),
  W('ziege','Ziege','m e k i',[['berg','milch']],'tier'),
  W('brot','Brot','m a p e n',[['tag','hand']],'mensch'),
  W('milch','Milch','l o m a',[['mutter','wasser']],'mensch'),
  W('mutter','Mutter','a m u',[['milch','hand']],'mensch'),
  W('vater','Vater','o t a',[['alt','hand']],'mensch'),
  W('kind','Kind','n i k i',[['mutter','vogel']],'mensch'),
  W('nachbar','Nachbar','s e l a',[['feuer','hand']],'mensch'),
  W('fremder','Fremder','g o r u k',[['weg','wolf'],['weg','winter']],'mensch'),
  W('hand','Hand','t a m i',[['knochen','vogel']],'leib'),
  W('auge','Auge','o k i',[['tag','mund']],'leib'),
  W('mund','Mund','b u r e',[['lied','haus']],'leib'),
  W('herz','Herz','d u g a l',[['feuer','knochen']],'leib'),
  W('knochen','Knochen','r o p a t',[['tod','stein']],'leib'),
  W('tag','Tag','w e n a',[['sonne','weg']],'zeit'),
  W('nacht','Nacht','l u d a n',[['mond','weg']],'zeit'),
  W('winter','Winter','h i b a t',[['schnee','mond']],'zeit'),
  W('schnee','Schnee','s a p i r',[['winter','regen']],'zeit'),
  W('sonne','Sonne','a r e k',[['tag','feuer']],'zeit'),
  W('mond','Mond','j o m i',[['nacht','auge']],'zeit'),
  W('wind','Wind','h u w e',[['berg','lied']],'zeit'),
  W('regen','Regen','p e l a t',[['wind','wasser']],'zeit'),
  W('weg','Weg','d o r i n',[['stein','fluss']],'land'),
  W('boot','Boot','n a b u',[['fluss','haus']],'mensch'),
  W('tod','Tod','s i r o k',[['alt','nacht']],'mensch'),
  W('lied','Lied','l a l e n',[['mund','vogel']],'mensch'),
  W('gross','groß','m a r u k',[['berg','alt']],'art'),
  W('alt','alt','h a n o',[['winter','gross']],'art'),
];
// Dinge, die das erste Dorf nicht kannte: entstehen an einem Ort und wandern dann
export const NEUES = [
  { ...W('meer','Meer',''), ort:'muendung', jahr:340, teile:['gross','wasser'] },
  { ...W('salz','Salz',''), ort:'westkap', jahr:790, teile:['meer','stein'] },
  { ...W('eisen','Eisen',''), ort:'quelle', jahr:1010, teile:['feuer','stein'] },
  { ...W('glocke','Glocke',''), ort:'hochtal', jahr:1330, teile:['eisen','lied'] },
  { ...W('schrift','Schrift',''), ort:'insel', jahr:1510, teile:['auge','lied'] },
];
export const ALLE = [...WOERTER, ...NEUES];
export const WORT = Object.fromEntries(ALLE.map(w => [w.s, w]));

// Bedeutungen, die sich mit der Zeit verschieben können
export const SINN = {
  wartelicht:'Hoffnung', eisstille:'Frieden', ufermensch:'Freund', fremder:'Gast', rauch:'Zuhause',
  wolf:'Hunger', weg:'Leben', knochen:'Wahrheit', boot:'Abschied', wind:'Gerücht', stein:'Schweigen', mund:'Streit',
};
export const ENDE = 2000;
export const GRUENDUNG = ['fluss','wartelicht']; // Name des ersten Dorfs
export const NAMEN = { bogen:['fluss','hand'], hochtal:['gross','stein'], moor:['nacht','wasser'], muendung:['fluss','mund'], wald:['wald','haus'], bucht:['wind','haus'], quelle:['schnee','auge'], westkap:['tag','tod'], insel:['vogel','stein'] };

// Die erste Welt bekommt sechs Lautgesetze vorgegeben, damit aus tapak in den Bergen tapach
// und an der Küste tava und tau wird. Alles andere, und jede weitere Welt, ist Zufall.
export const ERSTE_WELT = 1001;
export const VORGABEN = [
  [230,'hochtal','kch'], [410,'muendung','weich'], [530,'muendung','reibe'], [640,'muendung','endstopp'], [780,'muendung','endvokal'], [890,'muendung','vu'],
];
