// Run from letzter-orbit with node tests/spiel.cjs. Simulates input and elapsed time, without a graphics backend.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
let ticks=24,state='';
function run(checkScene){
 let doc={},raf,ts=0;
 const brush=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]||(()=>{})});
 class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.style={};this.dataset={};this.scrollLeft=0;this.scrollWidth=this.clientWidth=960;this.classList={toggle(){}}}
 setAttribute(k,v){this[k]=v} append(child){this.children.push(child)} replaceChildren(){this.children=[]}
 querySelectorAll(){return this.children.filter(i=>i.tagName==='button')}getContext(){return brush}
 animate(){}showModal(){this.open=true}close(){this.open=false}
 }
 for(const m of html.matchAll(/id="(\w+)"/g))doc[m[1]]=new Element('div');
 const context=vm.createContext({console,window:{addEventListener(){}},document:{getElementById:k=>doc[k],createElement:k=>new Element(k),querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:()=>state,setItem:(k,v)=>state=v},Image:class {naturalWidth=1920},requestAnimationFrame:cb=>raf=cb});
 for(const script of ['terrain.js','graphics.js','equipment.js','voice.js','systems.js','chapter.js','kapitel-3/plan.js','rescue.js','deck.js','game.js'])vm.runInContext(fs.readFileSync(script,'utf8'),context);
 if(checkScene)return checkScene(context,doc);
 return (...keys)=>{
 for(const id of keys){
 function find(n){return n.tagName==='button'&&n.textContent===id?n:n.children.map(find).find(Boolean)} let b=doc.dialog.open?find(doc.content):doc.points.children.find(x=>x.id==='obj-'+id)||doc.items.children.find(x=>x.dataset.item===id.replace('@',''))||doc[id];
 assert(b?.onclick,'Missing '+id+' '+state);b.onclick();for(let j=0;j<ticks;j++)raf(ts+=400)
 }
 return JSON.parse(state)
 }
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
click('beacon','Takt 4 · Pause','tool','beacon','tool','plate');
assert(click().bag.includes('core')&&click().bag.includes('cable'));
assert.equal(click('cross','gate','core','cockpit','power').room,'hangar');
assert(!click().installed);
click('cable','engine','power','AUS · Navigation  3 kW','AUS · Kühlung  2 kW','AUS · Navigation  3 kW');
assert.equal(click().circuits,1);
click('AUS · Druckpumpe  3 kW','AUS · Navigation  3 kW','Verteiler schließen');
assert.equal(click().circuits,3);assert(click().pressure);
click=run();click('power','AN  · Druckpumpe  3 kW','AUS · Navigation  3 kW');
assert(click().online);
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
assert.equal(click('down','Seil aushaken','cross','gate','leave','bank','climb','cross').room,'canyon');
assert.equal(click().air,8);
assert.equal(click('tanks').air,100);
click('beacon','Takt 1');assert(!click().unlocked);
click('beacon','Takt 4','tool','beacon','tool','plate','cross','gate','cable','engine','power','AUS · Kühlung  2 kW','AUS · Druckpumpe  3 kW','AN  · Druckpumpe  3 kW','AUS · Navigation  3 kW','core','shuttle','terminal','Startzeit berechnen');
assert(click().plotted);assert.equal(click().bag.length,2);
click('Weiter erkunden','leave','bank','scanner','beacon','climb','back','pod');
assert(click().log.includes('pulse'));assert.equal(click().air,100);
click('menu','Ganzes Spiel neu starten','Neu starten');assert(!click().done&&!click().checkpoint);
console.log('Warning, 0 optional scans, O2 locks and recovery, backtracking and reset OK');
state=savedWait;click=run();click('out','ridge','down','Seil aushaken','cross');
assert.equal(click().room,'bridge');let air=click().air;
click=run();assert.equal(click('bank').air,air);
click('cross','stats','Karte','Scanner','Umgebung scannen  ·  15 %');
assert(click().log.includes('hull'));click=run();assert.equal(click('gate').air,air-6);
assert.equal(click('leave','gate').air,air-6);
click('leave');click=run();assert.equal(click('bank').air,air-12);
assert.equal(click('climb').room,'ridge');
assert.equal(click('down').air,air-36);
state=JSON.stringify({...old,room:'hangar',air:6,chapter2:true,log:['canyon','hangar']});
click=run();assert.equal(click('leave','bank','tanks').air,100);
console.log('Bridge: reserve, reversal, reload midway both ways, winch, old hangar save OK')
state=atStart;click=run();
const check=id=>assert(click().log.includes(id),'Expected '+id+' '+state);
click('wheel','Handrad drehen','jona','Weiter','patient','Weiter','tohall','tomed','belt','Klappe öffnen','tool','belt','link','fuse','Später prüfen');
assert.equal(click().room,'hall');check('s3');
click=run();click('fuse','Prüftaster drücken');check('s4');
const lit=state;
click('tomed','locker','Lange Schiene nehmen','locker','Kurze Beinschiene nehmen','splint','bed','tool','cart','tohall','tolock','tohangar','hold','Sitz umklappen','Haltegriff herausziehen','stern','Lichter testen','Klappe schließen');
check('c2');check('a1');check('b1');check('a2');
click('leave','bank','spare','Ersatzflasche nehmen','tanks');
assert.equal(click().bag.length,6);
click=run();click('bottle','reg','cross','gate','pack','port','Später prüfen');
click=run();click('port','Prüfen','Fertig','wheel','tohall','toengine','lever','pipes','Leitungen testen','Zum Schiff · –','Zurück · –','Test','Zum Schiff · I','Test','Zum Schiff · II','Test','Hebel ziehen','Zurück');
check('b4');check('c3');assert(click().pumping);
click=run();click('lever','Hebel zurückdrücken','tohall','tomed','rail','bed','Schiene einsetzen','bed');
check('a3');check('c4');assert.equal(click().room,'lock');assert(click().bedOut);
click=run();click('patient','Warte noch','jona','Gemeinsam zur MÖWE','patient','Plattform hochfahren','cockpit');
check('e1');assert.equal(click().room,'pit');
click('seats','Besatzungstest','03 · Fracht','Besatzungstest','Hier. Alle an Bord.','Weiter erkunden');check('e2');
assert.equal(click().bag.length,2);
click=run();click('stats','Karte','Scanner','Umgebung scannen  ·  15 %','stats','Logbuch','Drei Stimmen abspielen','Weiter erkunden','menu','Kapitel neu starten','Neu starten');
assert(!click().log.includes('s1')&&click().plotted&&click().room==='hangar'&&click().bag.length===2);
console.log('Chapter III: six items, restart, return, transport, interrupted repairs, pumping, seating and end OK');
state=lit;click=run();click('toengine','pipes','Leitungen testen','Zum Schiff · –','Zum Schiff · I','Zum Schiff · II','Zurück · –','Test','Tankstand verlassen');
assert(!click().log.includes('c3'));
click('tohall','tolock','tohangar','scanner','stern','Lichter testen','Klappe schließen','hold','Sitz umklappen','Haltegriff herausziehen','wheel','tohall','tomed','locker','Kurze Beinschiene nehmen','bed','Schiene einsetzen','Griff einhaken','bed','patient','Gemeinsam zur MÖWE');
check('a4');click('lift','Weiter','leave','bank','spare','Ersatzflasche nehmen','tanks','cross','gate','wheel','tohall','tomed','tool','cart','reg','bottle','tohall','toengine','pipes','Test','Hebel ziehen','Hebel zurückdrücken','tohall','tolock','tohangar','pack','port','Prüfen','Fertig','lift','Plattform hochfahren','cockpit','seats','03 · Fracht','Besatzungstest','Hier. Alle an Bord.');
check('e2');console.log('Alternative order OK');
state=JSON.stringify({...JSON.parse(atStart),energy:0,log:JSON.parse(atStart).log.filter(id=>id!=='enna')});
click=run();click('terminal','Dem Klopfen rechts folgen','Handrad drehen','patient','Weiter','jona','Weiter','tohall','belt','Klappe öffnen','tool','belt','link','fuse','Prüftaster drücken');
click('ari','Aufgaben der Crew','Luft für drei','Was genau soll ich tun?','Funk beenden','tolock','tohangar','hold','Sitz umklappen','Haltegriff herausziehen','wheel','tohall','tomed','locker','Kurze Beinschiene nehmen','rail','bed','Schiene einsetzen');
ticks=1;click('bed');ticks=24;click=run();
assert.equal(click().room,'med');assert(!click().bedOut);
click('bed','patient');ticks=1;click('Gemeinsam zur MÖWE');ticks=24;
click=run();assert.equal(click().room,'lock');assert(click().bedOut);
click('patient','Gemeinsam zur MÖWE');check('a4');assert.equal(click().energy,0);
console.log('Chapter III: old save, Enna first, no battery, hints, interrupted stretcher trips OK');
state=atStart;
run(require('./verben.cjs'));
