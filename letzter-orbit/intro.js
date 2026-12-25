'use strict';
// The existing modal pauses movement and the game clock during playback.
function openIntro(replay=false){
 quiet();
 const panel=$('content');
 panel.replaceChildren();
 dialog.className='cinema';
 dialog.setAttribute('aria-label','Kepler 03 – Intro');
 const video=document.createElement('video');
 video.playsInline=true;
 video.preload='none';
 video.poster='/letzter-orbit/art/titel.webp';
 video.setAttribute('aria-label','Kepler 03 – Die Notlandung');
 const bar=document.createElement('div');
 const message=document.createElement('p');
 message.hidden=true;
 message.setAttribute('role','status');
 panel.append(video,message,bar);
 const button=(name,action)=>{
  const b=document.createElement('button');
  b.type='button';b.textContent=name;b.onclick=action;bar.append(b);
  return b
 };
 let started=false,closed=false,lastCue=-1;
 const cues=[['Guten Morgen.','ari'],['Ist es das?','suit'],['Nein.','ari']];
 function sync(){
  const index=Math.floor((video.currentTime-60)/2);
  if(index<0||index>=cues.length||video.seeking||video.paused||video.muted||index===lastCue)return;
  lastCue=index;
  speech.speak(...cues[index])
 }
 function finish(){
  if(closed)return;
  closed=true;
  speech.stop();
  video.pause();
  video.onerror=null;
  video.removeAttribute('src');video.load();
  document.removeEventListener('visibilitychange',background);
  dialog.removeEventListener('cancel',finish);
  dialog.removeAttribute('aria-label');
  if(dialog.open)dialog.close();
  dialog.className='';
  panel.replaceChildren();
  if(wind)adjustWind();
  center()
 }
 function fail(){
  if(closed)return;
  message.textContent='Das Intro konnte nicht geladen werden. Du kannst direkt weiterspielen.';
  message.hidden=false;
  play.textContent='Erneut versuchen';
  started=false
 }
 function playFilm(){
  if(!video.paused){video.pause();return}
  if(!started){
   started=true;
   video.src='/letzter-orbit/art/intro.mp4';
   skip.textContent='Überspringen';
   message.hidden=true;
   play.textContent='Lädt …'
  }
  video.play().catch(err=>{if(err.name!=='AbortError')fail()})
 }
 function background(){if(document.hidden)video.pause()}
 const play=button('Intro ansehen',playFilm);
 const mute=button('Ton an',()=>{
  video.muted=!video.muted;
  mute.textContent=video.muted?'Ton aus':'Ton an';
  if(video.muted)speech.stop();
  else sync()
 });
 if(speech.supported){
  const voice=button('',()=>{
   speech.stop();speech.set(!speech.enabled);paint();
   if(speech.enabled){lastCue=-1;sync()}
  });
  function paint(){voice.textContent=speech.enabled?'Stimmen an':'Stimmen aus';voice.setAttribute('aria-pressed',speech.enabled)}
  paint()
 }
 const skip=button(replay?'Zurück':'Direkt spielen',finish);
 video.onplaying=()=>{play.textContent='Pause';sync()};
 video.onpause=()=>{if(started)play.textContent='Weiter';speech.stop()};
 video.onerror=fail;
 video.ontimeupdate=sync;
 video.onended=finish;
 dialog.addEventListener('cancel',finish);
 document.addEventListener('visibilitychange',background);
 if(wind)wind.gain.setTargetAtTime(0,ac.currentTime,.05);
 if(!dialog.open)dialog.showModal();
 if(replay)playFilm()
}
if(!returning)openIntro();
