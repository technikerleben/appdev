/* Vorher und nachher: zwei Bilder aus demselben Blickwinkel übereinander, ein Schieber deckt das eine auf.
   spiel: {male(drehung, damals, heute): zeichnet beide Leinwände, tag(), zu(): räumt auf} */
export function vergleich(el,spiel){
 let x=.5,drehung=0,faehrt=0;const $=s=>el.querySelector(s),ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function stelle(n){x=Math.max(0,Math.min(1,n));el.style.setProperty('--x',x*100+'%');const s=$('.schieber');s?.setAttribute('aria-valuenow',Math.round(x*100))}
 function fahre(){cancelAnimationFrame(faehrt);if(ruhig)return stelle(.5);const t0=performance.now();stelle(1);/* Erst ganz damals, dann schiebt sich heute darüber und bleibt in der Mitte stehen */
  const f=t=>{const q=Math.max(0,Math.min(1,(t-t0-700)/3200)),w=q<.7?1-weich(q/.7):.5*weich((q-.7)/.3);stelle(w);if(q<1&&el.open)faehrt=requestAnimationFrame(f)};faehrt=requestAnimationFrame(f)}
 const weich=q=>q*q*(3-2*q);
 const male=()=>spiel.male(drehung,$('.damals'),$('.heute'));
 function auf(){drehung=0;el.innerHTML=`<canvas class="damals"></canvas><canvas class="heute"></canvas><div class="schieber" role="slider" tabindex="0" aria-label="Zwischen damals und heute schieben" aria-valuemin="0" aria-valuemax="100"><i></i></div><b class="zettel links">Damals · Tag\u00a01</b><b class="zettel rechts">Heute · Tag\u00a0${spiel.tag()}</b><p class="zettel warte" role="status">Das alte Bild wird gemalt …</p>
<div class="vleiste"><button class="zettel" data-dreh="-1" aria-label="Nach links drehen">‹</button><button class="zettel" id="nochmal">Überblenden</button><button class="zettel" data-dreh="1" aria-label="Nach rechts drehen">›</button><button class="zettel" id="vzu">Schließen</button></div>`;
  stelle(1);el.showModal();$('.schieber').focus({preventScroll:true});
  /* Erst die Meldung zeigen, dann malen: Der alte Efeu braucht einen Augenblick */
  setTimeout(()=>{if(!el.open)return;male();$('.warte').remove();fahre()},80)}
 const zieh=e=>stelle(e.clientX/innerWidth);
 el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;cancelAnimationFrame(faehrt);el.setPointerCapture(e.pointerId);zieh(e)});
 el.addEventListener('pointermove',e=>{if(el.hasPointerCapture(e.pointerId))zieh(e)});
 el.addEventListener('keydown',e=>{const d={ArrowLeft:-.05,ArrowRight:.05}[e.key];if(d&&!e.target.closest('button')){e.preventDefault();cancelAnimationFrame(faehrt);stelle(x+d)}});
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='vzu')return el.close();if(b.id==='nochmal')return fahre();cancelAnimationFrame(faehrt);drehung+=+b.dataset.dreh;male()});
 el.addEventListener('close',()=>{cancelAnimationFrame(faehrt);el.innerHTML='';spiel.zu()});
 return{auf,offen:()=>el.open,neu(){if(el.open&&!$('.warte'))male()}}}
