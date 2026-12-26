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
}
for(const returning of [false,true]){
 const panel=new Element(),dialog=new Element(),document=new EventTarget(),spoken=[];
 document.createElement=k=>new Element(k);
 const speech={supported:true,enabled:false,set(v){this.enabled=v},speak(...cue){if(this.enabled)spoken.push(cue)},stop(){}};
 const context=vm.createContext({document,dialog,$:()=>panel,returning,effects:{setWind(){}},prefs:{effectsLevel:80,effects:false},adjustWind(){},quiet(){},center(){},speech});
 vm.runInContext(script,context);
 const click=name=>panel.children[2].children.find(b=>b.textContent===name).onclick();
 if(!returning){
  assert(dialog.open);assert(!panel.children[0].src);
  click('Direkt spielen')
 }
 assert(!dialog.open);
 context.openIntro(true);
 const film=panel.children[0];
 assert.equal(film.src,'/letzter-orbit/art/intro.mp4');
 assert(!film.paused);assert(film.muted);assert.equal(film.volume,.8);
 click('Filmton aus');assert(!film.muted);click('Filmton an');assert(film.muted);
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
