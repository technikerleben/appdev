'use strict';
// Only a change of bank spends air. Keep the route until the next arrival at 07.
// An older save on the bridge or in the wreck still has a 6 % return ticket.
const crossingAir=22,valveAir=32;
records.supply=['Luft für die Schleuse','Ich habe das Ventil unter dem Steg geöffnet. In der Außenschleuse füllt sich mein Anzug jetzt von selbst. Beim Abheben bleibt die Leitung hier.'];
function airBudget(tank,detour){
 const cost=crossingAir+(detour?valveAir:0);
 const left=tank-cost;
 return {cost,left,margin:left-crossingAir}
}
function bridgeCost(){
 if(!s.bridgeRoute)return 6;
 return airBudget(s.air,s.bridgeFrom==='canyon'&&s.bridgeRoute==='valve').cost
}
function airMap(){
 const supply=seen('supply')?' In der Außenschleuse füllt sich dein Tank automatisch.':'';
 if(s.room==='bridge')return 'Zum anderen Ufer brauchst du '+bridgeCost()+' %. Umkehren kostet keine Luft.'+supply;
 if(!['canyon','ridge','land','pod'].includes(s.room))return 'Rückweg zu den Flaschen an Kapsel 07 · '+bridgeCost()+' %.'+supply;
 return 'Steg · '+crossingAir+' % je Richtung.'+(supply||' Der Umweg zum Ventil kostet einmalig weitere '+valveAir+' %.')
}
function planCrossing(){
 if(seen('supply')&&s.air>=2*crossingAir)return approach('canyon','direct');
 const c=$('content');
 quiet();dialog.className='airPlan';c.replaceChildren();
 function add(parent,tag,cls,label){
  const node=document.createElement(tag);node.className=cls;
  if(label!=null)node.textContent=label;
  parent.append(node);return node
 }
 const head=add(c,'div','airHead');
 add(head,'h2','','Wracksteg');
 add(head,'strong',s.air<2*crossingAir?'short':'','O₂  '+s.air+' %');
 add(c,'p','airIntro','Für den Rückweg reserviere ich '+crossingAir+' %. Erst am anderen Ufer wird Luft abgezogen.');
 const routes=add(c,'div','airRoutes');
 function route(detour,title,detail,action){
  const {cost,left,margin}=airBudget(s.air,detour);
  const card=add(routes,'section','airRoute'+(margin<0?' blocked':''));
  add(card,'h3','',title);
  add(card,'p','',detail);
  const meter=add(card,'div','airMeter');
  meter.setAttribute('aria-hidden','true');
  for(const [cls,n] of [['used',Math.min(s.air,cost)],['return',Math.min(crossingAir,Math.max(0,left))],['free',Math.max(0,margin)]]){
   add(meter,'span',cls).style.width=n+'%'
  }
  add(card,'div','airCost','Weg  −'+cost+' %');
  add(card,'strong',margin<0?'short':'',margin<0?'Mit Rückweg fehlen '+(-margin)+' %':'Am Hangar  '+left+' %');
  if(margin>=0)add(card,'div','airBalance','Nach Rückkehr  '+margin+' %');
  card.id=detour?'airValveRoute':'airDirectRoute';
  const b=add(card,'button','',action);
  b.setAttribute('aria-describedby',card.id);
  b.disabled=margin<0;
  b.onclick=()=>{
   if(airBudget(s.air,detour).margin<0)return;
   dialog.close();approach('canyon',detour?'valve':'direct')
  }
 }
 route(false,'Oben über den Steg',seen('supply')?'Die Leitung ist offen. In der Schleuse kannst du auftanken.':'Der kurze Weg zur Fähre. Neue Luft gibt es erst wieder hier an Kapsel 07.','Direkt zum Hangar');
 if(!seen('supply'))route(true,'Unten zum Ventil','Der Umweg bringt Luft in die Außenschleuse. Dort kannst du auch selbst auftanken.','Leitung öffnen');
 const foot=add(c,'div','airFoot');
 if(s.air<100)add(foot,'button','','Zu den Reserveflaschen').onclick=()=>{
  dialog.close();visit(nearby().find(o=>o.id==='tanks'))
 };
 add(foot,'button','','Zurück').onclick=()=>dialog.close();
 dialog.showModal();dialog.scrollTop=0
}
function approach(from,route){
 const uphill=from==='canyon';
 if(uphill)s.bridgeRoute=route;
 s.bridgeFrom=from;
 enter('bridge',uphill?40:405,uphill?1:-1);
 const target=uphill?'Zum Hangar':'Zu Kapsel 07';
 say((route==='valve'?'Auf dem Weg zum Tor öffne ich das Ventil':target)+' · '+bridgeCost()+' % Sauerstoff. Umkehren ist kostenlos.')
}
function finishBridge(to){
 const crossed=s.bridgeFrom!==to;
 const opened=crossed&&to==='hangar'&&s.bridgeRoute==='valve';
 if(crossed)s.air-=bridgeCost();
 if(opened)record('supply');
 delete s.bridgeFrom;
 if(to==='canyon'){
  delete s.bridgeRoute;
  enter('canyon',428,-1);
  if(s.air<2*crossingAir)say('Noch '+s.air+' %. Vor dem nächsten Gang zum Hangar muss ich an den Flaschen links bei Kapsel 07 auftanken.',true);
  return
 }
 enter('hangar',39,1,opened?'':'Die MÖWE! Ich erkenne den kleinen Vogel, den Enna auf die Tragfläche gemalt hat.');
 if(opened)say('Ventil offen. Die Schleuse hat wieder Luft. '+(s.air<25?'Achtung! ':'')+'Noch '+s.air+' % im Tank. Rückweg · '+crossingAir+' %.');
 else if(s.air<25)say('Noch '+s.air+' %. Der Rückweg zu Kapsel 07 kostet '+bridgeCost()+' %.',true)
}
