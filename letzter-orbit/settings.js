'use strict';
// Preferences belong to this browser, independent of both campaign checkpoints.
const preferences=(()=>{
 const key='letzter-orbit.options.v1';
 const values={hints:true,effects:false,music:true,voice:false,effectsLevel:80,musicLevel:45,voiceLevel:100};
 let saved=true;
 try{
  values.voice=localStorage.getItem('letzter-orbit.speech')==='on';
  const data=JSON.parse(localStorage.getItem(key)||'{}');
  for(const name of Object.keys(values)){
   const v=data?.[name];
   if(typeof values[name]==='boolean'?typeof v==='boolean':Number.isInteger(v)&&v>=0&&v<=100)values[name]=v
  }
 }catch{saved=false}
 function set(name,value){
  values[name]=value;
  try{localStorage.setItem(key,JSON.stringify(values));saved=true}catch{saved=false}
  if(name==='music'||name==='musicLevel')syncMusic()
 }
 function syncMusic(){
  // Future soundtrack elements opt in without affecting video or synthesized speech.
  for(const track of document.querySelectorAll('audio[data-music]')){
   track.volume=values.musicLevel/100;track.muted=!values.music
  }
 }
 syncMusic();
 return {values,set,syncMusic,get saved(){return saved}}
})();
const prefs=preferences.values;

// A single effects bus per page, including ambient wind on the surface.
// Restoring "on" waits for a user gesture on the new page.
const effects=(()=>{
 let ac,master,wind,ambience=0;
 function paint(){
  const button=$('sound');
  button.innerHTML=icon(prefs.effects?'sound':'mute');
  button.setAttribute('aria-pressed',prefs.effects);
  button.title=prefs.effects?'Geräusche ausschalten':'Geräusche einschalten';
  button.setAttribute('aria-label',button.title)
 }
 function update(){
  if(master)master.gain.value=prefs.effects?prefs.effectsLevel/100:0;
  paint()
 }
 function setWind(level){
  ambience=level;
  if(!ac)return;
  if(!wind&&level){
   const buffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),samples=buffer.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   const source=ac.createBufferSource(),filter=ac.createBiquadFilter();
   filter.frequency.value=300;source.buffer=buffer;source.loop=true;wind=ac.createGain();wind.gain.value=0;
   source.connect(filter).connect(wind).connect(master);source.start()
  }
  if(wind)wind.gain.setTargetAtTime(level,ac.currentTime,level ? .25 : .05)
 }
 function activate(){
  if(!prefs.effects)return;
  try{
   if(!ac){
    const Context=window.AudioContext||window.webkitAudioContext;
    ac=new Context();master=ac.createGain();master.connect(ac.destination);update();setWind(ambience)
   }
   if(ac.state!=='running')ac.resume().catch(()=>{});
  }catch{preferences.set('effects',false);update()}
 }
 function tone(hz=430,duration=.08,volume=.03){
  if(!prefs.effects||!ac||!master||!prefs.effectsLevel)return;
  const start=ac.currentTime,o=ac.createOscillator(),gain=ac.createGain();
  o.frequency.value=hz;o.type='sine';o.connect(gain).connect(master);
  gain.gain.setValueAtTime(volume,start);gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
  o.start();o.stop(start+duration)
 }
 // A single, non-musical engine roar. Its envelope follows the same clock
 // as the cockpit, so skipping or pausing the flight cuts the thrust too.
 function ignition(){
  if(!prefs.effects||!ac||!master||!prefs.effectsLevel)return;
  const noise=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
  const buffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
  const channel=buffer.getChannelData(0);
  for(let i=0;i<channel.length;i++)channel[i]=2*Math.random()-1;
  noise.buffer=buffer;noise.loop=true;filter.type='lowpass';filter.frequency.value=94;
  const motor=ac.createOscillator(),rumble=ac.createGain();
  motor.type='triangle';motor.frequency.value=36;rumble.gain.value=.14;gain.gain.value=0;
  motor.connect(rumble).connect(gain);noise.connect(filter).connect(gain).connect(master);
  noise.start();motor.start();
  return {
   update(u){
    const burn=Math.min(1,u*7,Math.max(0,(.88-u)*4)),time=ac.currentTime;
    gain.gain.setTargetAtTime(burn*(.49+.04*Math.sin(174*u)),time,.05);
    filter.frequency.setTargetAtTime(90+burn*(155+470*u),time,.08);
    motor.frequency.setTargetAtTime(36+46*burn+u*30,time,.08)
   },
   stop(){
    gain.gain.setTargetAtTime(0,ac.currentTime,.018);
    noise.stop(ac.currentTime+.12);motor.stop(ac.currentTime+.12)
   }
  }
 }
 function set(on){
  if(on&&!prefs.effectsLevel)preferences.set('effectsLevel',60);
  preferences.set('effects',on);update();
  if(on){activate();tone(660)}else if(ac)ac.suspend().catch(()=>{})
 }
 for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,activate,true);
 $('sound').onclick=()=>{set(!prefs.effects);if(!ac)say('Geräusche sind hier nicht verfügbar.')};
 paint();
 return {set,setWind,tone,update,ignition}
})();

function openBoard(title,info,actions,refresh,back='Weiterspielen',onBack=null){
 speech.stop();$('speech').hidden=true;
 const content=$('content'),previousCancel=dialog.oncancel;
 content.replaceChildren();dialog.className='board';
 function add(parent,tag,cls,text){
  const node=document.createElement(tag);node.className=cls;
  if(text!==undefined)node.textContent=text;
  parent.append(node);return node
 }
 function action(label,fn,cls=''){
  const b=add(content,'button',cls,label);
  b.onclick=()=>{dialog.oncancel=previousCancel;speech.stop();dialog.close();fn?.()};
  return b
 }
 const head=add(content,'div','boardHead');
 add(head,'h2','','Bordmenü');add(head,'span','',title);
 const panel=add(content,'section','options');
 const note=add(panel,'p','prefsNote');
 note.setAttribute('role','status');
 function feedback(msg=''){
  note.textContent=msg||(!preferences.saved?'Einstellungen gelten nur bis zum Neuladen.':'');
  note.hidden=!note.textContent
 }
 feedback();
 const hintRow=add(panel,'div','hintRow');
 const hintButton=add(hintRow,'button','switch');
 hintButton.setAttribute('role','switch');hintButton.setAttribute('aria-label','Tipps');
 const desc=add(hintRow,'p','');
 function showMode(){
  hintButton.setAttribute('aria-checked',prefs.hints);
  hintButton.textContent=prefs.hints?'Mit Tipps':'Ohne Tipps';
  desc.textContent=prefs.hints?'ARI gibt auf Wunsch Hinweise. „Ziele“ zeigt anklickbare Stellen.':'Du löst die Rätsel selbst. ARI bleibt Teil der Geschichte. Die Zielanzeige ist aus.'
 }
 hintButton.onclick=()=>{preferences.set('hints',!prefs.hints);refresh();showMode();feedback()};
 showMode();
 for(const [id,name] of [['effects','Geräusche'],['music','Musik'],['voice','Sprachausgabe']]){
  const row=add(panel,'div','channel');
  const label=add(row,'label','',name);
  const mute=add(row,'button','switch'),slider=add(row,'input',''),value=add(row,'span','level');
  label.htmlFor=slider.id=id+'Level';
  mute.setAttribute('role','switch');mute.setAttribute('aria-label',name);
  slider.type='range';slider.min=0;slider.max=100;slider.step=1;
  slider.setAttribute('aria-label',name+' – Lautstärke');
  const unavailable=id==='voice'&&!speech.supported;
  function paint(){
   const on=prefs[id]&&!unavailable,level=prefs[id+'Level'];
   mute.disabled=slider.disabled=unavailable;
   mute.setAttribute('aria-checked',on);
   mute.textContent=on?'An':'Aus';slider.value=level;value.textContent=level+' %';
   slider.setAttribute('aria-valuetext',level+' Prozent');
  }
  function preview(){
   if(id==='voice'&&speech.enabled)speech.speak('Hier ist ARI. Hörst du mich?','ari');
   if(id==='effects')effects.tone(550,.22,.07)
  }
  mute.onclick=()=>{
   const on=!prefs[id];
   if(on&&id==='music'&&!prefs.musicLevel)preferences.set('musicLevel',60);
   if(id==='effects')effects.set(on);
   else if(id==='voice'){speech.set(on);preview()}
   else preferences.set(id,on);
   paint();feedback(on&&!prefs[id]?'Dieser Ton ist hier nicht verfügbar.':'')
  };
  slider.oninput=()=>{
   preferences.set(id+'Level',Number(slider.value));
   if(id==='effects')effects.update();
   if(id==='voice')speech.stop();
   paint();feedback()
  };
  slider.onchange=preview;
  paint();
  if(id==='music')add(panel,'small','pending','Musik kommt später. Deine Einstellung wird vorgemerkt.');
  if(unavailable)add(panel,'small','pending','Dieser Browser unterstützt keine Sprachausgabe.')
 }
 if(info)add(panel,'p','saveInfo',info);
 for(const [name,fn]of actions)action(name,fn);
 const resume=action(back,onBack,'resume');
 if(onBack)dialog.oncancel=e=>{e.preventDefault();resume.onclick()};
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0
}
