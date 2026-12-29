'use strict';
// Browser speech is independent of the Web Audio effects and of saved progress.
const speech=(()=>{
 const button=$('voice');
 const synth=window.speechSynthesis;
 const supported=!!synth&&typeof window.SpeechSynthesisUtterance==='function';
 let enabled=supported&&prefs.voice,current=null,voices=[];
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
  stop();enabled=supported&&value;
  if(enabled&&!prefs.voiceLevel)preferences.set('voiceLevel',60);
  preferences.set('voice',enabled);paint()
 }
 function stop(){
  if(!current)return;
  current=null;effects.duck(false);synth.cancel()
 }
 function fail(){
  current=null;effects.duck(false);set(false);
  const message='Sprachausgabe nicht verfügbar. Prüfe die deutsche Stimme in den Spracheinstellungen deines Geräts.';
  if(dialog.open){
   const note=document.createElement('p');note.textContent=message;$('content').append(note)
  }else if($('speech').hidden||$('speech').textContent.includes('Sprachausgabe aktiviert'))say(message,true)
 }
 function sentences(text){
  const spoken=text.replaceAll('KEPLER','Kepler').replaceAll('Kharon IV','Kharon vier')
   .replace(/Kapsel 0(\d)/g,'Kapsel null $1').replaceAll('MHz','Megahertz')
   .replaceAll('%',' Prozent').replace(/[|·]/g,' ').replace(/[„“]/g,'');
  return spoken.match(/[^.!?…]+[.!?…]*/g)?.map(x=>x.trim()).filter(Boolean)||[]
 }
 function speak(text,role='suit'){
  stop();
  if(!enabled||!prefs.voiceLevel)return;
  const lines=Array.isArray(text)?text:[[role,text]];
  const chunks=lines.flatMap(([part,line])=>sentences(line).map(sentence=>[part,sentence]));
  function next(){
   if(!chunks.length){current=null;effects.duck(false);return}
   try{
    refresh();
    const [speaker,sentence]=chunks.shift();
    const u=new window.SpeechSynthesisUtterance(sentence);
    const index={suit:0,ari:1,radio:2,enna:3}[speaker];
    const voice=voices[index]||(speaker==='enna'?voices[1]:null)||voices[0];
    if(voice)u.voice=voice;
    u.volume=prefs.voiceLevel/100;
    u.lang=voice?.lang||'de-DE';
    u.pitch={ari:1.16,radio:1.04,enna:1.08,suit:.93}[speaker]??1;
    u.rate=speaker==='ari'?1.03:.96;
    current=u;
    u.onend=()=>{if(current===u)next()};
    u.onerror=e=>{
     if(current!==u)return;
     current=null;effects.duck(false);
     if(!['canceled','interrupted'].includes(e.error))fail()
    };
    synth.speak(u)
   }catch{fail()}
  }
  effects.duck(true);next()
 }
 if(supported){
  refresh();
  synth.addEventListener?.('voiceschanged',refresh);
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 }
 button.onclick=()=>{
  if(!supported){fail();return}
  set(!enabled);
  if(enabled)say('Sprachausgabe aktiviert. Hörst du mich?',true);
  else say('Sprachausgabe aus.',true)
 };
 paint();
 return {speak,stop,set,supported,get enabled(){return enabled},get speaking(){return !!current}}
})();
