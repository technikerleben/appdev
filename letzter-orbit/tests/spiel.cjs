// Run from letzter-orbit with node tests/spiel.cjs. Simulates input and elapsed time, without a graphics backend.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
let ticks=24,state='';
const settingsStore={};
function run(checkScene){
 let doc={},raf,ts=0;
 const brush=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]||(()=>{})});
 class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.style={};this.dataset={};this.scrollLeft=0;this.scrollWidth=this.clientWidth=960;this.classList={toggle(){},add(){},remove(){}}}
 setAttribute(k,v){this[k]=v} append(...children){this.children.push(...children)} replaceChildren(){this.children=[]}
 querySelectorAll(){return this.children.filter(i=>i.tagName==='button')}getContext(){return brush}
 animate(){}showModal(){this.open=true}close(){this.open=false}
 }
 for(const m of html.matchAll(/id="(\w+)"/g))doc[m[1]]=new Element('div');
 const context=vm.createContext({console,window:{addEventListener(){}},document:{getElementById:k=>doc[k],createElement:k=>new Element(k),querySelectorAll:()=>[],activeElement:{tagName:"BODY"},addEventListener(k,fn){if(k==="keydown")this.keydown=fn}},localStorage:{getItem:k=>k==='letzter-orbit.1'?(state||null):settingsStore[k],setItem:(k,v)=>{if(k==='letzter-orbit.1')state=v;else settingsStore[k]=v}},Image:class {naturalWidth=1920},requestAnimationFrame:cb=>raf=cb});
 context.location={assign(){assert.fail('Unexpected navigation')}};
 for(const script of ['terrain.js','graphics.js','equipment.js','klang.js','settings.js','voice.js','systems.js','switchboard.js','flug.js','flugbild.js','oxygen.js','kharon.js','chapter.js','kapitel-3/plan.js','ladebild.js','laden.js','rescue.js','examination.js','cabinet.js','tankstand.js','liege.js','deck.js','controls.js','kapitel-4/view.js','kapitel-4/flight.js','game.js'])vm.runInContext(fs.readFileSync(script,'utf8'),context);
 if(checkScene)return checkScene(context,doc);
 const play=(...keys)=>{
 for(const id of keys){
 function find(n){return n.tagName==='button'&&(n.textContent===id||n.className==='tankValve'&&n.children[1].textContent===id)?n:(n.children||[]).map(find).find(Boolean)} let b=doc.dialog.open?find(doc.content):doc.points.children.find(x=>x.id==='obj-'+id)||doc.items.children.find(x=>x.dataset.item===id.replace('@',''))||doc.verbs.children.find(x=>x.id===id)||(!doc.targets.hidden&&doc.targets.children.find(x=>x.textContent===id))||doc[id];
 assert(b?.onclick,'Missing '+id+' '+state);b.onclick();for(let j=0;j<ticks;j++)raf(ts+=400)
 }
 return JSON.parse(state)
 }
 return Object.assign(play,{doc})
}
let click=run();assert.equal(click('ridge').room,'land');
assert(click('tool','hose','pod','An die Arbeit','hose','pump').pump);
assert.equal(click('out','ridge').room,'land');
assert(click('pod','box','scanner','radar').tuned);
click=run();assert.equal(click('out','cord','rod','@cord','ridge').air,92);
assert.equal(click('boom','relay','relay','41,3 MHz').done,false);
assert(click('relay','43,6 MHz').done);assert.equal(click('Weiter erkunden','back','pod').air,100);
click=run();assert(click().done);
click('menu','Kapitel neu starten','Neu starten');
assert.equal(click().done,false);
click('pod','An die Arbeit','box','out','cord','@cord','rod','tool','hose','pod','hose','pump','out','ridge','boom','relay','relay');
assert.equal(click().done,false);assert(click('back','pod','scanner','radar','out','ridge','relay','43,6 MHz').done);
console.log('Two walkthroughs, travel locks, saves, oxygen refill, radio and restart OK');
const old=JSON.parse(state);delete old.log;delete old.energy;state=JSON.stringify(old);
click=run();
assert(click().log.includes('done'));assert.equal(click().energy,65);
click('stats','Karte','Logbuch','Systeme','Scanner','Umgebung scannen  ·  15 %');
assert(click().log.includes('growth'));assert.equal(click().energy,50);
assert.equal(click('scanner','growth').energy,50);
assert.equal(click('back','scanner','rotor').energy,35);
assert.equal(click('pod').energy,100);
click('ari','Was sagen die Messungen?','Scanner aufrufen','Umgebung scannen  ·  15 %');
click('runners','Lehne abstützen','runners');
assert(click().log.includes('runnerPair'));assert.equal(click().bag.length,2);
const ready=state;
click('stats','Scanner','Messungen mit ARI vergleichen','Warne Sieben vor dem Abstieg.','Position anzeigen','Logbuch','×');
assert(click().log.includes('warn'));
state=ready;
click=run();
click('ari','Was sagen die Messungen?','Zeichne erst das Muster auf.','Position anzeigen','×');
assert(click().log.includes('wait')&&!click().log.includes('warn'));
console.log('Migration, panel, energy, surveys and both ARI branches OK')
const savedWait=state;
click('out','ridge','relay','In die Silberschlucht absteigen','Seil aushaken','seven','Kann ich Enna sprechen?','Zurück zu Jona','Was braucht die Fähre?','Verstanden');
assert(click().chapter2);assert.equal(click().air,80);
click('cylinder','beacon','Takt 4 · Pause','tool','beacon','tool','plate');
assert(click().bag.includes('core')&&click().bag.includes('cable'));
assert.equal(click('cross','Direkt zum Hangar','gate','core','cockpit','power').room,'hangar');
assert(!click().installed&&!click.doc.dialog.open);
click('cable','engine','power');
const powerPart=cls=>click.doc.content.children.find(x=>x.className===cls);
const powerRow=i=>powerPart('powerPlate').children[i+1];
const powerMessage=()=>powerPart('powerFoot').children[0].textContent;
const powerMeter=()=>powerPart('powerHead').children[1].children[0].textContent;
assert.equal(powerMeter(),'0 / 5 kW');
click('Navigation');assert.match(powerMessage(),/Kühlung/);
click('Kühlung','Navigation');assert.match(powerMessage(),/Druck/);
assert.equal(click().circuits,1);
assert.equal(powerMeter(),'2 / 5 kW');
assert.equal(powerRow(0)['aria-pressed'],'true');
assert.equal(powerRow(2)['aria-pressed'],'false');
click('Druckpumpe','Navigation');assert.match(powerMessage(),/8 kW/);
assert.equal(powerMeter(),'5 / 5 kW');
click('Kühlung');assert.equal(click().circuits,3);
click('ARI fragen');assert.match(powerMessage(),/Pumpe wieder aus/);
click('Zum Hangar');
assert.equal(click().circuits,3);assert(click().pressure);
click=run();click('power');assert.equal(powerRow(1).dataset.rating,'3 kW · AN');
click('Druckpumpe','Kühlung');assert.equal(click().circuits,0);assert(click().pressure);
click('ARI fragen');assert.match(powerMessage(),/Kühlung/);
click('Kühlung','Druckpumpe','Druckpumpe','Navigation');
assert(click().online);assert.equal(click().circuits,5);
assert.equal(click().log.filter(id=>id==='pressure').length,1);
assert(powerRow(2).disabled);
click('Zum Hangar','power');assert.equal(powerMeter(),'5 / 5 kW');
assert.equal(powerRow(1)['aria-pressed'],'false');
assert.equal(powerRow(2)['aria-pressed'],'true');
click('Zum Hangar');
console.log('Switchboard: ground lock, interlocks, feedback, overload, pressure retention, controls and saved circuit states OK');
assert(click('core','cockpit','terminal','Startzeit berechnen').plotted);
const atStart=state;click('Weiter erkunden','stats','Karte','Scanner','Umgebung scannen  ·  15 %');
assert(click().log.includes('bus'));
click=run();assert(click().plotted);
click('menu','Kapitel neu starten','Neu starten','Seil aushaken');
assert(!click().plotted&&click().done&&click().log.includes('wait')&&click().bag.length===2);
console.log('Chapter II: radio, battery limits, reconnect mid-puzzle, goal and checkpoint OK');
state=ready;click=run();
click('ari','Was sagen die Messungen?','Warne Sieben vor dem Abstieg.','Funk beenden','out','ridge','down','Seil aushaken','beacon');
assert(click().unlocked);
state=JSON.stringify({...old,room:'ridge',air:31});click=run();assert.equal(click('down').room,'ridge');
state=JSON.stringify({...old,room:'ridge',air:32});click=run();
assert.equal(click('down','Seil aushaken','cross').room,'canyon');
assert.equal(click().air,20);
assert.equal(click('Zu den Reserveflaschen').air,100);
click('beacon','Takt 1');assert(!click().unlocked);
click('beacon','Takt 4','tool','beacon','tool','plate','cross','Direkt zum Hangar','gate','cable','engine','power','Kühlung','Druckpumpe','Druckpumpe','Navigation','Zum Hangar','core','shuttle','terminal','Startzeit berechnen');
assert(click().plotted);assert.equal(click().bag.length,2);
click('Weiter erkunden','leave','bank','scanner','beacon','climb','back','pod');
assert(click().log.includes('pulse'));assert.equal(click().air,100);
click('menu','Ganzes Spiel neu starten','Neu starten');assert(!click().done&&!click().checkpoint);
console.log('Warning, 0 optional scans, O2 locks and recovery, backtracking and reset OK');
state=savedWait;click=run();click('out','ridge','down','Seil aushaken','cross','Direkt zum Hangar');
assert.equal(click().room,'bridge');let air=click().air;
click=run();assert.equal(click('bank').air,air);
click('cross','Direkt zum Hangar','stats','Karte','Scanner','Umgebung scannen  ·  15 %');
assert(click().log.includes('hull'));click=run();assert.equal(click('gate').air,air-22);
assert.equal(click('leave','gate').air,air-22);
click('leave');click=run();assert.equal(click('bank').air,air-44);
assert.equal(click('climb').room,'ridge');
assert.equal(click('down').air,air-56);assert.equal(click().room,'ridge');
assert.equal(click('back','pod','out','ridge','down').air,80);
state=JSON.stringify({...old,room:'hangar',air:6,chapter2:true,log:['canyon','hangar']});
click=run();assert.equal(click('leave','bank','tanks').air,100);
console.log('Bridge: reserve, reversal, reload midway both ways, winch, old hangar save OK')
// Cost is committed only at the opposite bank, including after a saved detour.
state=savedWait;click=run();click('out','ridge','down','Seil aushaken','beacon','Takt 4 · Pause','tool','beacon','tool','plate');
const atBridge=JSON.parse(state);
run(context=>{
 for(let tank=0;tank<=100;tank++)for(const detour of [false,true]){
  const budget=vm.runInContext('airBudget('+tank+','+detour+')',context);
  assert.equal(budget.margin>=0,tank>=(detour?76:44));
  assert.equal(budget.left,tank-(detour?54:22));
  if(budget.margin>=0)assert(budget.left>=22)
 }
});
for(const air of [43,44,75,76]){
 state=JSON.stringify({...atBridge,air});click=run();
 click('cross');
 const [direct,detour]=click.doc.content.children[2].children;
 assert.equal(direct.children.at(-1).disabled,air<44);
 assert.equal(detour.children.at(-1).disabled,air<76);
 if(air===43||air===75){
  click(air===43?'Direkt zum Hangar':'Leitung öffnen');
  assert.equal(click().room,'canyon');assert.equal(click().air,air);
  assert.equal(click('Zurück','cross','Zu den Reserveflaschen').air,100)
 }else{
  if(air===44)click('Direkt zum Hangar','gate');
  else click('Leitung öffnen','valve','Weiter','gate');
  assert.equal(click().air,22);
  assert.equal(click.doc.stats.dataset.low,'true');
  assert.equal(click('leave','bank','tanks').air,100)
 }
}
state=JSON.stringify(atBridge);click=run();
click('menu','Mit Tipps','Weiterspielen','cross','Leitung öffnen');
assert.equal(click().air,80);
click=run();click('stats','Karte','Logbuch','×','bank');
assert.equal(click().air,80);assert(!click().log.includes('supply'));
click('cross','Leitung öffnen');click=run();click('gate');
assert.equal(click().room,'bridge');assert.equal(click().air,80);
click('valve');assert.equal(click().air,48);
assert.equal(click.doc.content.children[1].children[0].textContent,'Enna');
click('Weiter');const opened=state;
// Turning back after opening keeps the line and spends nothing else.
click=run();click('bank');assert.equal(click().air,48);assert(click().log.includes('supply'));
state=opened;click=run();click('gate');
assert.equal(click().air,26);assert(click().log.includes('supply'));
assert.deepEqual(click().bag,atBridge.bag);
const viaValve=state;
click('leave','gate','leave');click=run();click('bank');
assert.equal(click().air,4);assert.match(click.doc.speech.textContent,/4 %.*auftanken/);
assert.equal(click('cross','Zu den Reserveflaschen','cross','gate').air,78);
assert.equal(click().log.filter(id=>id==='supply').length,1);
state=viaValve;click=run();
click('cable','engine','power','Kühlung','Druckpumpe','Druckpumpe','Navigation','Zum Hangar','core','shuttle','terminal','Startzeit berechnen','Weiter erkunden');
assert.equal(click().air,26);
click('wheel','Handrad drehen','patient');assert.equal(click().air,100);
assert.match(click.doc.content.children[1].children[1],/Ventil/);
assert(!click().log.includes('b2')&&!click().log.includes('b4'));
click('Weiter','tohangar','leave','bank','cross','gate','wheel');assert.equal(click().air,100);
click('menu','Kapitel neu starten','Neu starten');
assert.equal(click().air,26);assert(click().log.includes('supply'));
delete settingsStore['letzter-orbit.options.v1'];
state=JSON.stringify({...atBridge,room:'bridge',bridgeFrom:'canyon',air:12});
click=run();assert.equal(click('gate').air,6);
click=run();assert.equal(click('leave','bank','tanks').air,100);
click('cross','Direkt zum Hangar','gate');assert.equal(click().air,78);
console.log('O2: both routes, all tank levels, no hints, reversal, reload, refill, dialogue, legacy bridge and restart OK');
// The experiment remains optional even with an empty battery. No attempt costs air.
state=JSON.stringify({...atBridge,energy:14});click=run();
click('beacon','Weitergehen');assert(!click().log.includes('silent'));
click('stats','Scanner','Sender untersuchen','Sender abschalten','scanner','caps');
assert.equal(click().energy,14);
assert(!click.doc.content.children.some(b=>b.textContent==='Messung starten · 15 % Akku'));
assert.equal(click('Später','cross','Direkt zum Hangar','gate').room,'hangar');
for(const hints of [true,false]){
 state=JSON.stringify({...atBridge,energy:15});
 click=run();if(!hints)click('menu','Mit Tipps','Weiterspielen');
 click('beacon','Sender abschalten');assert(click().log.includes('silent'));
 click=run();click('caps','Messung starten · 15 % Akku');
 assert.equal(click().energy,0);
 assert.equal(click.doc.content.children.at(-1).children.some(e=>e.textContent==='ARI fragen'),hints);
 click('Klopfen');
 const readings=()=>click.doc.content.children[2].children[2].children.slice(1).map(l=>l.textContent);
 assert.deepEqual(readings(),['Dunkel','Dunkel','Dunkel','Licht']);
 click('1 · Klopf');assert(readings().every(l=>l==='–'));
 click=run();click('tool','beacon','2 · Klopf','3 · Klopf','Klopfen');
 assert(!click().log.includes('counterbeat'));assert.equal(click().knocks,'0000');
 click('4 · Pause','Klopfen');assert(click().log.includes('counterbeat'));
 assert.deepEqual(readings(),['Licht','Licht','Licht','Dunkel']);
 click('Crew anfunken','Später entscheiden');
 assert(!click().log.includes('watch')&&!click().log.includes('forward'));
 click=run();click('scanner','caps',hints?'Enna · Die Schlucht filmen':'Jona · Nach vorn schauen','Zur Schlucht');
 assert.equal(click().log.includes('watch'),hints);
 assert.equal(click().log.includes('forward'),!hints);
 assert.equal(click().energy,0);assert.equal(click().air,atBridge.air);
 assert.deepEqual(click().bag,atBridge.bag);
 click=run();click('beacon','Zur Schlucht','stats','Logbuch','×');
 assert.equal(click().log.filter(id=>id==='trial').length,1);
 assert.equal(click('cross','Direkt zum Hangar','gate').room,'hangar');
 delete settingsStore['letzter-orbit.options.v1']
}
state=atStart;click=run();click('leave','bank','beacon','Sender abschalten','caps','Später');
assert(click().installed&&click().log.includes('silent'));
console.log('Kharon: charged once, hints, saved draft, light pattern, both choices and late discovery OK');
// An existing chapter II save predates the new compartment flag.
const legacyStart=JSON.parse(atStart);delete legacyStart.spareOpen;
state=JSON.stringify(legacyStart);click=run();assert.equal(click().spareOpen,false);
const check=id=>assert(click().log.includes(id),'Expected '+id+' '+state);
click('wheel','Handrad drehen','jona','Weiter','patient','Weiter','tohall','tomed','open','belt','tool','belt','link','fuse');
assert.equal(click().room,'hall');check('s3');
assert(!click.doc.fuseArt.hidden&&click.doc.canvas.hidden);
click('checkPower');assert(!click().log.includes('s4'));
click('socket');check('fuseOut');
click('fitFuse');assert(!click().linked&&click().bag.includes('link'));
click('turnFuse','turnFuse','fitFuse','turnFuse','fitFuse','turnFuse','fitFuse');
assert(!click().linked&&click().bag.includes('link'));
click('turnFuse');assert.equal(click().fuseTurn,1);
click=run();assert(click.doc.fuseArt.hidden);
click('fuse','fitFuse');
assert(click().linked&&!click().bag.includes('link'));
const linked=state;
click=run();click('look','fuse');assert.equal(state,linked);
click('push','fuse','checkPower','checkPower','cabExit');check('s4');
assert.equal(click().log.filter(x=>x==='s4').length,1);
assert(click.doc.fuseArt.hidden&&!click.doc.canvas.hidden);
console.log('Cabinet: incorrect fits, turn, reload, insert, retest and return OK');
const lit=state;
click('tomed','bed','Haltegriff','Beinschiene');
assert(!click().fitFirst&&!click().log.includes('a3'));
const cotNode=cls=>click.doc.content.children.find(n=>n.className===cls);
assert(cotNode('cotTools').children.find(n=>n.className==='cotGo').hidden);
click('ARI fragen');assert.match(cotNode('cotReport').textContent,/Schrank/);
click('Zurück','locker','Kurze Beinschiene nehmen','bed','Beinschiene','Fußende');
assert(click().bag.includes('splint'));assert.match(cotNode('cotReport').textContent,/Auflage/);
click('Polster','Zurück','tohall','tomed','bed','ARI fragen');
assert.match(cotNode('cotReport').textContent,/Serviceklappe/);
assert.equal(click().fitFirst,'splint');assert(!click().bag.includes('splint'));
assert(cotNode('cotTools').children[0].disabled);
assert(!click().bedOut&&!click().log.includes('a3'));
console.log('Rettungsliege: missing parts, incorrect socket, hint, room change and brake interlock OK');
state=lit;click=run();
click('tomed','locker','Lange Schiene nehmen','locker','Kurze Beinschiene nehmen','tool','cart','tohall','tolock','tohangar','hold','pull','hold','stern');
check('c2');check('a1');check('b1');check('a2');
click('leave','bank','spare');assert(click().spareOpen&&!click().bag.includes('bottle'));
click=run();click('take','spare','tanks');
assert.equal(click().bag.length,6);
click=run();click('bottle','reg','cross','Direkt zum Hangar','gate','pack','port');assert(click().connected&&!click().bag.includes('pack'));
const beforeBranches=state;
// The panel can also operate the same latch directly, including after reloads.
click=run();click('wheel','tohall','toengine','pipes','Zum Schiff · –','Zum Schiff · I','Zurück · –','Test');
const tankPart=cls=>click.doc.content.children.find(x=>x.className===cls);
assert.match(tankPart('tankReport').textContent,/Riss/);
click=run();click('pipes');assert.equal(click().send,2);assert.equal(click().backflow,1);
click('Zum Schiff · II','Test');check('c3');
assert(tankPart('tankPlate').children[1].disabled);
assert.equal(tankPart('tankGauge').children[1].textContent,'MÖWE · 0%');
click('Hebel ziehen');assert(click().pumping);
assert.equal(tankPart('tankGauge').children[1].textContent,'MÖWE · 100%');
click=run();click('pipes','Hebel zurück','Verstanden','pipes');check('c4');
assert(!click().pumping&&tankPart('tankAction').hidden);
assert.equal(click().log.filter(id=>id==='c4').length,1);
console.log('Tankstand: valve settings, interlock, filling, reload and hose release OK');
state=beforeBranches;
click=run();click('look','port','port','Verstanden','wheel','tohall','toengine','lever','pipes','Zum Schiff · –','Zurück · –','Test','Zum Schiff · I','Test','Zum Schiff · II','Test','Tankstand verlassen');
const free=state;
click('push','lever');assert.equal(state,free);
click('pull','lever');
check('b4');check('c3');assert(click().pumping);
// Restore the exact pre-V3 pumping format and complete the chapter.
const pumping=JSON.parse(state);delete pumping.spareOpen;
state=JSON.stringify(pumping);click=run();
assert(click().pumping);click('look','lever');assert(click().pumping);
click('push','lever','Verstanden','tohall','tomed','rail','bed','Polster');
assert(!click().fitFirst&&click().bag.includes('rail'));
click('Fußende');
assert.equal(click().fitFirst,'rail');assert(!click().bag.includes('rail'));
click=run();click('splint','bed','Polster','Zurück','look','bed');assert.equal(click().room,'med');
click('push','bed');
check('a3');check('c4');assert.equal(click().room,'lock');assert(click().bedOut);
const waitingForExam=state;
click=run();click('patient','Warte noch','jona','Warte noch','cot','Zeig mir das Bein','Noch warten');
assert(!click().log.includes('a0')&&!click().log.includes('a4'));
click('use','patient','Bein ansehen','look','toes','push','toes','talk','askEnna','look','bandage');
for(const id of ['toeColor','toeTest','toeFeeling','wrapping'])check(id);
assert(!click().log.includes('a0'));
click=run();click('patient','Zeig mir das Bein','Bein ansehen','tool','ties','examExit');
check('a0');assert(!click().log.includes('a4'));
click('patient','Warte noch','jona','Gemeinsam zur MÖWE','Verstanden');
const afterTransport=state;
const loadA=['Joch bewegen lassen','Heck','Lift','Enna fragen','Lift auslösen','Überspringen','Liege verriegeln','Anschluss prüfen','Joch erneut bewegen','Prüfung abschließen'];
// Beide Reihenfolgen, unvollständige Vorschau und Wiederaufnahme nach dem Hub.
click('patient','Joch bewegen lassen','Rampe','Lift');
assert(!click.doc.content.children[1].children[2].children.some(b=>b.textContent==='Enna fragen'));
click('Klammer','Enna fragen','Noch warten','Heck','Lift','Enna fragen','Noch warten','Zurück zum Hangar');
assert(!click().cargo.path);
click=run();assert.equal(click().cargo.rails,1);assert.equal(click().cargo.ram,2);
click('lift','Rampe','Klammer','Enna fragen','Klammer schließen und schieben');
assert.equal(click().cargo.path,'B');check('clampWay');assert(!click().log.includes('e1'));
click=run();click('cockpit','Liege verriegeln','Zurück zum Hangar');
click=run();assert.equal(click().cargo.stage,1);
click('lift','Anschluss prüfen','Joch erneut bewegen','Prüfung abschließen','cockpit');
check('e1');assert.equal(click().log.filter(id=>id==='clampWay').length,1);
assert(!click().log.includes('liftWay'));
const withoutParts=JSON.parse(afterTransport);
withoutParts.log=withoutParts.log.filter(id=>!['runnerPair','seatProp','ramCell'].includes(id));
state=JSON.stringify(withoutParts);click=run();
click('lift','Joch bewegen lassen','Zurück zum Hangar','leave','bank','cylinder','tanks','climb','back','pod','runners','Lehne abstützen','runners');
check('ramCell');check('runnerPair');assert.equal(click().bag.length,2);
click('out','ridge','down','cross','Direkt zum Hangar','gate','lift',...loadA.slice(1));
check('liftWay');check('e1');
state=afterTransport;click=run();click('patient',...loadA,'cockpit');
check('e1');assert.equal(click().room,'pit');
run((context,doc)=>{
 doc.menu.onclick();
 assert(!doc.content.children.some(b=>b.textContent==='Ans Steuer'))
});
click('seats','Besatzungstest','03 · Fracht','Besatzungstest','Hier. Alle an Bord.','Noch warten');check('e2');
assert.equal(click().bag.length,2);
const clearance=state;
for(const route of [['seats'],['menu'],['ari','Aufgaben der Crew'],['stats','Logbuch','Drei Stimmen abspielen']]){
 state=clearance;click=run();click(...route,'Ans Steuer');
 assert.equal(click().flight.room,'pit');check('e2');
 assert(click.doc.items.hidden&&click.doc.stats.hidden&&!click.doc.choices.hidden&&!click.doc.flightStats.hidden)
}
state=clearance;
run((context,doc)=>{
 context.localStorage.setItem=()=>{throw new Error('Storage unavailable')};
 doc.menu.onclick();doc.content.children.find(b=>b.textContent==='Ans Steuer').onclick();
 assert(vm.runInContext('flight && s.flight.room==="pit"',context))
});
click=run();click('stats','Karte','Scanner','Umgebung scannen  ·  15 %','stats','Logbuch','Drei Stimmen abspielen','Noch warten','menu','Kapitel neu starten','Neu starten');
assert(!click().log.includes('s1')&&click().plotted&&click().room==='hangar'&&click().bag.length===2);
console.log('Chapter III: six items, restart, return, transport, interrupted repairs, pumping, seating and end OK');
// Full run without either directional verb, including the fuse and the lever.
for(const hints of [true,false]){
state=atStart;click=run();
if(!hints)click('menu','Mit Tipps','Weiterspielen');
click('wheel','Handrad drehen','patient','Weiter','jona','Weiter','patient','Zeig mir das Bein','Bein ansehen','toes','Druck prüfen','toes','Enna fragen','ties','tool','bandage','examExit');
check('toeTest');check('toeFeeling');check('a0');
click('tohall','detect');
assert.equal(click.doc.targets.hidden,!hints);
click(hints?'Wartungsklappe':'belt');assert(click().cover);
assert.equal(click.doc.targets.hidden,true);
click('inspect','fuse','fuse','socket','checkPower');check('fuseOut');
assert(!click().log.includes('s4'));assert.equal(click.doc.detect.hidden,!hints);
click('cabExit','tool','belt','link','fuse','turnFuse','socket','checkPower','cabExit');check('s4');
click('toengine','pipes','Zum Schiff · –','Zum Schiff · I','Zum Schiff · II','Zurück · –','Test','Tankstand verlassen');
assert(!click().log.includes('c3'));
click('tohall','tolock','tohangar','scanner','stern','hold','hold','wheel','tohall','tomed','locker','Kurze Beinschiene nehmen','bed','Beinschiene','Polster','Haltegriff','Fußende','Zur Schleuse schieben','patient','Gemeinsam zur MÖWE','Verstanden');
check('a4');click('lift','Weiter','leave','bank','spare','spare','tanks','cross','Direkt zum Hangar','gate','wheel','tohall','tomed','tool','cart','reg','bottle','tohall','toengine','pipes','Test','Tankstand verlassen','lever','lever','Verstanden','tohall','tolock','tohangar','pack','port','port','Verstanden','lift',...loadA,'cockpit','seats','03 · Fracht','Besatzungstest','Hier. Alle an Bord.');
check('e2');console.log('Full Chapter III with compact actions, hints =',hints,'OK');
click('Ans Steuer');assert.equal(click().flight.room,'pit');
}
delete settingsStore['letzter-orbit.options.v1'];
console.log('III → IV: immediate departure, free exploration, menu, cockpit, radio and logbook OK');
state=JSON.stringify({...JSON.parse(atStart),energy:0,log:JSON.parse(atStart).log.filter(id=>id!=='enna')});
click=run();click('terminal','Dem Klopfen rechts folgen','Handrad drehen','patient','Weiter','jona','Weiter','tohall','belt','tool','belt','link','fuse','socket','turnFuse','fitFuse','checkPower','cabExit');
click('ari','Aufgaben der Crew','Luft für drei','Was genau soll ich tun?','Funk beenden','tomed','locker','Kurze Beinschiene nehmen','splint','bed','Polster','Zurück');
assert.equal(click().fitFirst,'splint');assert(!click().bag.includes('splint'));
click=run();click('tohall','tolock','tohangar','hold','take','hold','wheel','tohall','tomed','rail','bed','Fußende','Zurück');check('a3');
ticks=1;click('use','bed');ticks=24;click=run();
assert.equal(click().room,'med');assert(!click().bedOut);
click('use','bed','use','patient','Bein ansehen','bandage','toes','Ansehen','askEnna','tool','bandage','examExit','patient');ticks=1;click('Gemeinsam zur MÖWE');ticks=24;
click=run();assert.equal(click().room,'lock');assert(click().bedOut);
click('patient','Gemeinsam zur MÖWE','Verstanden');check('a4');assert.equal(click().energy,0);
console.log('Chapter III: old save, Enna first, no battery, hints, interrupted stretcher trips OK');
// Old saves kept mounted items in the bag until confirmation.
const oldFuse=JSON.parse(linked);oldFuse.bag.push('link');oldFuse.log=oldFuse.log.filter(x=>x!=='fuseOut');state=JSON.stringify(oldFuse);
click=run();assert(!click().bag.includes('link'));click('use','fuse','checkPower','cabExit');check('s4');
const oldBed={...JSON.parse(lit),room:'med',fitFirst:'rail',bag:['tool','scanner','rail','splint']};
oldBed.log.push('a1','a2');state=JSON.stringify(oldBed);click=run();
assert(!click().bag.includes('rail'));click('splint','bed','Polster');check('a3');
const oldPort={...JSON.parse(lit),room:'hangar',connected:true,bag:['tool','scanner','pack']};
oldPort.log.push('b1','b2','b3');state=JSON.stringify(oldPort);click=run();
assert(!click().bag.includes('pack'));click('use','port','Verstanden');check('b4');
console.log('Legacy saves with attached parts OK');
// The visible clues must work with speech switched off, in any order.
state=waitingForExam;
run((context,doc)=>{
 const ev=code=>vm.runInContext(code,context);
 const lines=()=>doc.examLines.children.map(row=>row.children[1]).join(' ');
 const act=(v,id)=>{
  const button=doc.verbs.children.find(b=>b.id===v)||doc.items.children.find(b=>b.dataset.item===v);
  button.onclick();doc.points.children.find(b=>b.id==='obj-'+id).onclick();
  return lines()
 };
 const before=JSON.parse(state);
 ev('askExam()');assert(doc.exam.hidden);
 doc.content.children.find(b=>b.textContent==='Bein ansehen').onclick();
 assert(!doc.exam.hidden&&doc.canvas.hidden);
 assert.equal(lines(),'Alle Werte normal. Gut.');
 assert.doesNotMatch(ev("clue3('a0')"),/Multitool|Kabelbinder/);
 assert.match(ev('rescueGoal(true)'),/Druck prüfen/);
 assert.match(act('tool','bandage'),/Erst untersuchen/);
 assert.match(act('look','ankle'),/geschwollen/);
 assert.match(act('look','ties'),/Kabelbinder/);
 assert.equal(doc.examArt.dataset.pose,'check');
 assert.match(act('tool','ties'),/Erst untersuchen/);
 assert.match(act('look','readout'),/Puls und Atmung normal/);
 assert.match(act('look','toes'),/blasser/);
 assert.match(act('tool','ties'),/Erst untersuchen/);
 assert.match(ev('rescueGoal(true)'),/Enna fragen/);
 for(const v of ['push','use'])assert.match(act(v,'toes'),/langsam/);
 assert.equal(doc.examArt.dataset.pose,'press');
 assert.match(act('talk','askEnna'),/Wie deutlich.*Kaum/);
 assert.equal(doc.examArt.dataset.pose,'touch');
 assert.match(ev('rescueGoal(true)'),/Multitool/);
 for(const v of ['pull','open'])assert.match(act(v,'bandage'),/Kabelbinder/);
 assert.match(act('scanner','bandage'),/normal/);
 assert.match(act('tool','knee'),/Enna nicht/);
 assert.match(act('use','knee'),/in Ruhe/);
 const after=JSON.parse(state);
 assert(!after.log.includes('a0'));
 assert.deepEqual({...after,log:before.log},before);
 assert.match(act('tool','bandage'),/Kabelbinder.*wieder.*Hinschauen/);
 assert.equal(doc.examArt.dataset.pose,'cut');
 assert.match(act('look','ties'),/Jona/);
 assert.match(act('look','toes'),/Farbe ist zurück/);
 assert.equal(doc.exam.dataset.done,'true');
 assert.match(act('talk','askEnna'),/wieder/);
 act('tool','bandage');
 assert.equal(JSON.parse(state).log.filter(id=>id==='a0').length,1);
 act('go','examExit');assert(doc.exam.hidden&&!doc.canvas.hidden)
});
// Each finding matters. Leave during the examination and resume in the airlock.
for(const [first,last] of [
 [['askEnna','bandage'],['toes','Ansehen']],
 [['toes','Druck prüfen','askEnna'],['ties']],
 [['ties','toes','Ansehen'],['askEnna']]
]){
 state=waitingForExam;click=run();
 click('use','patient','Bein ansehen',...first,'tool','ties');
 assert(!click().log.includes('a0'));
 click=run();assert(click.doc.exam.hidden);
 click('use','patient','Bein ansehen',...last,'tool','bandage');
 check('a0');assert.equal(click.doc.exam.dataset.done,'true');
 click('examExit');assert.equal(click.doc.examArt.dataset.pose,'')
}
// Saves from either side of the transfer have no examination fields.
state=waitingForExam;click=run();
assert(!click().log.includes('a0'));
click('patient','Zeig mir das Bein','Bein ansehen','bandage','toes','Ansehen','askEnna','tool','bandage','examExit');
check('a0');assert(!click().log.includes('a4'));
const previousTransport=JSON.parse(afterTransport);
previousTransport.log=previousTransport.log.filter(id=>!['a0','examStart','toeColor','toeTest','toeFeeling','wrapping'].includes(id));
state=JSON.stringify(previousTransport);click=run();check('a0');check('a4');
click=run();assert.equal(click().log.filter(id=>id==='a0').length,1);
click('lift',...loadA,'cockpit','seats','03 · Fracht','Besatzungstest','Hier. Alle an Bord.');
check('e2');
console.log('Chapter III: examination, consent and migration before and after transfer OK');
// The extra supply never replaces the bottle and changes Enna's reply.
const supplied=JSON.parse(beforeBranches);supplied.log.push('supply');
state=JSON.stringify(supplied);click=run();click('push','port');
assert.match(click.doc.content.children[3].children[1],/Leitung zur Schleuse/);
assert.equal(click().air,supplied.air);check('b4');
// All three tasks can start in the hangar with the oxygen set already attached.
const branches={
 a:['wheel','use','patient','Bein ansehen','bandage','toes','Ansehen','askEnna','tool','bandage','examExit','tohall','tomed','rail','bed','Fußende','Beinschiene','Polster','Zurück','push','bed','patient','Gemeinsam zur MÖWE'],
 b:['push','port'],
 c:['wheel','tohall','toengine','pipes','Zum Schiff · –','Zum Schiff · I','Zum Schiff · II','Zurück · –','Test','Tankstand verlassen','pull','lever','push','lever']
};
for(const order of ['abc','acb','bac','bca','cab','cba']){
 state=beforeBranches;click=run();
 for(const [i,branch] of [...order].entries()){
  click(...branches[branch]);check(branch+'4');
  const {content,dialog}=click.doc;
  assert(dialog.open);assert.equal(content.children[0].textContent,'Bordfunk / Startfenster');
  const [status,call]=content.children.filter(n=>n.tagName==='p');
  assert.match(status.children[1],{a:/Plattform/,b:/eigene Luft/,c:/Schläuche ab/}[branch]);
  assert.equal(call.children[0].className,'radio');
  assert.equal(call.children[0].textContent,'Jona');
  assert(call.children[1].startsWith('Noch '+[31,18,6][i]+' Minuten.'),order);
  // Reload either with the call still on screen or after acknowledging it.
  if(order[0]<order[1])click('Verstanden');
  click=run();assert(!click.doc.dialog.open);check(branch+'4');
  if(branch==='c')click('use','lever','tohall','tolock','tohangar');
  if(branch==='b')click('use','port');
  if(branch==='a')assert.equal(click().room,'hangar');
  assert(!click.doc.dialog.open);assert.equal(click().room,'hangar')
 }
 click('lift',...loadA,'cockpit');check('e1')
}
console.log('Chapter III: Jona calls at 31, 18 and 6 minutes in all six orders, no replay after reload OK');
state=atStart;
run(require('./verben.cjs'));
run((context,doc)=>{
 const ev=code=>vm.runInContext(code,context);
 const hit=(x,y)=>ev('nearby().filter(({box:[u,v,w,h]})=>'+x+'>=u&&'+x+'<u+w&&'+y+'>=v&&'+y+'<v+h).at(-1)?.id');
 ev("s.room='hangar';s.plotted=false;s.log=[];ui()");
 assert.equal(hit(458,111),'side');assert.equal(hit(125,110),'engine');
 assert.equal(doc.items.children.length,ev('s.bag.length'));
 assert(doc.verbs.hidden);
 doc.more.onclick();assert(!doc.verbs.hidden);
 doc.inspect.onclick();assert(doc.verbs.hidden);assert.equal(ev('verb'),'look');
 doc.inspect.onclick();assert.equal(ev('verb'),'go');
 ev("s.plotted=true;s.log=['s1','s2','s3','s4'];ui()");
 assert.equal(hit(458,111),'wheel');assert.equal(hit(125,110),'engine');
 assert.equal(hit(130,85),'stern');assert.equal(hit(317,107),'port');
 ev("s.room='engine';s.pumping=true;ui()");
 assert.equal(hit(311,78),'lever');assert.equal(hit(332,110),'lever');
 ev("s.pumping=false;ui()");assert.equal(hit(345,77),'lever');
 for(const room of ['hangar','engine','hall','lock','med','pod','land','bridge']){
  ev("s.room='"+room+"'");
  assert(ev('figureHeight(person)===sceneHeight(s.room,person)'));
  assert(ev("nearby().every(({box:[x,y,w,h]})=>x>=0&&y>=0&&x+w<=480&&y+h<=200)"),room)
 }
 console.log('Compact inventory, controls, scene heights and interaction geometry OK')
});

state='';
click=run();click('menu','Mit Tipps','Weiterspielen','tool','hose','pod','An die Arbeit','hose','pump','box','scanner','radar','out','cord','rod','@cord','ridge','boom','relay','relay','43,6 MHz','Weiter erkunden','down','Seil aushaken','beacon','Takt 4','tool','beacon','tool','plate','cross','Direkt zum Hangar','gate','cable','engine','power');
assert(!powerPart('powerFoot').children.some(b=>b.textContent==='ARI fragen'));
assert.doesNotMatch(powerMessage(),/Kühlung|Pumpe|Navigation/);
click('Kühlung','Druckpumpe','Druckpumpe','Navigation','Zum Hangar','core','shuttle','terminal','Startzeit berechnen');
assert(click().plotted&&click.doc.ari.hidden&&click.doc.detect.hidden);
console.log('Chapter I and II without hints OK');
delete settingsStore['letzter-orbit.options.v1'];
state=atStart;
click=run();
click('detect','menu','Mit Tipps','Weiterspielen');
assert.equal(click.doc.targets.children.length,0);
assert(click.doc.targets.hidden&&click.doc.ari.hidden&&click.doc.detect.hidden);
assert.deepEqual(JSON.parse(state).log,JSON.parse(atStart).log);
run((context,doc)=>{
 const ev=code=>vm.runInContext(code,context);
 ev("document.keydown({key:' ',code:'Space',preventDefault(){}});toggleShow();ari();jobHelp();flightTalk()");
 assert(!doc.dialog.open&&doc.targets.hidden&&doc.detect.hidden&&doc.ari.hidden);
 assert(!ev('show')&&doc.points.children.length>0&&doc.targets.children.length===0);
 function texts(node){return [node.textContent,...(node.children||[]).flatMap(texts)].join(' ')}
 for(const route of ["terminal()","boarding()","s.log.push('s1');sevenRadio()","crewTalk('jona')","panel('scan')","panel('log')","signalTalk()"]){
  ev(route);assert(doc.dialog.open);
  assert.doesNotMatch(texts(doc.content),/ARI fragen|Zurück zum Funk|jeden vierten Takt|ARI hat die drei/);
  doc.dialog.close()
 }
});
click=run();click('menu','Ohne Tipps','Weiterspielen','detect');
assert(!click.doc.ari.hidden&&!click.doc.detect.hidden&&!click.doc.targets.hidden);
assert(click.doc.targets.children.length>0);
click('ari');assert(click.doc.dialog.open);
console.log('Board: disable while showing targets, Space, reload, scanner, log, crew and re-enable OK');

// Review regressions. Use separate game contexts with the same browser storage.
state=clearance;
click=run();click('tohangar','leave','bank','tanks','climb','back','pod');
assert.equal(click().room,'pod');
run((context,doc)=>{
 const ev=code=>vm.runInContext(code,context);
 for(const path of ['menu()','jobHelp()','finale()']){
  ev(path);
  assert(!doc.content.children.some(b=>b.textContent==='Ans Steuer'));
  doc.dialog.close()
 }
 ev('takeControls()');assert(!ev('flight||s.flight'));
 assert.match(ev('rescueGoal()'),/Cockpit/)
});
click=run();click('out','ridge','down','cross','Direkt zum Hangar','gate','cockpit','menu','Ans Steuer');
assert.equal(click().flight.room,'pit');
console.log('Startfreigabe: no remote boarding, return to cockpit OK');

state=clearance;
const firstTab=run(),secondTab=run();
firstTab('menu','Ans Steuer');
const inFlight=state;
secondTab('tohangar');
assert.equal(state,inFlight);
assert.match(secondTab.doc.saveText.textContent,/anderer Tab/);
assert.equal(secondTab.doc.reloadSave.hidden,false);
assert.equal(secondTab.doc.recoverSave.hidden,true);

const broken='{"room":"pit",';
state=broken;
settingsStore['letzter-orbit.1.backup']=clearance;
run((context,doc)=>{
 let reloaded=false;
 context.location.reload=()=>{reloaded=true};
 assert.equal(state,broken);
 assert(!doc.recoverSave.hidden);
 doc.recoverSave.onclick();doc.content.children.find(b=>b.textContent==='Abbrechen').onclick();
 assert.equal(state,broken);assert(!reloaded);
 doc.recoverSave.onclick();doc.content.children.find(b=>b.textContent==='Sicherung wiederherstellen').onclick();
 assert(reloaded);assert.equal(state,clearance);
 assert.equal(settingsStore['letzter-orbit.1.damaged'],broken)
});
delete settingsStore['letzter-orbit.1.backup'];
state='{"room":"land","bag":[]}';
run((context,doc)=>{
 context.location.reload=()=>{};
 doc.recoverSave.onclick();
 assert(!doc.content.children.some(b=>b.textContent==='Sicherung wiederherstellen'));
 doc.content.children.find(b=>b.textContent==='Neues Spiel anlegen').onclick();
 assert.equal(JSON.parse(state).air,38)
});
console.log('Save conflict, damaged JSON, confirmation, recovery and missing backup OK');

state=atStart;
run((context,doc)=>{
 const ev=code=>vm.runInContext(code,context);
 ev("s.online=false;s.circuits=0;s.pressure=false;s.installed=false;s.bag.push('core');s.seven=true;s.plotted=false;prefs.hints=false;sevenRadio()");
 doc.content.children.find(b=>b.textContent==='Was braucht die Fähre?').onclick();
 assert.doesNotMatch(doc.content.children.map(x=>x.textContent).join(' '),/Schalte die Kühlung|Pumpe|Navigation/);
 assert.doesNotMatch(ev("observation('bus')+observation('pressure')"),/Kühlung|Pumpe|Navigation/);
 doc.dialog.close();ev("prefs.hints=true;sevenRadio()");
 doc.content.children.find(b=>b.textContent==='Was braucht die Fähre?').onclick();
 assert.match(doc.content.children.map(x=>x.textContent).join(' '),/Kühlung/)
});
console.log('Jona and scanner follow the hint setting OK');

// Exercise the queued path independently of the synchronous fallback.
async function locksTest(){
 state=atStart;
 const queue=[];
 const tab=()=>run(ctx=>{
  ctx.window.navigator={locks:{request(name,action){
   assert.equal(name,'letzter-orbit.1');
   return new Promise(resolve=>queue.push(()=>{action();resolve()}))
  }}};
  return code=>vm.runInContext(code,ctx)
 });
 const a=tab(),b=tab();
 a('s.energy=72;save();s.energy=70;save()');b('s.energy=10;save()');
 assert.equal(queue.length,2);
 while(queue.length){queue.shift()();await new Promise(resolve=>setImmediate(resolve))}
 assert.equal(JSON.parse(state).energy,70);
 assert.equal(b('blocked'),'conflict');
 assert.equal(JSON.parse(settingsStore['letzter-orbit.1.backup']).energy,72);
 console.log('Concurrent writes with Web Locks and queued actions OK')
}
locksTest().catch(error=>{console.error(error);process.exitCode=1});
