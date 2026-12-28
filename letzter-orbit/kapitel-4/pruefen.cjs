'use strict';
// Integrated page with real script order and a simulated browser.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
const html=fs.readFileSync('index.html','utf8');
const files=[...html.matchAll(/script defer src="([^"]+)"/g)].map(m=>fs.readFileSync(m[1].replace('/letzter-orbit/',''),'utf8'));
const main='letzter-orbit.1',legacy='letzter-orbit.4';
const checkpoint={room:'pit',x:240,y:174,face:1,energy:65,bag:['tool','scanner'],air:61,log:['enna','e2']};
const start={room:'pit',x:60,face:1,port:0,turn:0,log:[],n3:0,n7:0};
const store={[main]:JSON.stringify({...checkpoint,flight:start})},vibrations=[];
let active,run,now,tick,play;
function load(reduced=false){
 const brush=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),createImageData:()=>({data:new Uint8ClampedArray(640*640*4)})},{get:(target,k)=>target[k]||(()=>{})});
 class Node{
  constructor(tag){this.tagName=tag;this.textContent='';this.children=[];this.dataset={};this.style={};this.classList={toggle(){},add(){},remove(){}}}
  append(...list){this.children.push(...list)} replaceChildren(){this.children=[]}getContext(){return brush}
  addEventListener(){}animate(){}querySelectorAll(){return this.children}setAttribute(k,v){this[k]=v}showModal(){this.open=true}close(){this.open=false}focus(){}
 }
 const doc=Object.fromEntries([...html.matchAll(/id="(\w+)"/g)].map(m=>[m[1],new Node('div')]));
 doc.skip.hidden=true;
 const context=vm.createContext({Math,window:{addEventListener(){},navigator:{vibrate(v){vibrations.push(v);return true}}},Image:class {naturalWidth=1920},console,
 document:{addEventListener(){},createElement:k=>new Node(k),getElementById:k=>doc[k],querySelectorAll:()=>[]},
 localStorage:{getItem:k=>store[k],setItem:(k,v)=>{assert.notEqual(k,legacy);store[k]=v}},
 matchMedia:()=>({matches:reduced}),requestAnimationFrame:fn=>active=fn});
 for(const code of files)vm.runInContext(code,context);

 run=code=>vm.runInContext(code,context);now=0;
 tick=n=>{for(let j=0;j<n;j++)active(now+=100)};
 function find(node,name){
  if(node.tagName==='button'&&(node['aria-label']===name||node.textContent===name||node.innerHTML?.endsWith('</i>'+name)))return node;
  return node.children?.map(child=>find(child,name)).find(Boolean)
 }
 play=(...names)=>{
  for(const name of names){
   const b=doc.dialog.open?find(doc.content,name):!doc.skip.hidden?doc.skip:find(doc.points,name)||find(doc.choices,name)||doc[name];
   assert(b?.onclick,'Missing '+name+' '+JSON.stringify(run('s.flight')));
   if(!doc.skip.hidden)assert.equal(name,'skip');
   b.onclick();tick(48)
  }
 };
 tick(2)
}
load();play('inspect','Bordfunk');
assert(!run('s.flight.log.includes("seat") || dialog.open'));
play('detect');assert(run('!$("targets").hidden && $("targets").children.length===3'));
play('Flug starten');assert(run("$('skip').hidden"));
assert.equal(run("$('points').children.length"),5);
assert.deepEqual(Array.from(run("$('choices').children.map(b=>b.textContent)")),['Radar','Flug starten','Bordfunk']);
run("$('points').children[1].onclick()");
assert.match(run("$('content').children[0].textContent"),/Radar/);
run('dialog.close()');
run("$('points').children[4].onclick()");
assert.match(run("$('content').children[0].textContent"),/Platz drei/);
play('Später','Bordfunk');
// The labels give nothing away. A checked strap keeps its state.
assert(run('!$("content").children.some(b=>/offen|fest/.test(b.textContent))'));
play('Kopfende');assert(run('$("content").children.some(b=>b.textContent==="Kopfende · fest")'));
play('Später');
assert(!run('s.flight.log.includes("seat")'));
load();assert(!run('s.flight.log.includes("seat")'));
play('Bordfunk','Mitte');assert.match(run("$('speech').textContent"),/fehlt noch der Kurs/);
play('Radar','1 · Oberer Bogen','3 · Unterer Bogen','2 · Mittlerer Bogen');assert.match(run("$('speech').textContent"),/Startfreigabe erteilt/);
play('Flug starten');
assert(run('!$("skip").hidden'));assert(Array.isArray(vibrations[0]));
load();assert.equal(run('s.flight.room'),'pit');play('Flug starten','skip');
assert.equal(run('s.flight.room'),'orbit');assert.equal(vibrations.at(-1),0);
store[main]=JSON.stringify({...checkpoint,flight:start});
load();play('detect','menu','Mit Tipps','Weiterspielen','ari','detect');
assert(run('!dialog.open && $("detect").hidden && $("ari").hidden && $("targets").children.length===0'));
play('Radar');
assert(run('!$("content").children.some(b=>b.textContent.includes("ARI,"))'));
play('1 · Oberer Bogen','3 · Unterer Bogen','2 · Mittlerer Bogen','Bordfunk');
assert(run('!$("content").children.some(b=>/offen|fest/.test(b.textContent))'));
play('Mitte','Flug starten');tick(118);
assert.equal(run('s.flight.room'),'orbit');
play('inspect','Schleuse A');assert.match(run("$('speech').textContent"),/Leiter/);
play('inspect','Schleuse C');assert.match(run("$('speech').textContent"),/Kapsel/);
assert.equal(run('s.flight.port'),0);
play('Schleuse B','Landefunk','Schleuse wählen','Schleuse C','Schleuse A','Schleuse B','Andocken');
assert.equal(run('s.flight.room'),'orbit');play('Ausrichten','Rechts drehen','Rechts drehen','Rechts drehen');
load();assert(run('!prefs.hints && $("ari").hidden && $("detect").hidden && !$("goal").textContent'));
play('Ausrichten','Andocken');assert.equal(run('s.flight.room'),'bay');
assert(run('$("choices").children.length===1'));
play('inspect','Schrank');assert(!run('s.flight.log.includes("tools") || dialog.open'));
play('Zur Brücke','Plattform','Schrank','Breite Schiene nehmen','Schrank','Schmale Schienen nehmen','Schienen','Plattform','Nach rechts');
assert(!run('s.flight.log.includes("fitted")'));
assert(run('$("choices").children.length===2'));
play('Schienen','Schienen');assert(run('$("action").textContent==="An Bord der ALBATROS"'));
play('Schienen','Plattform','Nach links','Pult','Multitool','Plattform','Pult','Liege herüberholen');
assert(run('s.flight.log.includes("safe")'));assert(run('$("choices").children.length===1'));load();play('Zur Brücke','Umsehen','Kaffee','Drei Becher füllen','Heimkurs','Funkgerät','Liste öffnen','Meldung senden','Kapsel 03 · 0','Kapsel 03 · 1','Kapsel 07 · 0','Meldung senden');
assert(!run('s.flight.log.includes("roster")'));play('Kapsel 03 · 2','Kapsel 03 · 3','Kapsel 03 · 0','Kapsel 07 · 1','Meldung senden','Heimkurs vorbereiten');
play('Zur Schleuse','Zur Brücke','Heimkurs','Heimflug beginnen');tick(62);
assert.equal(run('s.flight.room'),'home');play('Ende');load();play('Schlussdialog','Ende','menu','Kapitel IV neu starten','Neu starten');
assert.equal(run('s.flight.room'),'pit');assert.equal(run('s.flight.log.length'),0);
assert(JSON.parse(store[main]).log.includes('e2'));
console.log('Integrated IV: interrupted launch, replay, haptics, skipping, docking, tools, rescue, crew, end and restart OK');
store[main]=JSON.stringify(checkpoint);
store[legacy]=JSON.stringify({...start,started:true,log:['seat','course']});
load(true);assert(run('!flight && !s.flight && !dialog.open'));
delete store[main];
load(true);assert(run('s.flight.log.includes("course") && !dialog.open'));
tick(60);run("$('voice').onclick()");
tick(1);assert(run("!$('speech').hidden && $('speech').textContent.includes('Sprachausgabe')"));
tick(100);assert(run("$('speech').hidden"));
assert(run('!prefs.hints && $("ari").hidden && $("detect").hidden'));
play('menu','Ohne Tipps','Weiterspielen','detect');
assert(run('!$("ari").hidden && !$("targets").hidden && $("targets").children.length===3'));
const n=vibrations.length;
play('Flug starten');assert.equal(run('s.flight.room'),'orbit');assert.equal(n,vibrations.length);
load();assert.equal(run('s.flight.room'),'orbit');
play('menu','Kapitel IV neu starten','Abbrechen');assert.equal(run('s.flight.room'),'orbit');
play('menu','Kapitel IV neu starten','Neu starten');
assert(run('!s.flight.log.length && s.flight.room==="pit"'));
play('menu','Ganzes Spiel neu starten','Neu starten');
assert.equal(JSON.parse(store[main]).room,'land');assert(!JSON.parse(store[main]).flight);
load();assert(run('!flight && !s.flight && !dialog.open'));
store[main]=JSON.stringify({...checkpoint,log:['land'],room:'land'});
load();assert(run('!flight && !s.flight'));
console.log('Cockpit: both central labels, cancelled and completed strap checks, speech timing OK');
console.log('Legacy migration, no re-import after restart, ground saves, reduced motion and hints OK');
// Both observations are optional. The radio can replay a missed report after reload.
for(const [choice,report,action,phrase] of [
 ['watch','night','Aufnahme ansehen','Nachtseite'],
 ['forward','tape','Aufnahme anhören','Klopfen'],
 [null,null,null,null]
]){
 const log=['e2','silent','trial','counterbeat'];
 if(choice)log.push(choice);
 store[main]=JSON.stringify({...checkpoint,log,flight:{...start,room:'helm',log:['safe','helm','traffic'],n3:1,n7:2}});
 load(true);play('Funkgerät','Meldung senden');
 assert(run('s.flight.log.includes("roster")'));
 if(report){
  assert(run('s.flight.log.includes("'+report+'")'));
  // Unplayed, the flight log and the radio announce the report without its content.
  play('Heimkurs vorbereiten');load();play('flightStats');
  assert(run('$("content").children.some(e=>e.textContent.includes("Neue Aufnahme am Funkgerät"))'));
  assert(!run('$("content").children.some(e=>/Nachtseite|Lichtpuls|Klopfen/.test(e.textContent))'));
  play('Schließen','inspect','Funkgerät');
  assert.match(run("$('speech').textContent"),/neue Aufnahme/);assert(!run('dialog.open'));
  play('flightStats','Neue '+action,'Schließen');
  assert(run('s.flight.log.includes("played")'));
  play('inspect','Funkgerät');assert.match(run("$('speech').textContent"),/gespeichert/);
  play('Funkgerät');
  const strip=run('$("content").children[0].children[0]');
  if(report==='night')assert.deepEqual(Array.from(strip.children,row=>Array.from(row.children).slice(1).map(cell=>cell.textContent).join(' ')),['Licht Licht Licht –','– – – Licht']);
  else assert.match(strip.textContent,/Schlag auf Stein/);
  play('Heimkurs vorbereiten');load();play('Funkgerät','Heimkurs vorbereiten','flightStats');
  assert(run('$("content").children.some(e=>e.textContent.includes("'+phrase+'"))'));
  play(action,'Schließen')
 }else{
  assert(!run('s.flight.log.includes("night")||s.flight.log.includes("tape")'));
  play('Heimkurs vorbereiten')
 }
 play('Heimkurs','Heimflug beginnen');tick(65);assert.equal(run('s.flight.room'),'home')
}
console.log('Kharon: two reports, replay, flight log and safe trip home without a decision OK');
