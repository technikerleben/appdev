'use strict';
// Test the actual menu against instrumented Web Audio and browser speech.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const store={'letzter-orbit.speech':'on'},track={},spoken=[],gains=[],stops=[];
class Node{
 constructor(){this.children=[]}
 setAttribute(k,v){this[k]=v}
 append(child){this.children.push(child)}
 replaceChildren(){this.children=[]}
 showModal(){this.open=true}
 close(){this.open=false}
 connect(next){return next}
}
class AudioContext{
 state='running';currentTime=1;sampleRate=48000;
 createBuffer(_,n){return {getChannelData:()=>new Float32Array(n)}}
 createBufferSource(){return Object.assign(new Node(),{start(){},stop(t){stops.push(t)}})}
 createBiquadFilter(){return Object.assign(new Node(),{frequency:{setTargetAtTime(){}}})}
 createGain(){
  const gain={setTargetAtTime(v){this.level=v},setValueAtTime(){},exponentialRampToValueAtTime(){}};
  gains.push(gain);return Object.assign(new Node(),{gain})
 }
 createOscillator(){return Object.assign(new Node(),{frequency:{setTargetAtTime(){}},start(){},stop(t){stops.push(t)}})}
 async suspend(){this.state='suspended'}
 async resume(){this.state='running'}
}
function open(supported=true){
 const doc={sound:new Node(),voice:new Node(),speech:new Node(),dialog:new Node(),content:new Node()};
 const context=vm.createContext({
  localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},
  document:{querySelectorAll:s=>s==='audio[data-music]'?[track]:[],createElement:()=>new Node(),addEventListener(){}},
  window:{AudioContext,addEventListener(){},SpeechSynthesisUtterance:class {},speechSynthesis:supported?{getVoices:()=>[],speak:line=>spoken.push(line),cancel(){}}:null},
  $:k=>doc[k],dialog:doc.dialog,icon:()=>'',say(){}
 });
 for(const script of ['klang.js','settings.js','voice.js'])vm.runInContext(fs.readFileSync(script,'utf8'),context);
 doc.engine=()=>vm.runInContext('effects.ignition()',context);
 context.openBoard('Test','',[],()=>{});
 const channels=doc.content.children[1].children.filter(b=>b.className==='channel');
 return Object.assign(Object.fromEntries(channels.map(({children:[label,button,slider]})=>[label.textContent,{
  button,slider,engine:doc.engine,toggle:()=>button.onclick(),level(n){slider.value=n;slider.oninput();slider.onchange()}
 }])),{run:code=>vm.runInContext(code,context)})
}
let {Geräusche:fx,Musik:music,Sprachausgabe:voice}=open();
assert.equal(voice.button.textContent,'An');
fx.toggle();fx.level(27);music.level(64);voice.level(38);
assert.equal(spoken.at(-1).volume,.38);assert.equal(track.volume,.64);assert.equal(gains[0].value,.27);
music.toggle();assert(track.muted);assert.equal(gains[0].value,.27);
const first=gains.length,engine=fx.engine();
engine.update(.3);assert(gains[first].level>0);
engine.update(.9);assert.equal(gains[first].level,0);
const previous=stops.length;engine.stop();assert.equal(stops.length,previous+2);
fx.toggle();assert.equal(gains[0].value,0);assert(!fx.engine());
voice.toggle();const n=spoken.length;voice.level(77);assert.equal(spoken.length,n);
const reload=open();assert(track.muted&&track.volume===.64);
assert.equal(reload.Geräusche.slider.value,27);
assert.equal(reload.Sprachausgabe.button.textContent,'Aus');
reload.Sprachausgabe.toggle();assert.equal(spoken.at(-1).volume,.77);
assert(open(false).Sprachausgabe.slider.disabled);
// The first start stores one answer for room audio and music. Voices keep their own switch.
for(const on of [true,false]){
 delete store['letzter-orbit.options.v1'];store['letzter-orbit.speech']='on';
 let page=open();assert(!page.run('prefs.soundChosen'));
 page.run('chooseSound('+on+')');page=open();
 assert.equal(page.run('prefs.effects&&prefs.music'),on);assert.equal(page.run('prefs.effects||prefs.music'),on);
 assert(page.run('prefs.soundChosen&&prefs.voice'));
}
// Options from an earlier version already are a choice. Hints alone are not.
store['letzter-orbit.options.v1']=JSON.stringify({effects:false,music:true});
assert(open().run('prefs.soundChosen&&prefs.music&&!prefs.effects'));
delete store['letzter-orbit.options.v1'];open().run("preferences.set('hints',false)");
assert(open().run('!prefs.soundChosen&&!prefs.hints'));
console.log('Audio: independent channels, mute, speech preview, browser support, migration and reload OK');
