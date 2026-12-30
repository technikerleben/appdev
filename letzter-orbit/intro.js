'use strict';
// The existing modal pauses movement and the game clock during playback.
function openIntro(replay=false){
 quiet();
 const panel=$('content');
 panel.replaceChildren();
 dialog.className='cinema';
 dialog.setAttribute('aria-label','Kepler 03 – Intro');
 const video=document.createElement('video');
 video.playsInline=true;video.muted=!prefs.effects||!prefs.effectsLevel;
 video.volume=(prefs.effectsLevel||60)/100;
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
  if(index<0||index>=cues.length||video.seeking||video.paused||index===lastCue)return;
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
  dialog.removeEventListener('cancel',cancel);
  dialog.removeAttribute('aria-label');
  if(dialog.open)dialog.close();
  dialog.className='';
  panel.replaceChildren();
  roomSound();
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
 let play,mute,skip;
 function offer(){
  bar.replaceChildren();
  play=button('Intro ansehen',playFilm);
  mute=button('',()=>{video.muted=!video.muted;paintMute()});
  function paintMute(){
   mute.textContent=video.muted?'Film laut':'Film stumm'
  }
  paintMute();
  if(speech.supported){
   const voice=button('',()=>{
    speech.stop();speech.set(!speech.enabled);paint();
    if(speech.enabled){lastCue=-1;sync()}
   });
   function paint(){voice.textContent=speech.enabled?'Stimmen an':'Stimmen aus';voice.setAttribute('aria-pressed',speech.enabled)}
   paint()
  }
  if(!replay){
   settingsButton();
   if(typeof oneTrip!=='undefined')for(const entry of oneTrip.switchOption())button(...entry).className='version'
  }
  skip=button(replay?'Zurück':typeof singleTrip!=='undefined'&&singleTrip?'Ein Flug reicht starten':'Direkt spielen',finish);
  if(!replay&&typeof singleTrip!=='undefined'&&singleTrip)skip.className='version launchTrip';
 }
 function settingsButton(){
  button('Ton & Tipps',()=>{
   finish();
   openBoard('Kepler 03','',[],()=>{show=false;refreshPoints()},'Zum Intro',()=>openIntro())
  })
 }
 // Without an earlier choice, nobody can know that the game has room audio.
 function choose(on){
  chooseSound(on);
  video.muted=!on;video.volume=(prefs.effectsLevel||60)/100;
  message.hidden=true;
  dialog.className='cinema';
  offer();play.focus()
 }
 const asking=!replay&&!prefs.soundChosen;
 if(asking){
  message.textContent='Spielton: Film, Raumgeräusche, Schritte und Musik. Stimmen sind extra.';
  message.hidden=false;
  dialog.className='cinema asking';
  button('Mit Spielton',()=>choose(true));
  button('Leise spielen',()=>choose(false));
  settingsButton()
 }else offer();
 video.onplaying=()=>{play.textContent='Pause';sync()};
 video.onpause=()=>{if(started)play.textContent='Weiter';speech.stop()};
 video.onerror=fail;
 video.ontimeupdate=sync;
 video.onended=finish;
 // Leaving the question open means silence, exactly what the speaker icon shows.
 function cancel(){if(!replay&&!prefs.soundChosen)chooseSound(false);finish()}
 dialog.addEventListener('cancel',cancel);
 document.addEventListener('visibilitychange',background);
 effects.scene('');
 if(!dialog.open)dialog.showModal();
 if(replay)playFilm()
}
if(!returning)openIntro();
