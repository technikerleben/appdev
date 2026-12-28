(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {kind,power,rank,name,choices,canFlee,limit}=Scoundrel;
  const {face,art}=DeckArt;
  const paths={
    book:'M12 6Q6 3 2 5V20Q6 18 12 21Q18 18 22 20V5Q18 3 12 6V21',
    reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
    exit:'M12 3H4V21H12M10 12H22M17 7l5 5-5 5',
    scroll:'M5 18V5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v2h-5V5c0-3 3-3 3-3M16 7v12a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-1h9v1a3 3 0 0 0 3 3M8 8h5M8 12h5',
    mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6M22 9l-6 6',
    sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 4q8 8 0 16',
    heart:'M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z'
  };
  const icon=id=>'<svg viewBox="0 0 24 24" fill="'+(id==='heart'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[id]+'"/></svg>';
  const plate=key=>'<svg aria-hidden="true" viewBox="-66 -66 132 132">'+art[key]+'</svg>';
  const card=id=>face(id[0],rank(id),{weapon:'sword',enemy:'skull',potion:'elixir'}[kind(id)]);
  const type=id=>({weapon:'Waffe',enemy:'Monster',potion:'Trank'}[kind(id)]);
  const key='scoundrel.de.game.1';
  const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
  const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
  let g,order,moves,log,selected=null,practice=false;
  let audio,sound=read(key+'.audio')===true;
  function noise(action){
    if(!sound)return;
    try{
      audio??=new AudioContext();if(audio.state==='suspended')audio.resume();
      const n=Math.floor(audio.sampleRate*.23),buffer=audio.createBuffer(1,n,audio.sampleRate),data=buffer.getChannelData(0);
      for(let j=0;j<n;j++){
        const t=j/audio.sampleRate;
        const hit=action==='strike'||action==='hand';
        let v=(Math.random()-.5)*Math.exp(-41*t)*.2;
        if(hit)v+=Math.sin(t*530)*Math.exp(-26*t)*.16;
        if(action==='equip')v+=Math.sin(5500*t)*Math.exp(-16*t)*.065;
        if(action==='drink')v+=Math.sin(1960*t+8200*t*t)*Math.exp(-16*t)*.085;
        data[j]=v;
      }
      const node=audio.createBufferSource();node.buffer=buffer;node.connect(audio.destination);node.start();
    }catch{sound=false;showSound()}
  }
  function showSound(){
    $('sound').innerHTML='<i>'+icon(sound?'sound':'mute')+'</i>';
    $('sound').title='Ton '+(sound?'ausschalten':'einschalten');
    $('sound').setAttribute('aria-label',$('sound').title);
  }
  function message({id,action,delta,wasted,room}){
    const who=id?name(id):'';
    const result={hand:who+' ohne Waffe · '+(-delta)+' Schaden',strike:who+' mit Waffe · '+(-delta)+' Schaden',
      drink:who+(wasted?' · zweiter Trank abgelegt':' · +'+delta+' Leben'),equip:who+' ausgerüstet',flee:'Geflohen · vier Karten unter den Stapel gelegt'};
    return 'Raum '+room+' · '+result[action];
  }
  function setup(seq,history=[],training=false){
    order=seq;moves=[];log=[];selected=null;practice=training;
    g=Scoundrel.start(seq);
    if(!Array.isArray(history)||history.length>60)throw Error('Ungültiger Verlauf');
    for(const move of history){
      Scoundrel.play(g,...move);moves.push(move);log.push(message(g.last));
    }
    persist();render();
  }
  function persist(){save(key,{order,moves,practice})}
  function pile(id,count,title){
    $(id).innerHTML='<div class="'+(count?'back':'blank')+'">'+plate('tower')+'</div><div class="pileLabel">'+title+' <b>'+count+'</b></div>';
  }
  function render(old=[]){
    $('roomNumber').textContent='Raum '+g.number;
    $('life').textContent=Math.max(g.life,0)+' / 20';
    $('bar').innerHTML=Array.from({length:20},(_,i)=>'<b class="'+(i<g.life?'live':'')+'"></b>').join('');
    $('drink').classList.toggle('spent',g.potion);
    $('drink').innerHTML='<div>Heiltrank<strong>'+(g.potion?'verbraucht':'verfügbar')+'</strong></div>'+plate('elixir');
    $('steps').innerHTML=Array.from({length:g.target},(_,i)=>'<i class="'+(i<g.used?'filled':'')+'"></i>').join('')+'<span>'+g.used+' von '+g.target+'</span>';
    pile('stock',g.deck.length,'Kerker');pile('dump',g.discard.length,'Ablage');
    $('hand').innerHTML=g.room.map((id,j)=>{
      const temp=id&&!old.includes(id)?'newCard':'';
      const front=id?'<button class="paper '+temp+'" data-card="'+id+'" aria-pressed="false" aria-label="'+name(id)+', '+type(id)+' '+power(id)+'" style="animation-delay:'+j*50+'ms" '+(g.over?'disabled':'')+'>'+card(id)+'</button>':'<div class="blank">'+plate('tower')+'</div>';
      return '<div class="slot">'+front+(id?'<div class="cardLabel '+kind(id)+'">'+type(id)+' <span>'+power(id)+'</span></div>':'<div class="cardLabel"></div>')+'</div>';
    }).join('');
    const last=g.kills.at(-1),gear=g.weapon;
    $('gear').innerHTML='<div class="stack '+(last?'loaded':'')+'">'+(gear?'<div class="paper">'+card(gear)+'</div>':'<div class="blank">'+plate('sword')+'</div>')+(last?'<div class="paper">'+card(last)+'</div>':'')+'</div>'+
      '<div><div class="eyebrow">Waffe</div><h3>'+(gear?'Stärke '+power(gear):'Unbewaffnet')+'</h3><small>'+(last?'Gegen Werte ≤ '+limit(g):gear?'Alle Monster':'Bloße Hände')+'</small></div>';
    $('escape').disabled=!canFlee(g);
    $('why').textContent=g.over?'Partie beendet':g.used?'Zug begonnen':!g.deck.length?'Letzter Raum':g.fled?'Gerade geflohen':'Vor der ersten Karte';
    $('event').textContent=log.at(-1) || (practice?'Übung · wie im Erklärvideo':'Spielverlauf');
    $('progress').textContent=(44-g.deck.length-g.room.filter(Boolean).length)+' / 44 gespielt';
    decision();
    if(g.over)finish();
  }
  function decision(){
    document.querySelectorAll('[data-card]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.card===selected)));
    const el=$('decision');
    if(g.over){el.innerHTML='<button data-go="finish" class="primary">Ergebnis anzeigen</button>';return}
    if(!selected){
      let tip=!g.deck.length?'Spiele alle verbleibenden Karten aus.':g.used?'Noch '+(g.target-g.used)+' '+(g.target-g.used===1?'Karte':'Karten')+' in diesem Raum wählen.':'Spiele drei der vier Karten. Eine bleibt liegen.';
      if(practice && g.number===4 && moves.length===9 && canFlee(g))tip='Im Video fliehen wir vor den beiden Assen und dem König.';
      if(practice && g.number<4){
        const demo=['D5','S12','H4','S10','C6','S3','H7','D9','C13'][moves.length];
        if(demo && g.room.includes(demo) && !moves.some(m=>m[1]==='flee'))tip='Wie im Video geht es mit '+name(demo)+' weiter.';
      }
      el.innerHTML='<h3>Wähle eine Karte</h3><p>'+tip+'</p>';return;
    }
    const p=power(selected),options=choices(g,selected),enemy=kind(selected)==='enemy';
    let hint;
    if(enemy)hint=!g.weapon?'Du hast keine Waffe.':p>limit(g)?'Zu stark für die Waffe. Die Grenze liegt bei '+limit(g)+'.':'Mit Waffe gilt danach die Grenze '+p+'. Ohne bleibt sie gleich.';
    if(kind(selected)==='weapon')hint=g.weapon?'Ersetzt deine Waffe. Die Grenze entfällt.':'Schützt bei jedem Einsatz vor bis zu '+p+' Schaden.';
    if(kind(selected)==='potion')hint=g.potion?'Der zweite Trank dieses Zugs bleibt wirkungslos.':g.life===20?'Du hast bereits alle 20 Leben.':'Du hast danach '+(g.life+options[0].delta)+' von 20 Leben.';
    if(options.every(o=>g.life+o.delta<=0))hint=(g.weapon && p>limit(g)?'Waffengrenze '+limit(g)+' überschritten. ':'')+'Dieser Kampf ist tödlich.';
    else if(options.some(o=>g.life+o.delta<=0))hint='Ohne Waffe ist dieser Kampf tödlich.';
    const buttons=options.map(({action,delta},i)=>{
      const fatal=g.life+delta<=0;
      const label={strike:'Mit Waffe',hand:'Ohne Waffe',equip:'Ausrüsten',drink:g.potion?'Ablegen':'Trinken'}[action];
      const effect=enemy?'<span>'+(-delta)+' Schaden'+(fatal?' †':'')+'</span>':action==='drink'?' · +'+delta+' Leben':' · Stärke '+p;
      return '<button class="'+(i||fatal?'soft':'primary')+'" data-play="'+action+'">'+label+effect+'</button>';
    }).join('');
    el.innerHTML='<div class="choice"><h3>'+name(selected)+'</h3><button data-go="cancel" class="cancel" aria-label="Auswahl aufheben">×</button></div><p class="'+(options.every(o=>g.life+o.delta<=0)?'warn':'')+'">'+hint+'</p><div class="actions">'+buttons+'</div>';
  }
  function choose(id){
    if(g.over)return;
    selected=selected===id?null:id;noise('card');decision();
  }
  function act(action){
    if(g.over)return;
    if(action==='flee' ? !canFlee(g) : !choices(g,selected).some(o=>o.action===action))return;
    const old=g.room.slice(),id=action==='flee'?null:selected;
    Scoundrel.play(g,id,action);moves.push([id,action]);log.push(message(g.last));selected=null;
    persist();noise(action);render(old);
    if(g.over)return;
    const target=action==='flee'?$('stock'):(action==='equip'||action==='strike'?$('gear'):$('dump'));
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      target.animate([{transform:'scale(.94)'},{transform:'scale(1.05)'},{transform:'scale(1)'}],{duration:280});
      if(g.last.delta)$('life').animate([{color:g.last.delta>0?'#84ffbf':'#ff887b',transform:'scale(1.3)'},{transform:'scale(1)'}],{duration:550});
    }
  }
  const dialog=$('modal');
  const btn=(key,text,main=false)=>'<button data-go="'+key+'" class="'+(main?'primary':'soft')+'">'+text+'</button>';
  function open(title,html,buttons=''){
    $('contents').innerHTML='<button class="close" data-go="close" aria-label="Schließen">×</button><h2 id="modalHeading">'+title+'</h2>'+html+(buttons?'<div class="actions">'+buttons+'</div>':'');
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  function finish(){
    const won=g.over==='won';
    const text=won?'Du hast alle 44 Karten überlebt. '+g.life+' Leben'+(g.bonus?' und '+g.bonus+' Bonuspunkte für den letzten Heiltrank':'')+'.':
      'Du hast '+g.life+' Leben. Die Monster im verdeckten Kerker kosten dich weitere '+(g.life-g.score)+' Punkte.';
    open(won?'Kerker bezwungen':'Im Kerker gefallen','<div class="resultline"><span>Punkte</span><strong>'+g.score+'</strong></div><p>'+text+'</p><p>'+log.at(-1)+'</p>',btn('again','Gleicher Stapel')+btn('fresh','Neue Partie',true));
  }
  function help(){
    open('Spielregeln',`<p>Überlebe alle 44 Karten. Du beginnst mit 20 Leben. Wähle eine Karte und bestätige die Aktion darunter.</p>
    <details open><summary>Räume und Flucht</summary><p>Spiele drei Karten in beliebiger Reihenfolge. Die vierte bleibt im nächsten Raum liegen. Vor der ersten Aktion kannst du alle vier Karten unter den Stapel legen. Danach musst du einen Raum spielen. Ist der Stapel leer, spielst du die letzten Karten aus.</p></details>
    <details><summary>♠ ♣ &nbsp; Monster</summary><p>Bube, Dame, König und Ass zählen 11, 12, 13 und 14. Ohne Waffe verlierst du den vollen Wert. Mit Waffe verlierst du nur die Differenz, mindestens null. Du darfst jederzeit mit bloßen Händen kämpfen.</p></details>
    <details><summary>♦ &nbsp; Waffen</summary><p>Jede gewählte Waffe ersetzt die alte samt der besiegten Monster. Zunächst ist jeder Gegner erlaubt. Danach darf das nächste Monster mit dieser Waffe höchstens so stark sein wie das letzte auf ihr. Ein Kampf ohne Waffe ändert diese Grenze nicht.</p><p>Beispiel mit Karo 5 gegen eine Zehn und eine Sechs. Erst die Zehn kostet 5, dann die Sechs 1 Leben. Andersherum kostet die Zehn allein 10 Leben.</p></details>
    <details><summary>♥ &nbsp; Heiltränke</summary><p>Nur der erste Trank im Raum heilt, höchstens bis 20 Leben. Jeder weitere verbraucht eine Auswahl und wird abgelegt.</p></details>
    <details><summary>Punkte und Spielstand</summary><p>Bei einem Sieg zählen deine Leben. Hast du am Ende 20 und ist die letzte Karte ein Trank, erhältst du dessen Wert dazu. Bei einer Niederlage wird die Summe der Monster im verdeckten Stapel von deinem Lebensstand abgezogen.</p><p>Dieser Browser speichert deine aktuelle Partie lokal, sofern der Speicher verfügbar ist. Mit den Tasten 1 bis 4 wählst du Karten. Escape hebt die Auswahl auf.</p></details>
    <p class="hint">Scoundrel · Zach Gage und Kurt Bieg<br>Regelfassung 1.0 vom 15. August 2011</p>`,btn('close','Zurück zum Spiel',true));
  }
  function reset(){
    open('Neue Partie', '<p>Deine aktuelle Partie wird beim Start ersetzt.</p><p>Im Übungsspiel sind die ersten Karten wie im Video angeordnet. Danach geht es mit gemischten Karten weiter.</p>',btn('training','Übungsspiel')+btn('again','Gleicher Stapel')+btn('fresh','Neu mischen',true));
  }
  function history(){
    open('Spielverlauf',log.length?'<ol reversed>'+log.slice().reverse().map(t=>'<li>'+t+'</li>').join('')+'</ol>':'<p>Deine erste Entscheidung steht noch aus.</p>',btn('close','Zurück',true));
  }
  function go(key){
    if(key==='finish')return finish();
    if(key==='cancel'){selected=null;return decision()}
    if(dialog.open)dialog.close();
    if(key==='escape')return act('flee');
    if(key==='again')return setup(order,[],practice);
    if(key==='fresh'||key==='training')setup(Scoundrel.shuffle(key==='training'),[],key==='training');
  }
  document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
  document.querySelector('.crest').innerHTML=art.tower;
  $('sound').onclick=()=>{sound=!sound;save(key+'.audio',sound);noise('equip');showSound()};
  $('help').onclick=help;
  $('reset').onclick=reset;
  $('history').onclick=history;
  $('escape').onclick=()=>open('Aus dem Raum fliehen?','<p>Alle vier Karten wandern unter den Stapel. Den nächsten Raum musst du spielen.</p>',btn('close','Bleiben')+btn('escape','Fliehen',true));
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  document.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button || button.disabled)return;
    const d=button.dataset;
    if(d.card)choose(d.card);
    else if(d.play)act(d.play);
    else if(d.go)go(d.go);
  });
  document.addEventListener('keydown',e=>{
    if(dialog.open||g.over||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='Escape')go('cancel');
    if(/^[1-4]$/.test(e.key)){
      const id=g.room[Number(e.key)-1];
      if(id){choose(id);document.querySelector('[data-play]')?.focus()}
    }
  });
  showSound();
  const saved=read(key);
  try{
    if(saved)setup(saved.order,saved.moves,saved.practice);
    else setup(Scoundrel.shuffle());
  }catch{setup(Scoundrel.shuffle())}
})();
