'use strict';
// Planungsmodell zu raetsellogik.md. Kein Import in index.html.
// Aufruf aus letzter-orbit mit node planung/phase-2-pruefen.cjs
const assert = require('node:assert/strict');

// Erreichbare Zustände aufbauen. Anschließend vom Ziel rückwärts prüfen,
// ob auch nach ungünstigen, aber erlaubten Entscheidungen ein Weg bleibt.
function graph(start, next) {
  const states = [start], reverse = new Map([[start, []]]);
  let edges = 0;
  for (const from of states) {
    for (const to of next(from)) {
      if (!reverse.has(to)) {
        reverse.set(to, []);
        states.push(to);
      }
      reverse.get(to).push(from);
      edges++;
    }
  }
  function reaches(goal) {
    const queue = states.filter(goal), ok = new Set(queue);
    assert(queue.length, 'Kein Ziel erreichbar');
    for (const to of queue) for (const from of reverse.get(to)) {
      if (!ok.has(from)) { ok.add(from); queue.push(from); }
    }
    return ok;
  }
  return {states, edges, reaches};
}

// 03 umfasst auch das kostenlose Betreten der Kapsel. Die Schleuse kann
// unzugänglich sein. Deshalb wird ihre Nachfüllung im Entwurf nie vorausgesetzt.
// v markiert ein bereits geöffnetes Ventil. Die Ventilaktion wird einzeln
// verbucht, damit Umkehren direkt danach und vor dem Zielufer enthalten ist.
function trips(name, tanks, reserve, valve, lock) {
  const level = (place, air, v) => [place, air, v].join('/');
  function next(state) {
    const [place, raw, bit] = state.split('/'), air = +raw, v = +bit;
    const out = [];
    function go(to, cost, min = cost, opened = v) {
      if (air >= min) out.push(level(to, air - cost, opened));
    }
    if (place === '03') {
      if (air < 100) out.push(level('03',100,v));
      go('hoch',8,16);
    } else if (place === 'hoch') {
      go('03',8); go('07',12,32);
    } else if (place === '07') {
      if (tanks && air < 100) out.push(level('07',100,v));
      go('Steg',0,44 + reserve);
      if (!v) go('Ventil',0,44 + reserve + valve);
      go('hoch',12,20);
    } else if (place === 'Ventil') {
      go('07',0); go('Steg',valve,valve,1);
    } else if (place === 'Steg') {
      go('07',0); go('Hangar',22);
    } else if (place === 'Hangar') {
      go('zurueck',0);
      if (lock && v && air < 100) out.push(level('Hangar',100,v));
    } else if (place === 'zurueck') {
      go('Hangar',0); go('07',22);
    }
    return out;
  }
  const g = graph(level('03',100,0), next);
  const safe = g.reaches(s => s.startsWith('03/100/'));
  const stuck = g.states.filter(s => !safe.has(s));
  const banks = stuck.filter(s => s.startsWith('07/'));
  console.log(name, {states:g.states.length, noReturn:stuck.length, banks});
  return {g, stuck, next};
}
const old = trips('Bestand mit Flaschen', true,0,32,true);
assert.equal(old.stuck.length,0);
const missing = trips('Nur Flaschen entfernt', false,0,32,true);
assert(missing.stuck.includes('07/12/0') && missing.stuck.includes('07/4/1'));
const high = trips('Reserve 20, Ventil 32', false,20,32,false);
assert(!high.g.states.some(s => s.startsWith('Ventil/')));
for (const lock of [false,true]) {
  const {g,stuck,next} = trips('Vorschlag mit Schleusenzugang ' + lock, false,20,12,lock);
  assert.equal(stuck.length,0);
  assert(g.states.includes('Hangar/58/0') && g.states.includes('Hangar/46/1'));
  // Ohne Zwang zur Auffüllung in der Schleuse muss jeder Ort erreichbar bleiben.
  for (const destination of ['03','hoch','07','Hangar']) {
    assert.equal(g.reaches(s => s.startsWith(destination+'/')).size,g.states.length);
  }
  // Synthetische Grenzwerte zusätzlich zu den vom Start aus erreichbaren Werten.
  for (let air=0;air<=100;air++) {
    const options = next('07/'+air+'/0');
    assert.equal(options.some(s=>s.startsWith('Steg/')),air>=64);
    assert.equal(options.some(s=>s.startsWith('Ventil/')),air>=76);
  }
}

// Aufgabenmodell. Die Bewegung ist oben getrennt geprüft. Abschluss einer
// Station steht für eine erfüllte Voraussetzung, nicht für einen Einzelklick.
// Die Spielperson kann bis zur Lukenschließung an alle Fundorte zurück.
const rules = {
  basis: [], // Anzug dicht, 03 versorgt, Zugang zur Hochebene
  schienen: ['basis'], bahn: ['basis'], kartusche: ['basis'], flasche: ['basis'],
  sicht1: ['basis'], sicht2: ['sicht1'], kurs: ['bahn','sicht1','sicht2'],
  crew: ['basis'], // Zugang über eine von zwei Spuren, siehe nextTasks
  gespraech: ['crew'], befund: ['gespraech'], kupfer: ['gespraech'], licht: ['kupfer'],
  griff: ['licht'], schiene: ['licht'], liege: ['griff','schiene'],
  verteiler: ['licht'], set: ['verteiler','flasche'], luft: ['set'],
  spiegel: ['basis'], kurve: ['basis'], diagnose: ['spiegel','kurve'],
  joch: ['diagnose'], bahnFrei: ['joch'], manschette: ['licht'],
  standtest: ['joch','manschette'], bewegung: ['standtest','crew'],
  bereit: ['befund','liege','luft','bewegung','schienen','kartusche']
};
const bits = Object.fromEntries(Object.keys(rules).map((id,i)=>[id,2**i]));
assert(Object.keys(bits).length < 31);
const masks = Object.entries(rules).map(([id,needs])=>[bits[id],needs.reduce((m,k)=>{
  assert(bits[k],k); return m|bits[k];
},0)]);
const has = (mask,id) => Boolean(mask & bits[id]);
const end = bits.bereit | bits.kurs | bits.bahnFrei;
function bag(s) {
  const loose = (got,used)=>Number(has(s,got) && !has(s,used));
  return 2 + loose('kupfer','licht') + loose('griff','liege') +
    loose('schiene','liege') + loose('verteiler','set') +
    loose('flasche','set') + loose('set','luft');
}
function nextTasks(s, spur=true, signal=true) {
  return masks.filter(([bit,need])=> !(s & bit) && (s & need)===need &&
    (bit!==bits.crew || spur || signal)).map(([bit])=>s|bit);
}
for (const [spur,signal,access] of [[false,false,false],[true,false,true],
  [false,true,true],[true,true,true]]) {
  assert.equal(nextTasks(bits.basis,spur,signal).includes(bits.basis | bits.crew),access);
}
// Nach dem Zugang liefern beide Spuren denselben Zustand.
const tasks=graph(0,nextTasks);
const completable=tasks.reaches(s=>(s & end)===end);
assert.equal(completable.size,tasks.states.length);
let peak=0,allInBag=0;
for (const s of tasks.states) {
  peak=Math.max(peak,bag(s));
  if (!has(s,'standtest')) allInBag=Math.max(allInBag,bag(s)+
    Number(has(s,'schienen'))+Number(has(s,'kartusche'))+Number(has(s,'manschette')));
}
assert.equal(peak,6);
assert.equal(allInBag,9);
for (const first of ['crew','diagnose','kurs']) {
  assert(tasks.states.some(s=>has(s,first) &&
    ['crew','diagnose','kurs'].every(k=>k===first||!has(s,k))));
}
assert(tasks.states.some(s=>has(s,'bereit')&&!has(s,'kurs')));
assert(tasks.states.some(s=>has(s,'bewegung')&&!has(s,'bahnFrei')));
assert(tasks.states.some(s=>has(s,'bahnFrei')&&!has(s,'bewegung')));
console.log('Aufgaben bis zur Zusammenführung', {states:tasks.states.length,
  edges:tasks.edges, noFinish:tasks.states.length-completable.size, peak, allInBag});

// Alle provisorischen Zuordnungen. H = Heck, R = Rampe/Lift, - = frei.
// Jede Kombination kann vor der Auslösung entfernt oder umgelegt werden.
const positions=['-','H','R'];
function fire(pair,ready,consent,remaining) {
  if (!remaining || !ready || !consent) return null;
  return pair==='HR'?'A':pair==='RH'?'B':null;
}
assert.equal(fire('HR',true,true,1),'A');
assert.equal(fire('RH',true,true,1),'B');
const trial=graph('--', p=>positions.flatMap(i=>[i+p[1],p[0]+i]).filter(q=>q!==p));
assert.equal(trial.states.length,9);
for(const goal of ['HR','RH']) assert.equal(trial.reaches(p=>p===goal).size,9);
let accepted=0;
for (const pair of trial.states) for(const ready of [false,true])
  for(const consent of [false,true]) for(const remaining of [0,1]) {
    const route=fire(pair,ready,consent,remaining);
    if(route) {
      accepted++;
      assert(ready && consent && remaining===1);
      assert.equal(fire(pair,true,true,remaining-1),null);
    }
  }
assert.equal(accepted,2);
console.log('Teilewahl', {assignments:trial.states.length, combinations:72, accepted});

// Zusammenführung von Aufgaben und Teilewahl. Vor dem Hub darf der Kurs
// noch fehlen. Danach bleiben alle Orte für den Sanitäter zugänglich.
// Test der Gegenprobe mit einem zu früh gesperrten Rückweg.
const merge = tasks.states.filter(s=>has(s,'bereit'));
function afterHub(s,route,blocked=false) {
  const warning=route==='A'?'Markierungen':'Druck';
  const actions={
    Kontrolle:['AnBord'], AnBord:['Lasttest'],
    Lasttest:['Gurt','Luke'], Gurt:['Beides'], Luke:['Beides'],
    Beides:['Kurswahl'], Kurswahl:[warning], [warning]:['Sicht','Kurswahl'],
    Sicht:['Rahmen','Kurswahl'], Rahmen:['Ende','Kurswahl'], Ende:[]
  };
  const g=graph(s, state=>{
    if (typeof state==='string') return actions[state];
    const out=nextTasks(state).filter(t=>!blocked ||
      ((t^state) & (bits.bahn | bits.sicht1 | bits.sicht2))===0);
    // Kontrollieren und drei Personen erfassen geht vor dem Lasttest.
    // Hier zu einer Kante verdichtet, da die beiden Schritte keine Teile
    // kosten und die fehlenden Daten weiterhin beschafft werden können.
    if ((state & end)===end) out.push('Kontrolle');
    return out;
  });
  assert(!g.states.includes(route==='A'?'Druck':'Markierungen'));
  return g.states.includes('Ende') && g.reaches(z=>z==='Ende').size===g.states.length;
}
let checked=0, lost=0;
for(const s of merge) for(const pair of ['HR','RH']) {
  const route=fire(pair,true,true,1);
  assert(route && afterHub(s,route));
  checked++;
  if(!afterHub(s,route,true)) lost++;
}
assert.equal(lost,20);
console.log('Beide Wege ab Verbrauch', {checked, noFinish:0, lostIfBlocked:lost});
