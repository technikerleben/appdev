'use strict';
// Browser speech is independent of the Web Audio effects and of saved progress.
const speech=(()=>{
 const key='letzter-orbit.speech',button=$('voice');
 const synth=window.speechSynthesis;
 const supported=!!synth&&typeof window.SpeechSynthesisUtterance==='function';
 let enabled=false,current=null,voices=[];
 try{enabled=supported&&localStorage.getItem(key)==='on'}catch{}
 function refresh(){
  voices=synth.getVoices().filter(v=>/^de([-_]|$)/i.test(v.lang));
  const score=v=>8*Number(!!v.localService)+4*Number(/^de[-_]DE$/i.test(v.lang))+Number(!!v.default);
  voices.sort((a,b)=>score(b)-score(a))
 }
 function paint(){
  button.setAttribute('aria-pressed',enabled);
  button.title=enabled?'Sprachausgabe ausschalten':'Sprachausgabe einschalten';
  button.setAttribute('aria-label',button.title)
 }
 function set(value){
  enabled=value;paint();
  try{localStorage.setItem(key,value?'on':'off')}catch{}
 }
 function stop(){
  if(!current)return;
  current=null;synth.cancel()
 }
 function fail(){
  current=null;set(false);
  const message='Sprachausgabe nicht verfügbar. Prüfe die deutsche Stimme in den Spracheinstellungen deines Geräts.';
  if(dialog.open){
   const note=document.createElement('p');note.textContent=message;$('content').append(note)
  }else if($('speech').hidden||$('speech').textContent.includes('Sprachausgabe aktiviert'))say(message,true)
 }
 function speak(text,role='suit'){
  stop();
  if(!enabled)return;
  const spoken=text.replaceAll('KEPLER','Kepler').replaceAll('Kharon IV','Kharon vier')
   .replace(/Kapsel 0(\d)/g,'Kapsel null $1').replaceAll('MHz','Megahertz')
   .replaceAll('%',' Prozent').replace(/[|·]/g,' ').replace(/[„“]/g,'');
  const chunks=spoken.match(/[^.!?…]+[.!?…]*/g)?.map(x=>x.trim()).filter(Boolean)||[];
  function next(){
   if(!chunks.length){current=null;return}
   try{
    refresh();
    const u=new window.SpeechSynthesisUtterance(chunks.shift());
    const index={suit:0,ari:1,radio:2}[role];
    const voice=voices[index]||voices[0];
    if(voice)u.voice=voice;
    u.lang=voice?.lang||'de-DE';
    u.pitch=role==='ari'?1.16:role==='radio'?1.04:.93;
    u.rate=role==='ari'?1.03:.96;
    current=u;
    u.onend=()=>{if(current===u)next()};
    u.onerror=e=>{
     if(current!==u)return;
     current=null;
     if(!['canceled','interrupted'].includes(e.error))fail()
    };
    synth.speak(u)
   }catch{fail()}
  }
  next()
 }
 if(supported){
  refresh();
  synth.addEventListener?.('voiceschanged',refresh);
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 }
 button.onclick=()=>{
  if(!supported){fail();return}
  stop();set(!enabled);
  if(enabled)say('Sprachausgabe aktiviert. Hörst du mich?',true);
  else say('Sprachausgabe aus.',true)
 };
 paint();
 return {speak,stop}
})();
