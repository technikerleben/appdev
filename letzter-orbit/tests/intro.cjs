// Run from letzter-orbit with node tests/intro.cjs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=fs.readFileSync('intro.js','utf8');
class Element extends EventTarget{
 constructor(tag){super();this.tag=tag;this.children=[];this.paused=true;this.currentTime=0}
 append(...list){this.children.push(...list)}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this[k]=v}
 removeAttribute(k){delete this[k]}
 showModal(){this.open=true}
 close(){this.open=false}
 async play(){this.paused=false;this.onplaying()}
 pause(){this.paused=true;this.onpause()}
 load(){}
 focus(){}
}
for(const returning of [false,true]){
 const panel=new Element(),dialog=new Element(),document=new EventTarget(),spoken=[],choices=[];
 document.createElement=k=>new Element(k);
 const speech={supported:true,enabled:false,set(v){this.enabled=v},speak(...cue){if(this.enabled)spoken.push(cue)},stop(){}};
 const context=vm.createContext({document,dialog,$:()=>panel,returning,effects:{scene(){}},prefs:{effectsLevel:80,effects:false,soundChosen:returning},chooseSound(on){Object.assign(context.prefs,{effects:on,music:on,soundChosen:true});choices.push(on)},roomSound(){},quiet(){},center(){},speech});
 vm.runInContext(script,context);
 const click=name=>panel.children[2].children.find(b=>b.textContent===name).onclick();
 if(!returning){
  assert(dialog.open);assert(!panel.children[0].src);
  const names=()=>panel.children[2].children.map(b=>b.textContent);
  assert.deepEqual(names(),['Mit Spielton','Leise spielen','Ton & Tipps']);
  assert.match(panel.children[1].textContent,/Raumgeräusche.*Musik/);
  click('Mit Spielton');
  assert(!panel.children[0].muted&&panel.children[1].hidden);
  assert(names().includes('Intro ansehen')&&names().includes('Direkt spielen'));
  click('Direkt spielen');
  // A stored choice is never asked again. Both answers reach the film.
  context.openIntro();assert(!names().includes('Mit Spielton')&&!panel.children[0].muted);
  click('Direkt spielen');
  context.prefs.soundChosen=false;context.openIntro();
  click('Leise spielen');assert(panel.children[0].muted);click('Direkt spielen');
  // Escape on the open question keeps the game silent.
  context.prefs.soundChosen=false;context.openIntro();
  dialog.dispatchEvent(new Event('cancel'));
  assert(!dialog.open);assert.deepEqual(choices,[true,false,false])
 }
 assert(!dialog.open);
 context.openIntro(true);
 const film=panel.children[0];
 assert.equal(film.src,'/letzter-orbit/art/intro.mp4');
 assert(!film.paused);assert(film.muted);assert.equal(film.volume,.8);
 click('Film laut');assert(!film.muted);click('Film stumm');assert(film.muted);
 click('Pause');assert(film.paused);
 click('Weiter');click('Stimmen aus');
 for(const time of [59,60.1,60.3,61,62.2,64.1,65,66.1]){
  film.currentTime=time;film.ontimeupdate()
 }
 assert.deepEqual(spoken,[['Guten Morgen.','ari'],['Ist es das?','suit'],['Nein.','ari']]);
 film.onended();
 assert(!dialog.open&&film.paused&&!film.src);
 context.openIntro(true);
 dialog.dispatchEvent(new Event('cancel'));
 assert(!dialog.open);
 context.openIntro();
 click('Intro ansehen');panel.children[0].onerror();
 assert(!panel.children[1].hidden);
 click('Überspringen');assert(!dialog.open)
}
console.log('Intro: first launch, existing save, replay, pause, voices, end, cancel and loading failure OK');
