// Laute und Lautgesetze. Ein Wort ist eine Liste von Lauten (IPA-nah), betont wird immer die erste Silbe.

export const VOKALE = new Set(['a','e','i','o','u','ø','y','ə','ã','ẽ','ĩ','õ','ũ']);
export const istV = p => VOKALE.has(p);
export const silben = w => w.filter(istV).length;

// Schreibung so, dass man sie deutsch lesen kann
const SCHRIFT = { 'ʃ':'sch','x':'ch','θ':'th','ð':'dh','ɣ':'gh','tʃ':'tsch','dʒ':'dsch','ts':'z','ø':'ö','y':'ü','ə':'ĕ','ŋ':'ng' };
export const schreibe = w => w.map(p => SCHRIFT[p] || p).join('');

// Merkmale: [Ort 0–10 vorn→hinten, Art, stimmhaft]
const K = {
  p:[0,0,0], b:[0,0,1], m:[0,3,1], pf:[.5,1,0], f:[1,2,0], v:[1,2,1], w:[1,4,1],
  t:[3,0,0], d:[3,0,1], n:[3,3,1], ts:[3,1,0], s:[3.5,2,0], 'θ':[2.5,2,0], 'ð':[2.5,2,1], l:[3,4,1], r:[3.5,4,1],
  'tʃ':[5,1,0], 'dʒ':[5,1,1], 'ʃ':[5,2,0], j:[6,4,1],
  k:[8,0,0], g:[8,0,1], x:[8,2,0], 'ɣ':[8,2,1], h:[10,2,0],
};
const VQ = { i:[0,0],y:[.6,0],e:[0,1],'ø':[.6,1],a:[1,2],o:[2,1],u:[2,0],'ə':[1,1],'ĩ':[0,.3],'ẽ':[0,1.3],'ã':[1,2.3],'õ':[2,1.3],'ũ':[2,.3] };
export function lautAbstand(a, b) {
  if (a === b) return 0;
  const va = istV(a), vb = istV(b);
  if (va !== vb) return 1;
  if (va) return Math.min(1, .15 + .22 * (Math.abs(VQ[a][0]-VQ[b][0]) + Math.abs(VQ[a][1]-VQ[b][1])));
  const A = K[a], B = K[b];
  return Math.min(1, .1 + .09*Math.abs(A[0]-B[0]) + .14*Math.abs(A[1]-B[1]) + .12*Math.abs(A[2]-B[2]));
}
export function wortAbstand(a, b) {
  const n = a.length, m = b.length;
  let prev = Array.from({length:m+1}, (_,j) => j*.8);
  for (let i=1;i<=n;i++) {
    const cur = [i*.8];
    for (let j=1;j<=m;j++) cur[j] = Math.min(prev[j]+.8, cur[j-1]+.8, prev[j-1]+lautAbstand(a[i-1], b[j-1]));
    prev = cur;
  }
  return prev[m] / Math.max(n, m);
}

// ---- Ist das noch sprechbar? ----
const HINDERNIS = p => !istV(p) && K[p][1] <= 2;
const FLIESST = p => p==='r'||p==='l'||p==='w'||p==='j';
export function sprechbar(w) {
  if (!w.some(istV)) return false;
  let i = 0; while (i<w.length && !istV(w[i])) i++;
  if (i > 2) return false;
  if (i === 2 && !((HINDERNIS(w[0]) && FLIESST(w[1])) || (w[0]==='s' && !FLIESST(w[1]) && w[1]!=='s'))) return false;
  let e = w.length-1, c = 0; while (!istV(w[e])) { e--; c++; }
  if (c > 2) return false;
  if (c === 2 && (FLIESST(w[w.length-1]) || K[w[w.length-1]][1]===3 || (HINDERNIS(w[w.length-2]) && w[w.length-1]!=='s' && w[w.length-1]!=='t'))) return false;
  let lauf = 0;
  for (const p of w) { lauf = istV(p) ? 0 : lauf+1; if (lauf > 3) return false; }
  return true;
}
// Fuge glätten: Doppellaute und unaussprechliche Haufen
export function glaette(w) {
  let o = [];
  for (const p of w) {
    const l = o[o.length-1];
    if (l === p) continue;
    if (l==='n' && (p==='p'||p==='b'||p==='m')) o[o.length-1] = 'm';
    if (p==='m' && o[o.length-1]==='m') continue;
    o.push(p);
  }
  for (let i=1;i<o.length-2;i++)
    if (!istV(o[i-1]) && !istV(o[i]) && !istV(o[i+1]) && !FLIESST(o[i+1])) { o.splice(i,1); i--; }
  return o;
}

// ---- Regelbau ----
const zw = (w,i) => i>0 && i<w.length-1 && istV(w[i-1]) && istV(w[i+1]);
const erster = w => w.findIndex(istV);
const tausch = (map, wo) => w => w.map((p,i) => (map[p] !== undefined && (!wo || wo(w,i))) ? map[p] : p);
// Weglassen: von hinten nach vorn, nur solange das Wort sprechbar bleibt
const weg = wo => w => {
  let o = w.slice();
  for (let i=o.length-1;i>=0;i--) if (wo(o,i)) { const n = o.slice(0,i).concat(o.slice(i+1)); if (sprechbar(n)) o = n; }
  return o;
};
const setze = (p, teile, wo) => w => w.flatMap((q,i) => q===p && wo(w,i) ? teile : [q]);
const betont = (w,i) => i === erster(w);
const ende = (w,i) => i === w.length-1;
const vorn = new Set(['i','e','j','y','ø','ĩ','ẽ']);

// Jede Regel: was passiert, und wo es das wirklich gab
export const GESETZE = [
  { id:'weich', g:3, name:'p, t, k werden zwischen Vokalen weich', echt:'Latein lupum „Wolf“ → spanisch lobo',
    f: tausch({p:'b',t:'d',k:'g'}, zw) },
  { id:'reibe', g:2.5, name:'b, d, g reiben zwischen Vokalen nur noch', echt:'So klingt das b in spanisch lobo heute',
    f: tausch({b:'v',d:'ð',g:'ɣ'}, zw) },
  { id:'schwund', g:2, name:'dh und gh verstummen zwischen Vokalen', echt:'Latein vita → französisch vie „Leben“',
    f: weg((w,i) => (w[i]==='ð'||w[i]==='ɣ') && zw(w,i)) },
  { id:'grimm', g:1.6, name:'p, t, k werden zu f, th, ch', echt:'Latein pater, tres neben englisch father, three',
    f: tausch({p:'f',t:'θ',k:'x'}, (w,i) => w[i-1]!=='s') },
  { id:'hoch', g:1.8, name:'p, t, k werden nach Vokal zu f, s, ch', echt:'Englisch open, water, make neben offen, Wasser, machen',
    f: tausch({p:'f',t:'s',k:'x'}, (w,i) => i>0 && istV(w[i-1])) },
  { id:'zett', g:1.4, name:'t am Wortanfang wird zu z, p zu pf', echt:'Englisch ten, pound neben zehn, Pfund',
    f: tausch({t:'ts',p:'pf'}, (w,i) => i===0 && istV(w[1])) },
  { id:'kch', g:1.4, name:'k wird am Wortende zu ch', echt:'Niederdeutsch ik neben hochdeutsch ich',
    f: tausch({k:'x'}, (w,i) => ende(w,i) && i>0 && istV(w[i-1])) },
  { id:'hart', g:1.6, name:'Am Wortende wird alles hart', echt:'Deutsch Hund, gesprochen „Hunt“, aber Hunde',
    f: tausch({b:'p',d:'t',g:'k',v:'f','ð':'θ','ɣ':'x','dʒ':'tʃ'}, ende) },
  { id:'endvokal', g:2.2, name:'Der Vokal am Wortende fällt weg', echt:'Althochdeutsch herza → Herz',
    f: weg((w,i) => ende(w,i) && istV(w[i]) && silben(w)>1) },
  { id:'endstopp', g:1.6, name:'p, t, k am Wortende verstummen', echt:'Französisch petit, geschrieben mit t, gesprochen ohne',
    f: weg((w,i) => ende(w,i) && ['p','t','k'].includes(w[i])) },
  { id:'ends', g:1.2, name:'s am Wortende verstummt', echt:'Französisch temps, gesprochen „tã“',
    f: weg((w,i) => ende(w,i) && w[i]==='s') },
  { id:'nase', g:1.2, name:'n und m am Wortende ziehen in den Vokal', echt:'Latein bonum → französisch bon',
    f: w => { const n=w.length, m={a:'ã',e:'ẽ',i:'ĩ',o:'õ',u:'ũ','ə':'ẽ'}; return n>2 && (w[n-1]==='n'||w[n-1]==='m') && m[w[n-2]] ? [...w.slice(0,n-2), m[w[n-2]]] : w; } },
  { id:'tsch', g:2, name:'k und g werden vor e und i zu tsch und dsch', echt:'Latein centum → italienisch cento, gesprochen „tschento“',
    f: tausch({k:'tʃ',g:'dʒ'}, (w,i) => vorn.has(w[i+1])) },
  { id:'sch', g:1.8, name:'tsch wird zu sch', echt:'Französisch chanter begann im Mittelalter noch mit „tsch“',
    f: tausch({'tʃ':'ʃ','dʒ':'ʃ'}) },
  { id:'schch', g:.8, name:'sch rutscht nach hinten zu ch', echt:'Altspanisch dixo „sagte“, mit sch → heute dijo, mit ch',
    f: tausch({'ʃ':'x'}) },
  { id:'sh', g:1, name:'s am Wortanfang wird zu h', echt:'Griechisch hepta „sieben“, wo Latein septem hat',
    f: tausch({s:'h'}, (w,i) => i===0 && istV(w[1])) },
  { id:'hweg', g:1.6, name:'h verstummt', echt:'Latein habere → italienisch avere „haben“',
    f: weg((w,i) => w[i]==='h') },
  { id:'chh', g:1.2, name:'ch und f am Wortanfang werden zu h', echt:'Latein filius → spanisch hijo „Sohn“',
    f: tausch({x:'h',f:'h'}, (w,i) => i===0 && istV(w[1])) },
  { id:'sr', g:1, name:'s wird zwischen Vokalen zu r', echt:'Latein flos „Blume“, aber floris „der Blume“',
    f: tausch({s:'r'}, zw) },
  { id:'lw', g:1, name:'l wird am Silbenende zu w', echt:'Polnisch ł, einst ein dunkles l, klingt heute wie englisch w',
    f: tausch({l:'w'}, (w,i) => i>0 && istV(w[i-1]) && !istV(w[i+1])) },
  { id:'lr', g:1, name:'l wird zwischen Vokalen zu r', echt:'Latein solem → rumänisch soare „Sonne“',
    f: tausch({l:'r'}, zw) },
  { id:'vu', g:1.6, name:'v und w werden am Silbenende zu u', echt:'Latein navem → katalanisch nau „Schiff“',
    f: tausch({v:'u',w:'u'}, (w,i) => i>0 && ['a','e','i','o','ə','ø'].includes(w[i-1]) && !istV(w[i-2]||'') && !istV(w[i+1]||'')) },
  { id:'wv', g:1.6, name:'w wird zu v', echt:'Latein vinum, einst mit w wie in englisch water → italienisch vino',
    f: tausch({w:'v'}) },
  { id:'jot', g:1, name:'j wird am Wortanfang zu dsch', echt:'Latein iam → italienisch già „schon“',
    f: tausch({j:'dʒ'}, (w,i) => i===0) },
  { id:'thd', g:1.4, name:'th wird zu d', echt:'Englisch thing, that neben Ding, das',
    f: tausch({'θ':'d','ð':'d'}) },
  { id:'umlaut', g:2, name:'Ein i in der nächsten Silbe färbt den Vokal davor', echt:'So entstanden Gast und Gäste, Fuß und Füße',
    f: w => w.map((p,i) => { const m={a:'e',o:'ø',u:'y'}[p]; if (!m) return p; let j=i+1; while (j<w.length && !istV(w[j])) { if (w[j]==='j') return m; j++; } return w[j]==='i' ? m : p; }) },
  { id:'entrund', g:1.2, name:'ü wird zu i, ö zu e', echt:'Altenglisch fyr „Feuer“, mit ü → mittelenglisch oft fir',
    f: tausch({y:'i','ø':'e'}) },
  { id:'zwielaut', g:1.4, name:'Betontes i und u werden zu ei und au', echt:'Mittelhochdeutsch mīn hūs → mein Haus',
    f: w => { const i=erster(w), m={i:['a','i'],u:['a','u'],y:['o','i']}[w[i]]; return m && !istV(w[i+1]||'') ? [...w.slice(0,i),...m,...w.slice(i+1)] : w; } },
  { id:'einlaut', g:1.6, name:'ei und au werden zu e und o', echt:'Latein aurum → italienisch oro „Gold“',
    f: w => { const o=[]; for (let i=0;i<w.length;i++) { if (w[i]==='a'&&w[i+1]==='i') { o.push('e'); i++; } else if (w[i]==='a'&&w[i+1]==='u') { o.push('o'); i++; } else o.push(w[i]); } return o; } },
  { id:'ao', g:1.2, name:'Betontes a wird zu o', echt:'Altenglisch stān „Stein“ → englisch stone',
    f: tausch({a:'o'}, (w,i) => betont(w,i) && !istV(w[i+1]||'')) },
  { id:'brechung', g:1, name:'Betontes e und o brechen auf: je, wo', echt:'Latein bonum → italienisch buono „gut“',
    f: w => { const i=erster(w); if (w[i+1]===undefined || istV(w[i+1])) return w; const g={e:'j',o:'w'}[w[i]]; if (!g || (i>0 && FLIESST(w[i-1]))) return w; const n=[...w.slice(0,i),g,...w.slice(i)]; return sprechbar(n)?n:w; } },
  { id:'heben', g:1.4, name:'Unbetontes e und o rücken hoch zu i und u', echt:'Portugiesisch gato „Katze“, gesprochen „gatu“',
    f: tausch({e:'i',o:'u'}, (w,i) => i>erster(w)) },
  { id:'murmel', g:1, name:'Unbetonte Vokale werden zu gemurmeltem ĕ', echt:'Althochdeutsch namo → Name',
    f: w => w.map((p,i) => ['a','e','i','o','u','ø','y'].includes(p) && i>erster(w) && !istV(w[i-1]) ? 'ə' : p) },
  { id:'mitte', g:1.8, name:'Lange Wörter verschlucken den Vokal in der Mitte', echt:'Latein calidum → italienisch caldo „warm“',
    f: w => { if (silben(w)<3) return w; const v=w.map((p,i)=>istV(p)?i:-1).filter(i=>i>=0); const i=v[1]; const n=[...w.slice(0,i),...w.slice(i+1)]; return sprechbar(n)?n:w; } },
  { id:'angleich', g:1.4, name:'Treffen zwei harte Laute aufeinander, siegt der zweite', echt:'Latein octo → italienisch otto „acht“',
    f: w => w.filter((p,i) => !(['p','t','k','b','d','g'].includes(p) && w[i+1] && HINDERNIS(w[i+1]) && i>0)) },
  { id:'vorschlag', g:1, name:'Vor s und Konsonant tritt ein e', echt:'Latein schola → spanisch escuela „Schule“',
    f: w => w[0]==='s' && w[1] && !istV(w[1]) ? ['e',...w] : w },
  { id:'rhuepf', g:.8, name:'r tauscht den Platz mit dem Vokal', echt:'Altenglisch bridd „Vogel“ → englisch bird',
    f: w => { const o=w.slice(); for (let i=1;i<o.length-1;i++) if (o[i]==='r' && !istV(o[i-1]) && istV(o[i+1]) && o[i+2] && !istV(o[i+2])) { [o[i],o[i+1]]=[o[i+1],o[i]]; i++; } return sprechbar(o)?o:w; } },
  { id:'hiat', g:1.4, name:'Zwei gleiche Vokale verschmelzen', echt:'Latein cooperire → italienisch coprire „bedecken“',
    f: w => w.filter((p,i) => !(istV(p) && (w[i-1]===p || (p==='ə' && i>0 && istV(w[i-1])))) || w.length<3) },
];
export const GESETZ = Object.fromEntries(GESETZE.map(g => [g.id, g]));

export function wende(gesetz, w) {
  const n = glaette(gesetz.f(w));
  return sprechbar(n) ? n : w;
}
export const gleich = (a,b) => a.length===b.length && a.every((p,i)=>p===b[i]);

// Fremde Laute werden beim Entlehnen durch den nächsten eigenen ersetzt
export function einpassen(w, inventar) {
  return w.map(p => {
    if (inventar.has(p)) return p;
    let best=p, d=9;
    for (const q of inventar) { const e=lautAbstand(p,q); if (e<d) { d=e; best=q; } }
    return best;
  });
}
