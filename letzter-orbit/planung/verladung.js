'use strict';
// Eigenständige Regieprobe. Keine Spielstände oder Skripte des Spiels laden.
const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'),probe=createLoadingArt('../art/'),lines=probe.lines;
let route='A',pos=0,playing=false,then=0,audio=null,sound=false;
function tickSound(start,end){
 if(!audio||!sound)return;
 const events=route==='A'?[2.84,5.55,10.28,11.02,12.48]:[5.88,7.02,8.35,9.74,12.48];
 for(const time of events){
  if(start>=time||time>end)continue;
  const hiss=time===2.84, wheeling=time===7.02;
  const source=hiss?audio.createBufferSource():audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
  const duration=hiss?.74:wheeling?.23:.15;
  if(hiss){
   const b=audio.createBuffer(1,Math.floor(audio.sampleRate*duration),audio.sampleRate);
   const v=b.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=Math.random()-.5;source.buffer=b
  }else{
   source.type=wheeling?'sine':'triangle';source.frequency.value=wheeling?820:184;
   source.frequency.exponentialRampToValueAtTime(wheeling?1310:54,now+duration)
  }
  gain.gain.value=.0001;gain.gain.exponentialRampToValueAtTime(wheeling?.028:.15,now+.009);
  gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
  source.connect(gain).connect(audio.destination);source.start();source.stop(now+duration)
 }
}
function show(t){
 pos=Math.max(0,Math.min(14,t));probe.paint(canvas,'film',pos,route==='A');
 const [,role,text]=lines[route].filter(([at])=>at<=pos).at(-1);
 const label=role?role+'  ·  '+text:'['+text+']';
 if($('line').textContent!==label)$('line').textContent=label;
 $('time').value=pos;$('clock').value=pos.toFixed(1).replace('.',',')+' s'
}
function stop(){playing=false;cancelAnimationFrame(then);$('play').textContent='Abspielen'}
function choose(key){
 stop();route=key;for(const id of ['a','b'])$(id).setAttribute('aria-pressed',String(key===id.toUpperCase()));show(0)
}
async function start(){
 await probe.load();
 $('a').onclick=()=>choose('A');$('b').onclick=()=>choose('B');
 $('play').disabled=false;
 $('time').oninput=e=>{stop();show(+e.target.value)};
 $('next').onclick=()=>{stop();show(lines[route].find(([t])=>t>pos+.005)?.[0]??0)};
 $('sound').onclick=()=>{
  if(!audio)audio=new AudioContext();sound=!sound;
  if(sound)audio.resume();else audio.suspend();
  $('sound').textContent=sound?'Ton an':'Ton aus';$('sound').setAttribute('aria-pressed',String(sound))
 };
 $('play').onclick=()=>{
  if(playing)return stop();
  if(pos===14)show(0);
  playing=true;$('play').textContent='Pause';
  const zero=performance.now()-1000*pos;
  function step(now){
   const t=(now-zero)/1000;tickSound(pos,t);show(t);
   if(t>=14)stop();else then=requestAnimationFrame(step)
  }
  then=requestAnimationFrame(step)
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 choose('A')
}
start().catch(e=>{$('line').textContent='Bitte über einen lokalen Webserver öffnen. Die Bilder konnten nicht geladen werden.';console.error(e)});
