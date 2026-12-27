'use strict';
// Exercise the real asset loader and mixer with delayed, reversed HTTP responses.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const requests=[],sources=[],gains=[],spoken=[],events={};
const param=()=>({value:0,setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
class Node{
 constructor(){this.gain=param();this.playbackRate=param();this.frequency=param();this.Q=param();this.children=[]}
 connect(out){this.out=out;return out}
 setAttribute(k,v){this[k]=v}
 append(...list){this.children.push(...list)}
 start(){this.started=true}
 stop(){this.stopped=true}
}
let ac;
class AudioContext{
 constructor(){this.destination=new Node();this.currentTime=2;this.sampleRate=44100;this.state='running';ac=this}
 createGain(){const g=new Node();gains.push(g);return g}
 createBufferSource(){const n=new Node();sources.push(n);return n}
 createOscillator(){return new Node()}
 createBiquadFilter(){return new Node()}
 createBuffer(ch,n){return {getChannelData:()=>new Float32Array(n)}}
 decodeAudioData(data){return Promise.resolve(data)}
 async suspend(){this.state='suspended'}
 async resume(){this.state='running'}
}
const doc={voice:new Node(),sound:new Node(),speech:new Node(),content:new Node()};
const context=vm.createContext({
 window:{AudioContext,addEventListener(){},SpeechSynthesisUtterance:class {},speechSynthesis:{speak:u=>spoken.push(u),cancel(){},getVoices:()=>[]}},
 document:{querySelectorAll:()=>[],addEventListener:(name,fn)=>(events[name]??=[]).push(fn)},
 localStorage:{getItem(){return null},setItem(){}},
 fetch:url=>new Promise(resolve=>requests.push({url,send(ok=true){resolve({ok,arrayBuffer:()=>url})}})),
 $:key=>doc[key],icon:()=>'',dialog:{},say(){}
});
for(const file of ['klang.js','settings.js','voice.js'])vm.runInContext(fs.readFileSync(file,'utf8'),context);
const run=code=>vm.runInContext(code,context);
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const live=()=>sources.filter(s=>s.started&&!s.stopped&&typeof s.buffer==='string');
async function check(){
 run("effects.scene('pod')");
 assert(!ac);run('effects.set(true)');assert.equal(requests.length,1);
 run("effects.scene('canyon')");requests[1].send();await tick();
 requests[0].send();await tick();assert.equal(live().length,1);
 const stream=live()[0];assert(stream.buffer.endsWith('schlucht.mp3')&&stream.loop);
 run("effects.scene('bridge')");assert.equal(live()[0],stream);assert.equal(stream.playbackRate.value,.93);
 run("effects.scene('med')");assert(stream.stopped);
 requests[2].send(false);await tick();assert.equal(live().length,0);
 run("effects.scene('hangar');effects.step()");requests[3].send();await tick();
 assert(live()[0].buffer.endsWith('hangar.mp3'));
 run("effects.cue('spur');effects.stopMusic()");requests[4].send();await tick();
 assert.equal(live().length,1);
 run("effects.cue('spur')");await tick();assert.equal(live().length,2);
 const [fx,beds,score]=gains;assert.equal(score.gain.value,.45);
 run("speech.set(true);speech.speak('Eins. Zwei.')");assert(beds.gain.value<.4&&score.gain.value<.12);
 spoken.at(-1).onend();assert(beds.gain.value<.4);
 spoken.at(-1).onend();assert.equal(beds.gain.value,1);
 run("speech.speak('Test.');speech.stop()");assert.equal(score.gain.value,.45);
 run("speech.speak('Abbruch.');");spoken.at(-1).onerror({error:'interrupted'});assert.equal(beds.gain.value,1);
 run('effects.set(false)');assert.equal(fx.gain.value,0);assert.equal(live().length,1);
 assert(!live()[0].loop&&live()[0].buffer.endsWith('spur.mp3'));
 context.document.hidden=true;events.visibilitychange.forEach(handler=>handler());assert.equal(ac.state,'suspended');
 context.document.hidden=false;events.visibilitychange.forEach(handler=>handler());assert.equal(ac.state,'running');
 run("effects.scene('')");assert.equal(live().length,0);
 run("effects.scene('med');effects.set(true)");requests[5].send();await tick();
 assert(live()[0].buffer.endsWith('station.mp3'));
 run("effects.cue('heim');preferences.set('music',false);effects.update()");
 requests[6].send();await tick();assert.equal(live().length,1);
 run("effects.scene('pod')");await tick();assert(live()[0].buffer.endsWith('kapsel.mp3'));
 assert.equal(requests.length,7);
 for(const {url} of requests)assert(fs.statSync(url.replace('/letzter-orbit/','')).size>10000);
 console.log('Room audio: gestures, races, reuse, missing MP3, ducking, mute, pause, skip and real asset paths OK')
}
check().catch(err=>{console.error(err);process.exitCode=1})
