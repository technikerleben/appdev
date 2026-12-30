'use strict';
// Changing banks and opening the valve spend air. Keep the route until the next arrival at 07.
// An older save on the bridge or in the wreck still has a 6 % return ticket.
const crossingAir=22,valveAir=singleTrip?12:32,returnAir=crossingAir+(singleTrip?20:0);
records.supply=['Luft für die Schleuse','Ich habe das Ventil unter dem Steg geöffnet. In der Außenschleuse füllt sich mein Anzug jetzt von selbst. Beim Abheben bleibt die Leitung hier.'];
function airBudget(tank,detour){
 const cost=crossingAir+(detour?valveAir:0);
 const left=tank-cost;
 return {cost,left,margin:left-returnAir}
}
const valvePending=()=>s.bridgeRoute==='valve'&&s.bridgeFrom==='canyon'&&!seen('supply');
function bridgeCost(){
 if(!s.bridgeRoute)return 6;
 return airBudget(s.air,valvePending()).cost
}
function airMap(){
 const supply=seen('supply')?' In der Außenschleuse füllt sich dein Tank automatisch.':'';
 if(s.room==='bridge')return 'Zum anderen Ufer brauchst du '+bridgeCost()+' %. Umkehren kostet keine Luft.'+supply;
 if(!['canyon','ridge','land','pod'].includes(s.room))return singleTrip?'Bis Kapsel 03 sind es über den Steg und die Hochebene 42 %.'+supply:'Rückweg zu den Flaschen an Kapsel 07 · '+bridgeCost()+' %.'+supply;
 return 'Steg · '+crossingAir+' % je Richtung.'+(supply||' Der Umweg zum Ventil kostet einmalig weitere '+valveAir+' %.')
}
function planCrossing(){
 if(seen('supply')&&s.air>=crossingAir+returnAir)return approach('canyon','direct');
 const c=$('content');
 quiet();dialog.className='airPlan';c.replaceChildren();
 function add(parent,tag,cls,label){
  const node=document.createElement(tag);node.className=cls;
  if(label!=null)node.textContent=label;
  parent.append(node);return node
 }
 const head=add(c,'div','airHead');
 add(head,'h2','','Wracksteg');
 add(head,'strong',s.air<crossingAir+returnAir?'short':'','O₂  '+s.air+' %');
 add(c,'p','airIntro','Für den Rückweg reserviere ich '+returnAir+' %. Erst am anderen Ufer wird Luft abgezogen.');
 const routes=add(c,'div','airRoutes');
 function route(detour,title,detail,action){
  const {cost,left,margin}=airBudget(s.air,detour);
  const card=add(routes,'section','airRoute'+(margin<0?' blocked':''));
  add(card,'h3','',title);
  add(card,'p','',detail);
  const meter=add(card,'div','airMeter');
  meter.setAttribute('aria-hidden','true');
  for(const [cls,n] of [['used',Math.min(s.air,cost)],['return',Math.min(returnAir,Math.max(0,left))],['free',Math.max(0,margin)]]){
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
 route(false,'Oben über den Steg',seen('supply')?'Die Leitung ist offen. In der Schleuse kannst du auftanken.':singleTrip?'22 % zum Hangar. Für den Rückweg bis 03 brauche ich 42 %.':'Der kurze Weg zur Fähre. Neue Luft gibt es erst wieder hier an Kapsel 07.','Direkt zum Hangar');
 if(!seen('supply'))route(true,'Unten zum Ventil','Der Umweg bringt Luft in die Außenschleuse. Dort kannst du auch selbst auftanken.','Leitung öffnen');
 const foot=add(c,'div','airFoot');
 if(singleTrip&&s.air<76)add(foot,'p','','Auftanken in 03 über die Hochebene.');
 if(!singleTrip&&s.air<100)add(foot,'button','','Zu den Reserveflaschen').onclick=()=>{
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
 say((valvePending()?'Erst zum Ventil unter dem Steg, dann zum Hangar':target)+' · '+bridgeCost()+' % Sauerstoff. Umkehren ist kostenlos.')
}
// Pay for the detour at the valve. Turning back afterwards keeps the open line.
function openValve(){
 s.air-=valveAir;record('supply');
 person.repairAt=now;person.pose='repair';tone(520,.4);
 const lines=singleTrip?[['suit','Der Zeiger steigt. Die Leitung endet in der Außenschleuse.']]:seen('a4')?[
  ['suit','Das Ventil ist offen.'],
  ['radio','Der Bordcomputer meldet Druck in der Außenschleuse.'],
  ['enna','Dann kannst du dort auftanken, bevor wir fliegen. Mitnehmen können wir die Leitung nicht.']
 ]:s.seven?[
  ['suit','Das Ventil ist offen. Tut sich bei euch was?'],
  ['enna','Die Druckanzeige steigt! Hier kannst du gleich auch deinen Anzug auffüllen.'],
  ['suit','Und beim Start?'],
  ['enna','Bleibt die Leitung hier. Für den Flug brauchen wir eigene Luft.']
 ]:[
  ['enna','Hallo? In der Außenschleuse steigt der Druck. Wer war das?'],
  ['suit','Enna? Ich bin’s. Aus Kapsel 03.'],
  ['enna','Dann weiß ich jetzt, auf wen ich warte. Hier kannst du auch deinen Anzug auffüllen. Beim Start bleibt die Leitung aber hier.']
 ];
 popup('Ventil / Außenschleuse',lines,[],'Weiter');
 const pressure=document.createElement('div');pressure.className='pressure';
 pressure.setAttribute('role','img');pressure.setAttribute('aria-label','Druck in der Außenschleuse steigt bis in den grünen Bereich');
 pressure.append(document.createElement('span'));
 $('content').children[0].append(pressure)
}
function finishBridge(to){
 if(s.bridgeFrom!==to)s.air-=bridgeCost();
 delete s.bridgeFrom;
 if(to==='canyon'){
  delete s.bridgeRoute;
  enter('canyon',428,-1);
  if(s.air<crossingAir+returnAir)say(singleTrip?'Noch '+s.air+' %. Bis 03 brauche ich 20 %. Dort kann ich auftanken.':'Noch '+s.air+' %. Vor dem nächsten Gang zum Hangar muss ich an den Flaschen links bei Kapsel 07 auftanken.',true);
  return
 }
 enter('hangar',39,1,'Die MÖWE! Ich erkenne den kleinen Vogel, den Enna auf die Tragfläche gemalt hat.');
 if(s.air<25)say('Noch '+s.air+' %. Der Rückweg zu Kapsel 07 kostet '+bridgeCost()+' %.',true)
}
