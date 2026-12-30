'use strict';
// Each campaign starts with empty storage. Only the game writes saves.
// Simulate the controls and clock, not layout, audio or video decoding.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
const html=fs.readFileSync('index.html','utf8');
const scripts=[...html.matchAll(/script defer src="([^"]+)"/g)].map(([,src])=>{
 const filename=src.replace('/letzter-orbit/','');
 return new vm.Script(fs.readFileSync(filename,'utf8'),{filename});
});
const gradient=()=>({addColorStop(){}});
const brush=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
 createImageData:()=>({data:new Uint8ClampedArray(640*640*4)})},{get:(target,k)=>target[k]||(()=>{})});
class Element extends EventTarget{
 constructor(tag){
  super();this.tagName=tag;this.textContent='';this.children=[];this.dataset={};this.style={};
  this.classList={toggle(){},add(){},remove(){}};this.scrollLeft=0;this.clientWidth=this.scrollWidth=960;
  this.paused=true;this.currentTime=0;
 }
 append(...list){this.children.push(...list)}
 replaceChildren(...list){this.children=list}
 getContext(){return brush}
 animate(){} focus(){} load(){}
 async play(){this.paused=false;this.onplaying()}
 pause(){this.paused=true;this.onpause?.()}
 querySelectorAll(){return this.children.filter(n=>n.tagName==='button')}
 setAttribute(k,v){this[k]=v} removeAttribute(k){delete this[k]}
 showModal(){this.open=true} close(){this.open=false}
}
function find(node,name){
 if(node.hidden)return;
 if(node.tagName==='button'&&(node['aria-label']===name||node.textContent===name||node.id==='obj-'+name||
    node.id===name||node.innerHTML?.endsWith('</i>'+name)||node.className==='tankValve'&&node.children[1].textContent===name))return node;
 for(const child of node.children||[]){
  const button=find(child,name);
  if(button)return button;
 }
}
function campaign({hints,route,camera}){
 const store=new Map([['letzter-orbit.1','classic'],['letzter-orbit.4','legacy']]);
 let doc,read,tick,clicks=0;
 function load(){
  let frame,time=0;
  doc=Object.fromEntries([...html.matchAll(/id="(\w+)"/g)].map(m=>[m[1],new Element('div')]));
  doc.skip.hidden=true;
  const document=Object.assign(new EventTarget(),{createElement:k=>new Element(k),getElementById:k=>doc[k],querySelectorAll:()=>[]});
  const context=vm.createContext({console,location:{search:'?flug=1'},window:new EventTarget(),document,Image:class {naturalWidth=1920},
   localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},
   matchMedia:()=>({matches:false}),requestAnimationFrame:fn=>frame=fn});
  for(const script of scripts)script.runInContext(context);
  read=code=>vm.runInContext(code,context);
  tick=n=>{for(let j=0;j<n;j++)frame(time+=400)};
  tick(2);
 }
 const state=()=>read('s');
 function play(...names){
  for(const name of names){
   const b=doc.dialog.open?find(doc.content,name):!doc.skip.hidden?(name==='skip'&&doc.skip):
    find(doc.points,name)||find(doc.choices,name)||(!doc.items.hidden&&doc.items.children.find(x=>x.dataset.item===name.replace(/^@/,'')))||
    find(doc.verbs,name)||doc[name];
   assert(b?.onclick&&!b.disabled&&!b.hidden,'Missing '+name+' in '+(state().flight?.room||state().room)+' / '+doc.content.children.map(n=>n.textContent).join(' '));
   b.onclick();clicks++;
   tick(state().flight?48:24);
  }
  return state();
 }
 load();
 const valve=route==='valve',late=route==='late';
 const known=k=>state().log.includes(k);
 play('Leise spielen','Ein Flug reicht starten');
 if(!hints)play('menu','Mit Tipps','Weiterspielen');
 assert.equal(read('prefs.hints'),hints);
 for(let n=0;n<=100;n++){
  assert.equal(read('airBudget('+n+',false).margin'),n-64);
  assert.equal(read('airBudget('+n+',true).margin'),n-76)
 }
 function sights(){
  play('scope','Position festhalten','Position festhalten');assert(!known('sight2'));
  play('scope','Acht Minuten vorspulen','Position festhalten')
 }
 const correction=['Bahnen vergleichen','Korrektur übernehmen'];
 if(late)play('scanner','rotor');
 play('tool','hose','pod','An die Arbeit','hose','pump','box');
 if(late)play('scanner','memory');
 if(!late)play('runners','Lehne abstützen','runners');
 if(!late&&!valve)play('memory','Zurück');
 play('out','ridge');
 if(late){
  play('scanner','growth','stats','Scanner','Messungen mit ARI vergleichen','Sieben warnen');
  assert(known('warn'))
 }
 if(!late){
  sights();
  if(valve)play('Zurück','back','pod','memory',...correction,'out','ridge');
  else play(...correction)
 }
 play('down','Seil aushaken','seven','spare','spare','cylinder');
 assert.equal(state().air,80);assert(known('b2'));assert(!read('nearby().some(o=>o.id==="tanks")'));
 if(camera)play('beacon','Sender abschalten','caps','Messung starten · 15 % Akku','1 · Klopf','2 · Klopf','3 · Klopf','4 · Pause','Klopfen','Probe sichern','Zurück');
 play('cross',valve?'Leitung öffnen':'Direkt zum Hangar');load();
 if(valve){
  play('valve','Weiter','bank');assert.equal(state().air,68);
  play('cross')
 }
 play('gate');assert.equal(state().air,valve?46:58);
 function diagnose(){
  play('mirror','Kufe leicht kippen','Halter markieren');
  assert(!known('c1'));load();
  play('tracePanel','Zurückspulen','Zurück','mirror','Halter markieren','Weiter','winch','Kufe anheben','Zurück','beam');
  assert(!known('clear'));play('winch','Joch einrasten','Weiter')
 }
 if(!late)diagnose();
 play('hold','hold',valve?'crack':'track','Handrad drehen','Bei ihr bleiben');load();
 assert(known('s1'));assert(known('a1'));
 if(valve)play('patient','Wo ist die ALBATROS?','Weiter','jona','Weiter');
 else play('jona','Weiter');
 play('patient','Über die MÖWE sprechen','Weiter','patient','Zeig mir das Bein','Bein ansehen');
 if(late){play('toes','Enna fragen','examExit');load();play('patient','Zeig mir das Bein','Bein ansehen');assert(known('toeFeeling'))}
 play('toes','Ansehen','askEnna','ties','tool','bandage','examExit');
 assert(known('a0'));
 play('tohall','belt','tool','belt','link','fuse','socket','turnFuse','fitFuse','checkPower','cabExit');
 play('toengine','sleeve','Manschette abnehmen','tohall','tomed','tool','cart','reg','bottle','locker','Kurze Beinschiene nehmen','bed','Haltegriff','Fußende','Beinschiene','Polster','Zur Schleuse schieben');
 play('patient','Auf die Liege');assert(!known('a4'));
 play('tohangar');
 if(late)diagnose();
 play('pipe','Manschette montieren','Prüfbalg drücken');
 if(!late)play('beam','Strebe wegziehen');
 if(valve){play('pipe','Joch bewegen lassen','Weiter');load();assert(known('tiltTest'))}
 play('pack','port','port','Verstanden','wheel','patient','Auf die Liege','Auf Ennas Zeichen warten','Warte noch');
 assert(!known('a4'));load();
 play('patient','Auf die Liege','Auf Ennas Zeichen warten','Auf drei anheben','Gemeinsam zur MÖWE','Verstanden');
 play('lift');if(!valve)play('Joch bewegen lassen');
 if(late){
  play('Zurück zum Hangar','leave','bank','cross');
  assert(find(doc.content,'Direkt zum Hangar').disabled);
  play('Zurück','climb','back','pod','runners','Lehne abstützen','runners','memory','Zurück','out','ridge');
  sights();play(...correction,'down','cross','Direkt zum Hangar','gate','lift')
 }
 play(...(valve?['Rampe','Klammer']:['Heck','Lift']),'Enna fragen',valve?'Klammer schließen und schieben':'Lift auslösen','Überspringen','Liege verriegeln','Anschluss prüfen','Joch erneut bewegen','Prüfung abschließen');
 play('cockpit','seats','03 · Fracht','Besatzungstest','Hier. Alle an Bord.','Luke prüfen','Oben verriegeln','Unten verriegeln','Zur Kontrolle');
 if(late){
  play('Belastung prüfen','Zur Kontrolle','Zum Cockpit','tohangar','Weiter');
  assert.equal(state().latches,0);
  play('stats','Logbuch','Drei Stimmen abspielen','Zurück');assert.equal(state().room,'hangar');
  play('beam','Strebe wegziehen','cockpit','nav','Luke prüfen','Oben verriegeln','Unten verriegeln','Zur Kontrolle')
 }
 if(camera)play('Außenkamera',valve?'Enna · Die Schlucht filmen':'Jona · Nach vorn schauen','Zum Cockpit','nav');
 play('Gurt prüfen','Kopfende','Noch mal','Mitte','Zur Kontrolle','Belastung prüfen','Fünften Strich prüfen','Zur Kontrolle','Startfenster','Steil · 04:27','Flach · 04:27','Flach · 04:24','Starten');
 assert.equal(state().voyage,'warning');load();
 play('orbit','Schub erhöhen','Zur Flugplanung');
 assert.equal(state().voyage,null);
 play('Flach · 04:24');
 assert.equal(doc.content.children[1].textContent,'Alle drei angeschnallt. Bahn frei.');
 if(valve){
  const button=find(doc.content,'Starten');button.onclick();tick(2);
  assert(!doc.skip.hidden);play('skip');assert.equal(state().voyage,'warning')
 }else play('Starten');
 play(valve?'Schub begrenzen':'Schub zurücknehmen','Weiterfliegen');
 if(camera)play(valve?'Blick zurück':'Klopfprobe anhören','Zur Scheibe');
 play('Lampe aus','Links oben','orbit','Rechts unten','Annähern','Antrieb abschalten');
 assert.equal(state().voyage,'target');
 play('Weiter annähern','Geschwindigkeit angleichen','Antrieb abschalten');
 assert.equal(state().voyage,'safe');load();play('orbit','Ende');load();
 assert.equal(state().voyage,'end');
 assert.equal(store.get('letzter-orbit.1'),'classic');assert.equal(store.get('letzter-orbit.4'),'legacy');
 console.log('Ein Flug reicht',route,state().cargo.path,hints,camera,clicks,'OK')
}
campaign({route:'direct',hints:true,camera:false});
campaign({route:'valve',hints:false,camera:true});
campaign({route:'late',hints:true,camera:true});
