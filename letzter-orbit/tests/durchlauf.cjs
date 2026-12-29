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
function campaign({hints,route,camera,film}){
 const store=new Map();
 let doc,read,tick,clicks=0;
 function load(){
  let frame,time=0;
  doc=Object.fromEntries([...html.matchAll(/id="(\w+)"/g)].map(m=>[m[1],new Element('div')]));
  doc.skip.hidden=true;
  const document=Object.assign(new EventTarget(),{createElement:k=>new Element(k),getElementById:k=>doc[k],querySelectorAll:()=>[]});
  const context=vm.createContext({console,window:new EventTarget(),document,Image:class {naturalWidth=1920},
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
 if(film){
  play('Mit Spielton','Intro ansehen');
  const video=doc.content.children[0];
  assert(!video.paused&&!video.muted);video.onended();
 }else play('Leise spielen','Direkt spielen');
 // Without Web Audio only the stored answer counts here. ton.cjs checks the room audio.
 assert(read('prefs.soundChosen'));assert.equal(read('prefs.music'),film);
 if(!hints)play('menu','Mit Tipps','Weiterspielen');
 assert.equal(read('prefs.hints'),hints);
 play('tool','hose','pod','An die Arbeit','hose','pump','box','scanner','radar','runners','Lehne abstützen','runners');
 play('stats','Scanner','Umgebung scannen  ·  15 %');
 play('out','cord','rod','@cord');
 play('scanner','rotor');
 play('ridge','boom','relay','relay','41,3 MHz');
 assert(!state().done);
 play('relay','43,6 MHz','Weiter erkunden');
 play('scanner','growth','stats','Scanner');
 assert.equal(read('scans().length'),3);
 // The three campaigns cover both answers without hints and one with hints.
 const warn=route!=='valve';
 play('Messungen mit ARI vergleichen',warn?'Warne Sieben vor dem Abstieg.':'Zeichne erst das Muster auf.');
 if(!hints)assert.doesNotMatch(doc.content.children.map(n=>n.textContent).join(' '),/vierte|Zurück zum Funk/);
 play('Position anzeigen','×');
 assert.equal(state().log.includes('warn'),warn);assert.equal(state().log.includes('wait'),!warn);
 play('down','Seil aushaken','cylinder','seven','Kann ich Enna sprechen?');
 const heard=()=>doc.content.children.flatMap(n=>n.children.filter(c=>typeof c==='string')).join(' ');
 assert.match(heard(),/Funken/);assert.doesNotMatch(heard(),/Kupferband|Blech/);
 assert.equal(!!find(doc.content,'Wo finde ich Ersatz?'),hints);
 if(hints){play('Wo finde ich Ersatz?');assert.match(heard(),/Blech/)}
 play('Zurück zu Jona','Funk beenden');
 assert.equal(state().air,80);
 play('beacon');
 if(!warn)play('Takt 4');
 assert(state().unlocked);
 play('tool','beacon','tool','plate');
 if(camera){
  const before=state().energy;
  play('beacon','Sender abschalten','caps','Messung starten · 15 % Akku','Klopfen','1 · Klopf');
  load();
  play('tool','beacon','2 · Klopf','3 · Klopf','4 · Pause','Klopfen','Crew anfunken',
    camera==='night'?'Enna · Die Schlucht filmen':'Jona · Nach vorn schauen','Zur Schlucht');
  assert.equal(state().energy,before-15);
 }
 const valve=route==='valve',full=route==='full';
 if(full)play('tanks');
 play('cross',valve?'Leitung öffnen':'Direkt zum Hangar');
 load();
 if(valve){
  play('gate');assert.equal(state().room,'bridge');
  assert.equal(play('valve','Weiter').air,26+22);
  load();
 }
 const air=[play('gate').air];
 assert.equal(state().log.includes('supply'),valve);
 play('cable','engine','power','Kühlung','Druckpumpe','Navigation');
 assert(!state().online);
 play('Druckpumpe','Navigation','Zum Hangar','core','shuttle','terminal','Startzeit berechnen','Weiter erkunden');
 const startIII=clicks;
 play('wheel','Handrad drehen','patient','Weiter','jona','Weiter','patient','Zeig mir das Bein','Bein ansehen');
 if(full)play('bandage','toes','Ansehen','askEnna');
 else play('toes','Druck prüfen','toes','Enna fragen','ties');
 play('tool','bandage','examExit');
 assert(state().log.includes('a0'));
 play('tohall','belt','tool','belt','link','fuse','socket','turnFuse','fitFuse','checkPower','cabExit');
 play('toengine','pipes','Zum Schiff · –','Zum Schiff · I','Zum Schiff · II','Zurück · –','Test','Tankstand verlassen');
 assert(!state().log.includes('c3'));
 play('tohall','tolock','tohangar','scanner','stern','hold','hold','wheel','tohall','tomed','locker','Kurze Beinschiene nehmen',
  'bed');
 if(valve)play('Haltegriff','Fußende','Beinschiene','Polster');
 else play('Beinschiene','Polster','Haltegriff','Fußende');
 play('Zur Schleuse schieben','patient','Gemeinsam zur MÖWE','Verstanden');
 air.push(play('lift','Weiter','leave','bank').air);
 play('spare','spare','cross');
 if(!valve){
  if(!full){
   assert(find(doc.content,'Direkt zum Hangar').disabled);
   play('Zu den Reserveflaschen','cross');
  }
  play('Direkt zum Hangar');
 }
 play('gate','wheel','tohall','tomed','tool','cart','reg','bottle','tohall','toengine','pipes','Test','Tankstand verlassen',
  'lever','lever','Verstanden','tohall','tolock','tohangar','pack','port','port','Verstanden','lift','Joch bewegen lassen',
  ...(valve?['Rampe','Klammer']:['Heck','Lift']),'Enna fragen',valve?'Klammer schließen und schieben':'Lift auslösen',
  'Überspringen','Liege verriegeln','Anschluss prüfen','Joch erneut bewegen','Prüfung abschließen',
  'cockpit','seats','03 · Fracht','Besatzungstest','Hier. Alle an Bord.','Ans Steuer');
 assert.equal(state().flight.room,'pit');
 air.push(state().air);
 assert.deepEqual(air,valve?[26,78,100]:full?[78,56,34]:[58,36,78]);
 const startIV=clicks;
 for(const id of ['s4','a4','b4','c4','e2'])assert(state().log.includes(id),id);
 play('Bordfunk','Kopfende','Später','Radar','1 · Oberer Bogen','2 · Mittlerer Bogen');
 load();
 play('Flug starten');
 assert(doc.skip.hidden&&!state().flight.log.includes('seat'));
 play('Bordfunk','Mitte','Flug starten');
 if(film)tick(150);else play('skip');
 assert.equal(state().flight.room,'pit');
 play(valve?'Schub begrenzen':'Schub zurücknehmen','Weiterfliegen');
 if(film)tick(150);
 assert.equal(state().flight.room,'orbit');
 play('Landefunk','Schleuse wählen','Schleuse B','Andocken','Ausrichten','Rechts drehen','Rechts drehen','Rechts drehen','Andocken');
 play('Plattform','Schrank','Schmale Schienen nehmen','Schienen','Plattform','Nach links','Pult','Multitool','Plattform','Pult','Liege herüberholen');
 play('Zur Brücke','Umsehen');
 if(!full)play('Kaffee','Drei Becher füllen');
 play('Funkgerät','Liste öffnen','Kapsel 03 · 0','Kapsel 07 · 0','Kapsel 07 · 1','Meldung senden');
 const reports=()=>Array.from(state().flight.log).filter(k=>['night','tape'].includes(k));
 assert.deepEqual(reports(),camera?[camera]:[]);
 if(camera==='tape')play('Aufnahme anhören');
 play('Heimkurs vorbereiten');
 load();
 assert.equal(read('prefs.hints'),hints);
 if(camera){
  play('flightStats');
  // Only campaign B leaves the report unplayed until after the reload.
  if(camera==='night')assert(!doc.content.children.some(n=>n.textContent.includes('Nachtseite')));
  play('Schließen','inspect','Funkgerät');
  assert.match(doc.speech.textContent,camera==='night'?/neue Aufnahme/:/gespeichert/);
  play('Funkgerät');
  assert.equal(doc.content.children[0].textContent,camera==='night'?'MÖWE / Die letzte Aufnahme':'Anzug / Die Klopfprobe');
  play('Heimkurs vorbereiten');
 }
 play('Heimkurs','Heimflug beginnen');
 if(film)tick(100);else play('skip');
 assert.equal(doc.content.children.some(n=>n.children.some(s=>typeof s==='string'&&s.includes('Kaffee'))),!full);
 play('Ende');
 load();
 assert.equal(state().flight.room,'home');
 assert.deepEqual(reports(),camera?[camera]:[]);
 assert(state().flight.log.includes('safe')&&state().flight.log.includes('roster'));
 console.log({hints,route,camera,film,air,clicks,chapterIII:startIV-startIII,chapterIV:clicks-startIV});
}
campaign({hints:true,route:'direct',camera:null,film:true});
campaign({hints:false,route:'valve',camera:'night',film:true});
campaign({hints:false,route:'full',camera:'tape',film:false});
