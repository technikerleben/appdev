'use strict';
// Run with node pruefen.cjs. No browser, network or audio required.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(__dirname);
const html=fs.readFileSync('index.html','utf8');
const files=[...html.matchAll(/script defer src="([^"]+)"/g)].map(m=>fs.readFileSync(m[1],'utf8'));
const store={},checkpoint=JSON.stringify({room:'pit',air:61,log:['enna','e2']});
let active,run,now,tick,play,destination;
function load(hash=''){
 destination='';
 const location={hash,pathname:'/letzter-orbit/kapitel-4/',search:'',assign(url){destination=url}};
 const history={replaceState(_,title,path){assert.equal(path,location.pathname);location.hash=''}};
 const brush=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),createImageData:()=>({data:new Uint8ClampedArray(640*640*4)})},{get:(target,k)=>target[k]||(()=>{})});
 class Node{
  constructor(tag){this.tagName=tag;this.textContent='';this.children=[];this.dataset={};this.style={};this.classList={toggle(){},add(){},remove(){}}}
  append(...list){this.children.push(...list)} replaceChildren(){this.children=[]}getContext(){return brush}
  setAttribute(k,v){this[k]=v}showModal(){this.open=true}close(){this.open=false}focus(){}
 }
 const doc=Object.fromEntries([...html.matchAll(/id="(\w+)"/g)].map(m=>[m[1],new Node('div')]));
 doc.skip.hidden=true;
 const context=vm.createContext({window:{},location,history,Image:class {naturalWidth=1920},console,
 document:{addEventListener(){},createElement:k=>new Node(k),getElementById:k=>doc[k],querySelectorAll:()=>[]},
 localStorage:{getItem:k=>store[k],setItem:(k,v)=>{assert.notEqual(k,'letzter-orbit.1');store[k]=v}},
 matchMedia:()=>({matches:false}),requestAnimationFrame:fn=>active=fn});
 for(const code of files)vm.runInContext(code,context);
 vm.runInContext('spheres.true=spheres.false=sheet(1,1)',context);
 run=code=>vm.runInContext(code,context);now=0;
 tick=n=>{for(let j=0;j<n;j++)active(now+=100)};
 function find(node,name){
  if(node.tagName==='button'&&(node['aria-label']===name||node.textContent===name||node.innerHTML?.endsWith('</i>'+name)))return node;
  return node.children?.map(child=>find(child,name)).find(Boolean)
 }
 play=(...names)=>{
  for(const name of names){
   const b=doc.dialog.open?find(doc.content,name):run('film')?doc.skip:find(doc.points,name)||find(doc.choices,name)||doc[name];
   assert(b?.onclick,'Missing '+name+' '+JSON.stringify(run('f')));
   if(run('film'))assert.equal(name,'skip');
   b.onclick();tick(48)
  }
 };
 tick(2)
}
load();play('Vorschau starten','inspect','Bordfunk');
assert(!run('known("seat")'));assert(run('!selected && !dialog.open'));
play('detect');assert(run('!$("targets").hidden && $("targets").children.length===3'));
play('Start','Bordfunk','Gurte prüfen','Radar','1 · Oberer Bogen','3 · Unterer Bogen','2 · Mittlerer Bogen','Start','Sanft abheben');
assert(run('film'));load();assert.equal(run('f.room'),'pit');play('Start','Sanft abheben','skip');
assert.equal(run('f.room'),'orbit');
store['letzter-orbit.1']=checkpoint;delete store['letzter-orbit.4'];
load();play('Flug fortsetzen','detect','menu','Mit Tipps','Weiterspielen','ari','detect');
assert(run('!dialog.open && !show && $("detect").hidden && $("ari").hidden && $("targets").children.length===0'));
play('Radar');
assert(run('!$("content").children.some(b=>b.textContent.includes("ARI,"))'));
play('1 · Oberer Bogen','3 · Unterer Bogen','2 · Mittlerer Bogen','Bordfunk','Gurte prüfen','Start','Den kürzesten Weg nehmen','Start','Sanft abheben');tick(55);
assert.equal(run('f.room'),'orbit');
play('inspect','Schleuse A');assert.match(run("$('speech').textContent"),/Leiter/);
play('inspect','Schleuse C');assert.match(run("$('speech').textContent"),/Kapsel/);
assert.equal(run('f.port'),0);
play('Schleuse B','Landefunk','Schleuse wählen','Schleuse C','Schleuse A','Schleuse B','Andocken');
assert.equal(run('f.room'),'orbit');play('Ausrichten','Rechts drehen','Rechts drehen','Rechts drehen');
load();assert(run('!prefs.hints && $("ari").hidden && $("detect").hidden && !$("goal").textContent'));
play('Ausrichten','Andocken');assert.equal(run('f.room'),'bay');
assert(run('$("choices").children.length===1'));
play('inspect','Schrank');assert(!run('known("tools") || dialog.open'));
play('Zur Brücke','Plattform','Schrank','Breite Schiene nehmen','Schrank','Schmale Schienen nehmen','Schienen','Plattform','Nach rechts');
assert(!run('known("fitted")'));
assert(run('$("choices").children.length===2'));
play('Schienen','Schienen');assert(!run('selected'));
play('Schienen','Plattform','Nach links','Pult','Multitool','Plattform','Pult','Liege herüberholen');
assert(run('known("safe")'));assert(run('$("choices").children.length===1'));load();play('Zur Brücke','Umsehen','Kaffee','Drei Becher füllen','Heimkurs','Funkgerät','Liste öffnen','Meldung senden','Kapsel 03 · 0','Kapsel 03 · 1','Kapsel 07 · 0','Meldung senden');
assert(!run('known("roster")'));play('Kapsel 03 · 2','Kapsel 03 · 3','Kapsel 03 · 0','Kapsel 07 · 1','Meldung senden','Heimkurs vorbereiten');
play('Zur Schleuse','Zur Brücke','Heimkurs','Heimflug beginnen');tick(62);
assert.equal(run('f.room'),'home');play('Ende');load();play('Schlussdialog','Ende','menu','Kapitel IV neu starten','Neu starten');
assert.equal(run('f.room'),'pit');assert.equal(run('f.log.length'),0);
assert.equal(store['letzter-orbit.1'],checkpoint);
console.log('Chapter IV · preview, main save isolation, flight, docking, tools, rescue, crew, end and restart OK');
// Enter directly from the crew check, then come back after a partial flight.
delete store['letzter-orbit.4'];
load('#abflug');
assert(run('f.started && !dialog.open && !film'));
assert.equal(run('location.hash'),'');assert.equal(run('f.room'),'pit');
assert(run('!prefs.hints && $("ari").hidden && $("detect").hidden'));
play('menu','Ohne Tipps','Weiterspielen','detect');
assert(run('!$("ari").hidden && !$("targets").hidden && $("targets").children.length===3'));
play('Bordfunk','Gurte prüfen','menu','Zu Kapitel I bis III');
assert.equal(destination,'../');
const partial=store['letzter-orbit.4'];
load('#abflug');play('Flug fortsetzen · MÖWE');
assert(!run('dialog.open'));assert(run('known("seat")'));
load('#abflug');play('Kapitel IV neu starten','Abbrechen');
assert.equal(store['letzter-orbit.4'],partial);
load('#abflug');play('Kapitel IV neu starten','Neu starten');
assert(run('f.started && !known("seat") && f.room==="pit"'));
assert.equal(store['letzter-orbit.1'],checkpoint);
console.log('III → IV: direct cockpit entry, return, resume and confirmed restart OK');
