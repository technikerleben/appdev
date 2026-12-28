'use strict';
const $ = s => document.querySelector(s);
const radio = $('#radio'), power = $('#power'), dial = $('#tune'), volume = $('#vol');
const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
const label = f => (f/10).toFixed(1).replace('.',',');
const night = () => new Date().getHours() >= 22 || new Date().getHours() < 6;
const channels = [
  [874,'wechsel'],[912,'fernseite'],[950,'zweiter-mond'],[986,'nachhall'],
  [1007,'nacht'],[1031,'watt'],[1078,'ruf']
];
function band(){return channels.filter(([,id])=>id!=='nacht'||night())}
function read(key,fallback){
  try{return JSON.parse(localStorage.getItem('nf72.'+key)) ?? fallback}catch{return fallback}
}
function save(key,value){
  try{localStorage.setItem('nf72.'+key,JSON.stringify(value))}
  catch{$('#storage').textContent='Speicherung gesperrt. Notizen bleiben nur bis zum Schließen erhalten.'}
}
let f=clamp(Number(read('dial',950))||950,870,1080), level=clamp(read('level',64),0,100);
let on=false, cc=read('cc',false), answered=false, ringing=false, sweep, alertTimer;
let ac, output, tone, hiss, epoch, replyStart, first, lastBand;
const tracks={}, loads={}, failed=new Set();
function notice(message){
  $('#notice').textContent=message;
  clearTimeout(alertTimer);
  alertTimer=setTimeout(()=>$('#notice').textContent='',4500);
}
// A single audio clock keeps programs in sync even when their gain is zero.
function setup(){
  ac=new (window.AudioContext||window.webkitAudioContext)();
  output=ac.createGain();output.gain.value=0;output.connect(ac.destination);
  tone=ac.createBiquadFilter();tone.type='lowpass';tone.connect(output);
  const buffer=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate);
  const x=buffer.getChannelData(0);
  let low=0;
  for(let i=0;i<x.length;i++){
    const r=Math.random()*2-1;
    low=.96*low+.04*r;
    x[i]=.45*r+low*1.6;
  }
  const staticSource=ac.createBufferSource();
  staticSource.buffer=buffer;staticSource.loop=true;
  hiss=ac.createGain();hiss.gain.value=0;
  staticSource.connect(hiss).connect(tone);staticSource.start();
}
function clickSound(){
  const o=ac.createOscillator(), envelope=ac.createGain(), now=ac.currentTime;
  o.type='triangle';o.frequency.setValueAtTime(930,now);
  o.frequency.exponentialRampToValueAtTime(68,now+.055);
  envelope.gain.setValueAtTime(level*.002,now);
  envelope.gain.exponentialRampToValueAtTime(.00001,now+.059);
  o.connect(envelope).connect(ac.destination);o.start();o.stop(now+.065);
}
function start(id,buffer){
  const node=ac.createBufferSource(), gain=ac.createGain();
  gain.gain.value=0;node.buffer=buffer;node.loop=true;
  node.connect(gain).connect(tone);
  let origin=id==='antwort'?replyStart:epoch;
  if(id===first && !Number.isFinite(epoch)){
    epoch=ac.currentTime+.22;
    origin=epoch;
  }
  const now=ac.currentTime;
  node.start(Math.max(origin,now),Math.max(0,now-origin)%buffer.duration);
  tracks[id]={gain:gain.gain,origin,duration:buffer.duration};
}
function load(id){
  if(loads[id])return loads[id];
  loads[id]=fetch('/nebenfrequenz/audio/'+id+'.mp3')
    .then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
    .then(data=>ac.decodeAudioData(data))
    .then(buffer=>{
      failed.delete(id);
      if(id==='antwort')replyStart=ac.currentTime+.16;
      start(id,buffer);
      mix();
    }).catch(()=>{
      failed.add(id);delete loads[id];
      if(!Number.isFinite(epoch))epoch=ac.currentTime;
      mix();
    });
  return loads[id];
}
function nearest(){
  const [freq,key]=band().reduce((a,b)=>Math.abs(a[0]-f)<=Math.abs(b[0]-f)?a:b);
  return {freq,id:key==='ruf' && answered?'antwort':key,d:Math.abs(freq-f)};
}
function reception(d){return Math.exp(-Math.pow(d/5.5,1.65))}
function mix(){
  if(!ac)return;
  const now=ac.currentTime;
  const {id,d}=nearest();
  const strength=reception(d);
  output.gain.setTargetAtTime(on ? .76*(level/100)**1.35:0,now,.022);
  tone.frequency.setTargetAtTime(1150+strength*5450,now,.054);
  hiss.gain.setTargetAtTime(.009+.192*(1-strength)**1.4+(tracks[id]?0:.11),now,.032);
  const active=new Map(band().map(([n,k])=>[k==='ruf'&&answered?'antwort':k,n]));
  for(const [k,t] of Object.entries(tracks)){
    const delta=Math.abs(f-active.get(k));
    t.gain.setTargetAtTime(active.has(k)&&delta<23?reception(delta):0,now,.036);
  }
  if(on&&failed.has(id)&&d<5)notice('Empfang unterbrochen. Zum erneuten Laden aus- und einschalten.');
}
async function toggle(){
  try{
    if(!ac)setup();
    on=!on;
    if(on)await ac.resume();
    clickSound();
  }catch{on=false;notice('Audio konnte nicht starten. Bitte prüfe die Toneinstellungen.')}
  radio.classList.toggle('on',on);
  power.setAttribute('aria-pressed',String(on));
  power.setAttribute('aria-label',on?'Radio ausschalten':'Radio einschalten');
  if(on){
    mix();
    if(!first){
      first=nearest().id;
      await load(first);
    }
    await loads[first];
    for(const [,key] of channels)load(key);
    if(answered)load('antwort');
  }else{
    clearInterval(sweep);
    setTimeout(()=>{if(!on && ac)ac.suspend()},300);
  }
  mix();update();
}
power.addEventListener('click',toggle);
function update(){
  if(lastBand!==night()){lastBand=night();mix()}
  let text='',signal=0;
  if(on){
    const {id,d}=nearest(), t=tracks[id];
    signal=reception(d)*(.96+.03*Math.sin(ac.currentTime*4))+.012*Math.random();
    if(t&&d<=4){
      const seconds=(ac.currentTime-t.origin)%t.duration;
      const line=captions[id].find(([a,b])=>seconds>=a&&seconds<b);
      if(id==='watt' && line && (level>0||cc))ringing=true;
      text=line?.[2]||(id==='watt'?'[Meeresrauschen]':'');
    }else if(d>4)text='[Rauschen]';
  }
  $('#pointer').style.transform='rotate('+(-44+signal*84)+'deg)';
  $('#sub span').textContent=cc?text:'';
}
setInterval(update,115);
function setFreq(value,remember=true){
  f=clamp(Math.round(value),870,1080);
  if(remember)save('dial',f);
  if(on && Math.abs(f-1078)<=3 && ringing && !answered){
    answered=true;load('antwort');
  }
  const position=(f-870)/210;
  $('.needle').style.left=(100*position)+'%';
  dial.style.setProperty('--angle',(position*1080-90)+'deg');
  dial.setAttribute('aria-valuenow',f/10);
  dial.setAttribute('aria-valuetext',label(f)+' MHz');
  $('#freq').textContent=label(f);
  mix();update();
}
function setLevel(x){
  level=clamp(Math.round(x),0,100);
  volume.style.setProperty('--angle',(level*2.7-135)+'deg');
  volume.setAttribute('aria-valuenow',level);
  save('level',level);mix();
}
function seek(dir){
  clearInterval(sweep);
  const list=band().map(x=>x[0]);
  if(dir<0)list.reverse();
  const target=list.find(x=>(x-f)*dir>0)??list[0];
  const from=f,begin=performance.now();
  if(!on||matchMedia('(prefers-reduced-motion: reduce)').matches){setFreq(target);return}
  sweep=setInterval(()=>{
    const p=Math.min(1,(performance.now()-begin)/420);
    setFreq(from+(target-from)*(1-(1-p)**2),p===1);
    if(p===1)clearInterval(sweep);
  },16);
}
$('#back').onclick=()=>seek(-1);$('#next').onclick=()=>seek(1);
function drag(el,get,set){
  let base,x,y;
  function change(e){
    if(!el.hasPointerCapture(e.pointerId))return;
    if(el===$('#scale')){
      const r=el.getBoundingClientRect();
      set(870+210*(e.clientX-r.left)/r.width);
    }else{
      const k=el===volume ? .65:.42;
      set(base+(e.clientX-x+y-e.clientY)*k);
    }
  }
  el.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    clearInterval(sweep);el.setPointerCapture(e.pointerId);
    base=get();x=e.clientX;y=e.clientY;change(e);
  };
  el.onpointermove=change;
  el.addEventListener('wheel',e=>{
    e.preventDefault();clearInterval(sweep);
    set(get()-Math.sign(e.deltaY)*(el===volume?3:1));
  },{passive:false});
}
drag(dial,()=>f,setFreq);drag(volume,()=>level,setLevel);drag($('#scale'),()=>f,setFreq);
document.addEventListener('keydown',e=>{
  if($('#paper').open||e.altKey||e.ctrlKey||e.metaKey)return;
  const vol=e.target===volume;
  const dir=({ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1})[e.key];
  if(dir){
    e.preventDefault();clearInterval(sweep);
    if(vol)setLevel(level+dir*3);else if(e.shiftKey)seek(dir);else setFreq(f+dir);
  }
  if(e.target===dial||vol){
    if(e.key==='Home')vol?setLevel(0):setFreq(870);
    if(e.key==='End')vol?setLevel(100):setFreq(1080);
  }
});
$('#cc').onclick=()=>{cc=!cc;save('cc',cc);$('#cc').setAttribute('aria-pressed',cc);update()};
$('#cc').setAttribute('aria-pressed',cc);
for(let n=87;n<=108;n++){
  if(n%2&&n!==87)continue;
  const number=document.createElement('span');
  number.textContent=n;number.style.left=(n-87)/21*100+'%';
  $('.numbers').append(number);
}
for(let n=0;n<=20;n++){
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');
  g.setAttribute('transform','rotate('+(-40+4*n)+' 90 124)');
  g.innerHTML='<path d="M90 23v'+(n%2?5:9)+'" stroke="#382d23"/>'+
    (n%4?'':'<text x="90" y="19" font-size="12" text-anchor="middle">'+n/2+'</text>');
  $('#marks').append(g);
}
const notes=read('notes',[]);
function records(){
  $('#records').replaceChildren();
  for(const note of notes){
    const row=document.createElement('article');
    const station=document.createElement('button'),edit=document.createElement('button');
    station.className='station';station.textContent=label(note.f)+' MHz';
    station.onclick=()=>{setFreq(note.f);$('#paper').close()};
    edit.textContent='Bearbeiten';
    edit.onclick=()=>{setFreq(note.f);writeNote();$('#entry').focus()};
    row.append(station,edit,document.createElement('br'),note.text);
    $('#records').append(row);
  }
}
function writeNote(){
  const previous=notes.find(x=>x.f===f);
  $('#entry').value=previous?.text??'';
  $('#notes label').textContent=label(f)+' MHz';
  $('#notes button').textContent=previous?'Änderung speichern':'Eintragen';
  $('#entry').required=!previous;
  $('#entry').placeholder=previous?'Zum Löschen leer speichern':'Was hast du gehört?';
}
$('#notes').onsubmit=e=>{
  e.preventDefault();
  const index=notes.findIndex(x=>x.f===f);
  const text=$('#entry').value.trim();
  if(index!==-1)notes.splice(index,1);
  if(text)notes.unshift({f,text});
  save('notes',notes);records();writeNote();
};
function openPage(book){
  clearInterval(sweep);
  $('#help').hidden=book;$('#journal').hidden=!book;
  if(book){records();writeNote()}
  $('#paper').showModal();$('#paper').scrollTop=0;
}
$('#book').onclick=()=>openPage(true);
$('#how').onclick=()=>openPage(false);
$('#paper').onclick=e=>{
  if(e.target!==$('#paper'))return;
  const r=e.target.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();
};
setLevel(level);setFreq(f,false);
