'use strict';
// Bed, level, playback speed, wind. A softer version of the same machinery
// carries through neighbouring rooms. The window in orbit is almost silent.
const soundRooms={
 land:[null,0,1,.14],ridge:[null,0,1,.22],
 pod:['kapsel',.55,1],canyon:['schlucht',.48,1,.055],bridge:['schlucht',.30,.93,.17],
 hangar:['hangar',.59,1],lock:['kapsel',.33,.84],hall:['hangar',.34,1.1],
 med:['station',.43,1],engine:['kapsel',.63,.73],pit:['kapsel',.33,1.15],
 orbit:['kapsel',.13,1.12],bay:['hangar',.34,1.14],helm:['kapsel',.24,1.18]
};
function createSoundscape(ac,master){
 const memory=new Map();
 const beds=ac.createGain(),music=ac.createGain();
 beds.connect(master);music.connect(ac.destination);
 let room='',speaking=false,track=null,bed=null,request=0,scene=0;
 function load(name){
  if(typeof fetch!=='function')return null;
  if(!memory.has(name)){
   const pending=fetch('/letzter-orbit/klang/'+name+'.mp3')
    .then(r=>{if(!r.ok)throw Error('Missing audio');return r.arrayBuffer()})
    .then(raw=>ac.decodeAudioData(raw))
    .catch(()=>{memory.delete(name);return null});
   memory.set(name,pending)
  }
  return memory.get(name)
 }
 function gain(node,value,time){
  node.gain.setTargetAtTime(value,ac.currentTime,time)
 }
 function levels(){
  gain(beds,speaking?.28:1,speaking?.04:.28);
  gain(music,prefs.music?prefs.musicLevel/100*(speaking?.21:1):0,speaking?.035:.18)
 }
 function start(buffer,out,amount,rate,loop){
  const source=ac.createBufferSource(),volume=ac.createGain();
  source.buffer=buffer;source.loop=loop;source.playbackRate.value=rate;
  volume.gain.value=0;source.connect(volume).connect(out);
  gain(volume,amount,loop?.27:.04);source.start();
  return {source,volume}
 }
 function fade(active,time){
  if(!active)return;
  gain(active.volume,0,time);
  active.source.stop(ac.currentTime+time*6)
 }
 async function move(next){
  if(next===room)return;
  const ticket=++scene;
  room=next;
  const [name,amount,rate]=soundRooms[next]||[];
  if(bed&&bed.name===name){
   gain(bed.volume,amount,.26);bed.source.playbackRate.setTargetAtTime(rate,ac.currentTime,.25);return
  }
  fade(bed,.21);bed=null;
  if(!name)return;
  const data=await load(name);
  if(ticket!==scene)return;
  if(!data){room='';return}
  bed={...start(data,beds,amount,rate,true),name}
 }
 function silence(){
  request++;fade(track,.06);track=null
 }
 async function cue(name,preview=false){
  silence();
  if(!prefs.music||!prefs.musicLevel)return;
  const ticket=request;
  const data=await load(name);
  if(ticket!==request||!data)return;
  const clip=start(data,music,1,1,false);
  track=clip;
  clip.source.onended=()=>{if(track===clip)track=null};
  if(preview){
   clip.volume.gain.setTargetAtTime(0,ac.currentTime+3.6,.18);
   clip.source.stop(ac.currentTime+4.6)
  }
 }
 function update(next,voice){
  speaking=voice;levels();
  if(!prefs.music||!prefs.musicLevel)silence();
  move(prefs.effects&&prefs.effectsLevel?next:'')
 }
 // Short bursts with a different contact surface, synchronized to the feet.
 let noise;
 function step(){
  if(!prefs.effects||!prefs.effectsLevel||!room)return;
  if(!noise){
   noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.18),ac.sampleRate);
   const samples=noise.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  }
  const rock=['land','ridge','canyon'].includes(room),grate=room==='bridge'||room==='hangar';
  const sound=ac.createBufferSource(),filter=ac.createBiquadFilter(),vol=ac.createGain();
  sound.buffer=noise;filter.type='bandpass';filter.frequency.value=(rock?1250:grate?620:285)*(.88+Math.random()*.24);
  filter.Q.value=rock?.65:grate?4:1.6;
  sound.connect(filter).connect(vol).connect(master);
  const t=ac.currentTime;
  vol.gain.setValueAtTime(.0001,t);
  vol.gain.linearRampToValueAtTime(rock?.11:grate?.23:.13,t+.009);
  vol.gain.exponentialRampToValueAtTime(.0001,t+(rock||grate?.175:.09));
  sound.start()
 }
 return {update,cue,silence,step}
}
