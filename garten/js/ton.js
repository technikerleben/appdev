/* Geräusche aus ton/*.mp3 (ElevenLabs), Schritte und kleine Melodien erzeugt der Browser.
   Fehlt eine Datei oder lädt sie noch, springt ein erzeugter Ersatz ein. */
/* an: Aktionsgeräusche, hinter: Hintergrund. Beide haben einen eigenen Schalter. */
let ac=null,regler=null,an=true,hinter=true,frei=false,still=false;
function kontext(){if(!ac){ac=new AudioContext();regler=ac.createGain();regler.gain.value=+an;regler.connect(ac.destination)}if(ac.state!=='running'&&!document.hidden&&!still)ac.resume();return ac}

/* ---------- Erzeugte Klänge ---------- */
function rausch(ab,d,f,q,g){const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length)**2;
 const s=ac.createBufferSource(),fi=ac.createBiquadFilter(),v=ac.createGain();s.buffer=b;fi.type='bandpass';fi.frequency.value=f;fi.Q.value=q;v.gain.value=g;s.connect(fi).connect(v).connect(regler);s.start(ac.currentTime+ab)}
function note(ab,f,d,g=.09){const t=ac.currentTime+ab,o=ac.createOscillator(),v=ac.createGain();o.type='triangle';o.frequency.value=f;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.01);v.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(v).connect(regler);o.start(t);o.stop(t+d)}
const ERZEUGT={
 schnipp(){rausch(0,.05,3800,3,.6);rausch(.09,.07,2600,3,.6)},
 knirsch(){for(let i=0;i<6;i++)rausch(i*.07,.06,1900+i*330,9,.55)},
 klirr(){for(let i=0;i<7;i++)note(i*.035,1900+Math.random()*2400,.35,.06);rausch(0,.25,5200,1,.4)},
 raschel(){for(let i=0;i<7;i++)rausch(i*.09,.2,1500+Math.random()*1300,.8,.24)},
 erde(){rausch(0,.22,300,1,.9);rausch(.25,.2,420,1,.6)},
 fund(){[523,659,784,1047].forEach((f,i)=>note(i*.1,f,.7))},
 licht(){[392,494,587,784].forEach((f,i)=>note(.25+i*.16,f,1.5,.055))},
 giess(){for(let i=0;i<8;i++)rausch(i*.07,.12,2300+Math.random()*900,1.2,.16)},
 muenze(){[988,1319].forEach((f,i)=>note(i*.08,f,.4,.07))},
 schritt(){rausch(0,.05,240,1,.12)}};
Object.assign(ERZEUGT,{graben:ERZEUGT.erde,pflanzen:ERZEUGT.erde,ernte:ERZEUGT.raschel,scheibe:ERZEUGT.schnipp,paket:ERZEUGT.raschel,tuer:ERZEUGT.knirsch});

/* ---------- Dateien ---------- */
/* Lautstärke je Geräusch, die Dateien selbst sind ähnlich laut ausgesteuert */
export const LAUT={schnipp:.7,raschel:.55,knirsch:.6,klirr:.5,graben:.8,pflanzen:.7,giess:.4,ernte:.75,scheibe:.7,paket:.6,muenze:.5,tuer:.65};
export const SCHLEIFEN={tag:.22,nacht:.13};
/* Anfang und Ende jeder Schleifendatei überlappen um RAND Sekunden. Gespielt wird nur die Mitte, so stört die Lücke am Dateirand nicht. */
const RAND=.15,LAENGE=14.5;
const puffer={},lauf={};
const hole=n=>lauf[n]??=fetch(`ton/${n}.mp3`).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>kontext().decodeAudioData(b)).then(b=>puffer[n]=b).catch(()=>{delete lauf[n]});

export function klang(art){if(!an)return;try{kontext();const b=puffer[art];if(!b){if(art in LAUT)hole(art);return ERZEUGT[art]()}
 const q=ac.createBufferSource(),g=ac.createGain();q.buffer=b;q.playbackRate.value=.95+Math.random()*.1;g.gain.value=LAUT[art];q.connect(g).connect(regler);q.start()}catch{/* ohne Ton weiterspielen */}}

/* ---------- Hintergrund ---------- */
let soll=null,ist=null;
export function stimmung(n){soll=n;spiele()}
async function spiele(){const n=hinter&&frei?soll:null;if(ist?.n===(n??undefined))return;try{
 if(n&&!puffer[n]){await hole(n);if(!puffer[n]||!hinter||soll!==n||ist?.n===n)return}
 if(ist){const{q,g}=ist,t=ac.currentTime;ist=null;g.gain.setTargetAtTime(0,t,.5);q.stop(t+3)}
 if(!n)return;const c=kontext(),q=c.createBufferSource(),g=c.createGain();q.buffer=puffer[n];q.loop=true;q.loopStart=RAND;q.loopEnd=RAND+LAENGE;
 g.gain.value=0;g.gain.setTargetAtTime(SCHLEIFEN[n],c.currentTime,.8);q.connect(g).connect(c.destination);q.start(0,RAND);ist={n,q,g}}catch{/* ohne Ton weiterspielen */}}
/* Solange das Intro läuft, schweigt das Spiel */
export function ruhe(v){still=v;if(ac)v||document.hidden?ac.suspend():ac.resume()}
export function stelleTon(v){an=v;if(regler)regler.gain.value=+v;if(v&&frei)Object.keys(LAUT).forEach(hole)}
export function stelleHintergrund(v){hinter=v;spiele()}

/* Browser erlauben Ton erst nach dem ersten Tippen oder Tastendruck */
if(typeof document!=='undefined'){
 const los=()=>{if(an||hinter)try{kontext()}catch{return}if(frei)return;frei=true;stelleTon(an);spiele()};
 for(const e of['pointerup','keydown'])addEventListener(e,los,true);
 document.addEventListener('visibilitychange',()=>{if(ac)document.hidden||still?ac.suspend():ac.resume()})}
