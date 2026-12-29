// Vorlesen mit der Sprachausgabe des Browsers. Ab Werk aus, Schalter im Menü.
const synth = () => typeof window !== 'undefined' && window.SpeechSynthesisUtterance ? window.speechSynthesis : null;

// Tonlage und Tempo je Figur, damit sie auch mit einer einzigen Stimme verschieden klingen
const FIGUR = {
  jetzt: ['w', 1], gerda: ['w', 1.15], lola: ['w', .9], ilvy: ['w', 1.05],
  leopold: ['m', .8], uwe: ['m', .95, .9], nils: ['w', 1.5, 1.05], kuckuck: ['w', 1.7, 1.05], mammut: ['m', .3, .7],
};
// Der Browser verrät nur den Namen einer Stimme, nicht ob sie hoch oder tief ist
const NAME = { w: /hedda|katja|anna|petra|helena|amala|seraphina|google deutsch|x-(nfh|dea)/i, m: /stefan|conrad|markus|viktor|martin|yannick|killian|florian|x-(deb|deg)/i };

const deutsche = () => (synth()?.getVoices() || []).filter(v => /^de([-_]|$)/i.test(v.lang));
// Stimmen auf dem Gerät zuerst: Sie laufen ohne Netz und schicken den Text nicht an einen Dienst
export function waehle(stimmen, art) {
  const l = [...stimmen].sort((a, b) => b.localService - a.localService);
  return l.find(v => NAME[art].test(v.name)) || l.find(v => NAME[art === 'w' ? 'm' : 'w'].test(v.name)) || l[0];
}
// 'ok', 'fehlt' (Browser kann es nicht) oder 'keine' (keine deutsche Stimme installiert)
export function vorlesbar() {
  const s = synth();
  return !s ? 'fehlt' : s.getVoices().length && !deutsche().length ? 'keine' : 'ok';
}

// Manche Browser brechen lange Texte ab, deshalb satzweise in kurzen Stücken
export function stuecke(text, max = 180) {
  const aus = [];
  for (const satz of text.replace(/\u00ad/g, '').replace(/[♪*]/g, '').replace(/\s+/g, ' ').trim().match(/.+?(?:[.!?…]+[“"]?(?=\s|$)|$)/g) || []) {
    const s = satz.trim(), n = aus.length - 1;
    if (n >= 0 && aus[n].length + s.length < max) aus[n] += ' ' + s; else if (s) aus.push(s);
  }
  return aus;
}

let an = false, lauf = 0, timer, halten = [];
export function still() { lauf++; clearTimeout(timer); halten = []; const s = synth(); if (s && (s.speaking || s.pending)) s.cancel(); }
export function stelleStimme(v) { an = v; if (!v) still(); }

export function sprich(wer, text, fertig) {
  const s = synth(), unterbricht = s && (s.speaking || s.pending);
  still();
  if (!an || !s) return false;
  const nr = lauf, [art, hoehe, tempo = 1] = FIGUR[wer] || ['w', .95], stimmen = deutsche(), stimme = stimmen.length ? waehle(stimmen, art) : null;
  // Fehlt die passende Stimme, muss die Tonlage den Unterschied machen
  const tief = art === 'm' && !(stimme && NAME.m.test(stimme.name)) ? .75 : 1;
  const teile = [].concat(text).flatMap(t => stuecke(t));
  if (!teile.length) return false;
  // Die Liste hält die Stücke fest, sonst räumt Chrome sie mitten im Satz weg
  halten = teile.map((t, i) => {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'de-DE'; if (stimme) u.voice = stimme;
    u.pitch = hoehe * tief; u.rate = tempo;
    if (i === teile.length - 1) u.onend = () => { if (nr === lauf) fertig?.(); };
    u.onerror = () => { if (nr === lauf) fertig?.(); };
    return u;
  });
  const los = () => { if (nr === lauf) halten.forEach(u => s.speak(u)); };
  // Direkt nach dem Abbrechen verschluckt Chrome den nächsten Text. Sonst sofort: iOS erlaubt es nur im Antippen selbst.
  if (unterbricht) timer = setTimeout(los, 80); else los();
  return true;
}
// iOS gibt die Sprachausgabe nach dem Laden erst frei, wenn beim Antippen etwas gesprochen wird
export function wecke() { const s = synth(); if (!an || !s) return; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; s.speak(u); }

// Lesbarer Text einer Nahaufnahme, ohne Knöpfe, Bilder und zugeklappte Abschnitte
export function blattText(blatt) {
  return [...blatt.querySelectorAll('h3, p, .seite, tr, .notiz > b')].filter(e => !e.closest('details:not([open]), header, form')).map(e => {
    const k = e.cloneNode(true);
    k.querySelectorAll('button, svg').forEach(x => x.remove());
    k.querySelectorAll('br, th').forEach(x => x.after('. '));
    return k.textContent.replace(/([.!?…:]) ?\. /g, '$1 ').trim();
  }).filter(Boolean);
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) still(); });
synth()?.getVoices();
