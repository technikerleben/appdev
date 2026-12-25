'use strict';
// Kapitel II – the relay is the checkpoint. The first three surveys stay optional.
const chapterTitle='II · Der vierte Takt';
const secondSites={canyon:'pulse',bridge:'hull',hangar:'bus'};
Object.assign(records,{
 canyon:['Silberschlucht','Am Sicherungsseil geht es zurück zur Hochebene. Hinter Kapsel 07 verlaufen zwei Spuren nach Osten, bis zum Rand der Schlucht.'],
 bridge:['Wracksteg','Die Hangarsektion ist beim Absturz aus der KEPLER gerissen und im gegenüberliegenden Felshang stecken geblieben. Der ausgefahrene Ladesteg reicht gerade bis zu diesem Ufer.'],
 hull:['Rumpfkennung','KEPLER · Hangardeck. Der Steg ist verbogen, aber beide Auflager halten. Durch das offene Frachttor komme ich zur Fähre.'],
 seven:['Kapsel 07','Jona und die verletzte Enna warten an der äußeren Schleuse des Hangars. Die Flaschen an der Kapsel sind voll.'],
 pulse:['Sendepause','Drei Impulse, dann Stille. Der Flugschreiber nimmt im vierten Takt Befehle entgegen.'],
 unlocked:['Flugschreiber','Der Gehäuseverschluss ist entriegelt. Im Inneren steckt der letzte Bahnspeicher der KEPLER.'],
 core:['Bahnspeicher','Darin liegen die letzten Messdaten unseres Rückkehrschiffs. Der Speicher gehört in den Flugrechner der Fähre.'],
 cable:['Masseband','Ein intaktes Kupfergeflecht aus der losen Abdeckung neben dem Sender. Es passt an die Masseschiene des Triebwerks.'],
 hangar:['Hangar','Eine Fähre hat den Aufprall überstanden. Auf der Tragfläche steht noch der Name, den Enna ihr gegeben hat. MÖWE.'],
 bus:['Bordnetz','Der Verteiler trägt höchstens 5 kW. Die Kühlung muss durchlaufen. Die Pumpe lässt sich nach dem Druckaufbau abschalten.'],
 grounded:['Massekontakt','Die Fähre ist geerdet. Der Umrichter am Heck schlägt keine Funken mehr.'],
 pressure:['Druckspeicher','Der Druck hält auch bei abgeschalteter Pumpe. Jetzt kann der Strom zum Flugrechner.'],
 online:['Flugrechner','Die MÖWE fährt hoch. Ihre eigene Batterie übernimmt die Versorgung.'],
 installed:['Flugbahn','Der Bahnspeicher sitzt im Flugrechner. Am Terminal kann ich jetzt das Startfenster berechnen.'],
 plotted:['Fenster zum Orbit','Wir haben einen Kurs zum Rückkehrschiff. Drei Plätze, zwei funktionierende Sauerstoffanschlüsse. Ich werde niemanden hierlassen.']
});
function secondGoal(tip=false){
 const step=(goal,help)=>tip?help:goal;
 if(s.plotted)return 'Kapitel II abgeschlossen. Der Flugplan ist im Hangarterminal gespeichert. Für den Start fehlt ein dritter Sauerstoffanschluss.';
 if(!s.chapter2)return step('Steige rechts vom Funkrelais in die Silberschlucht hinab.',s.air<32?'Tanke in Kapsel 03 auf. Für den Abstieg brauchst du 32 % einschließlich Rückweg.':'Folge dem Pfeil rechts unterhalb des Relais. Sieben hat dort ein Seil befestigt.');
 if(!s.seven)return step('Finde heraus, wo die Besatzung von Kapsel 07 ist.','Benutze die offene Luke von Kapsel 07 oder funke Sieben über das Hangarterminal an.');
 if(!s.unlocked)return step('Untersuche den orangefarbenen Sender in der Schlucht.',s.log.includes('warn')?'Jona hat den Sender bereits entriegelt. Öffne das Gehäuse.':'Öffne den Flugschreiber und sende den Befehl im vierten Takt. Da ist die Leitung frei.');
 if(!has('core')&&!s.installed)return step('Birg die Bahndaten aus dem Flugschreiber.','Benutze dein Multitool mit dem orangefarbenen Flugschreiber.');
 if(!s.grounded&&!has('cable'))return step('Suche ein Ersatzteil für den Massekontakt der Fähre.','Rechts neben dem Flugschreiber liegt eine lose Abdeckung. Löse ihr Masseband mit dem Multitool.');
 if(!s.grounded)return step('Stelle den Massekontakt am Triebwerk der Fähre wieder her.','Hinter Kapsel 07 führt der Wracksteg zum offenen Hangartor hinauf. Benutze das Masseband mit dem Triebwerk links am Heck.');
 if(!s.online)return step('Versorge den Flugrechner über den gelben Stromverteiler.',s.pressure?'Lass die Kühlung an. Schalte die Pumpe aus und die Navigation ein.':'Schalte am Verteiler erst die Kühlung ein, dann die Pumpe. Die Navigation muss dabei aus sein.');
 if(!s.installed)return step('Setze den Bahnspeicher in die Fähre ein.','Benutze den Bahnspeicher mit dem blauen Cockpitfenster der MÖWE.');
 return step('Berechne den Kurs am Hangarterminal.','Benutze das grüne Terminal links von der Fähre und wähle „Startfenster berechnen“.')
}
function chapterObjects(){
 if(s.room==='bridge')return [
  obj('bank','Silberschlucht',[0,141,42,42],24,'go','Hier liegt das freie Ende des Ladestegs auf. Links geht es zurück zu Kapsel 07.','exit left'),
  obj('falls','Silberfluss',[106,59,142,58],177,'look','Von der Hochebene sah der Fluss so schmal aus. Jetzt spüre ich die Gischt am Visier.'),
  obj('hull','Hangarsektion der KEPLER',[301,12,63,76],326,'look','Die abgerissene Hangarsektion steckt im Fels. Ihre Laderampe ist unsere Brücke.'),
  obj('gate','Hangartor',[370,44,80,61],420,'go','Durch das aufgerissene Frachttor sehe ich das Heck einer Landefähre.','exit gate')];
 if(s.room==='canyon')return [
  obj('climb','Hochebene',[0,8,42,158],32,'go','Ein Sicherungsseil mit automatischer Winde. Der Aufstieg kostet 12 % Sauerstoff.','exit up'),
  obj('seven','Kapsel 07',[81,44,96,112],165,'use','Unten an der Luke blinkt der Funkhörer. Die Spuren zweier Menschen führen zum Steg. Eine Spur schleift.'),
  obj('tanks','Reserveflaschen',[47,98,34,52],78,'use','Zwei Sauerstoffflaschen und eine Ladebuchse. Mein Anzug hat denselben Anschluss.'),
  obj('river','Silberfluss',[217,75,111,75],263,'look','Das Wasser dampft. Wer den schmalen Wartungssteg da drüben gebaut hat, verdient eine Gehaltserhöhung.'),
  obj('beacon','Flugschreiber',[335,104,64,49],339,s.unlocked&&!has('core')&&!s.installed?'take':'open',
   s.unlocked?'Der Schreiber ist entriegelt.': 'Ein Ortungssender der KEPLER. Die Lampe blinkt dreimal, dann bleibt sie einen Takt dunkel.'),
  obj('plate','Lose Abdeckung',[405,116,55,40],415,'look',has('cable')||s.grounded?'Nur noch verbogenes Blech.':'Unter der Abdeckung ist ein geflochtenes Masseband verschraubt.'),
  obj('cross','Wracksteg',[442,155,38,38],454,'go','Hinter den Platten beginnt ein Metallsteg. Er führt über den Fluss.','exit')];
 return [
  obj('leave','Wracksteg',[0,146,34,46],28,'go','Durch das offene Tor hinaus auf den Ladesteg.','exit left'),
  obj('terminal','Hangarterminal',[40,87,49,60],96,'use','Das grüne Terminal hat einen eigenen Notstromanschluss.'),
  obj('engine','Triebwerk',[101,68,57,47],124,'look',s.grounded?'Das Masseband sitzt fest.':'Der Massekontakt ist abgerissen. Funken springen über den Spalt.'),
  obj('shuttle','Landefähre MÖWE',[159,86,188,51],212,'look','Enna hat einen kleinen Vogel auf die Tragfläche gemalt. Die MÖWE. Sie hat es tatsächlich geschafft.'),
  obj('cockpit','Cockpit',[248,69,72,31],266,'use',s.installed?'Der Bahnspeicher sitzt im Flugrechner.':'Unter dem Seitenfenster ist der Einschub für einen Bahnspeicher.'),
  obj('power','Stromverteiler',[391,57,80,89],385,'use','Drei Schalter für Kühlung, Pumpe und Navigation. Die Notversorgung liefert maximal 5 kW.')];
}
function descend(){
 if(s.air<32)return say('Abstieg 12 %, Rückweg bis Kapsel 03 weitere 20 %. Erst in der Kapsel auftanken.',true);
 const first=!s.chapter2;
 if(first){
  s.checkpoint=JSON.parse(JSON.stringify({...s,room:'ridge',x:423,y:153,face:1}));
  s.chapter2=true
 }
 s.air-=12;enter('canyon',32,1);
 rideCable(false,()=>{
  if(first)popup(chapterTitle,'Silberschlucht · 180 Meter unter dem Relais|Das Seil schwingt noch. Vor der Kapsel liegen zwei Paar Fußspuren. Daneben im Staub eine Nachricht, mit einem Handschuh geschrieben.|„Drei, hör den Funk ab.“',[],'Seil aushaken')
 })
}
// Charge for a full crossing only. A detour back to the same bank is free.
function approach(from){
 const uphill=from==='canyon',first=!s.log.includes('bridge');
 s.bridgeFrom=from;
 enter('bridge',uphill?40:405,uphill?1:-1);
 if(first)say(uphill?'Da oben steckt der abgerissene Hangar im Fels. Der Ladesteg führt direkt zum Tor.':'Der Ladesteg führt hinunter zum Ufer von Kapsel 07.')
}
function finishBridge(to){
 const crossed=s.bridgeFrom!==to;
 if(crossed)s.air-=6;
 delete s.bridgeFrom;
 if(to==='canyon')return enter('canyon',428,-1);
 const first=!s.log.includes('hangar');
 enter('hangar',39,1);
 if(first)say('Die MÖWE! Ich erkenne den kleinen Vogel, den Enna auf die Tragfläche gemalt hat.')
}
function sevenRadio(){
 s.seven=true;record('seven');save();
 const message=s.plotted?'„Enna sagt, wir sollen ihren Platz freihalten. Sie hat noch nie einen Start der MÖWE verpasst.“':
  s.unlocked?'„Bring die Bahndaten an Bord. Ohne die finden wir das Rückkehrschiff nie.“':
  s.log.includes('warn')?'„Danke für die Warnung! Ich hab am Sender noch die Fernentriegelung vorbereitet. Einfach öffnen.“':
  '„Das zweite Signal kommt vom Flugschreiber. Er kennt die Bahn des Rückkehrschiffs. Die Verriegelung hört nur in der Sendepause auf dich.“';
 popup('Kapsel 07 / Jona','„Drei? Jona hier. Ich hab Enna über den Steg gebracht. Ihr Bein ist gebrochen. Wir warten an der Außenschleuse des Hangars.“|'+message,[
  ['Was braucht die Fähre?',()=>popup('Kapsel 07 / Jona','„Eine Masseverbindung am Heck. Unter dem Blech beim Sender müsste ein Kupferband sein. Und dann musst du die Systeme einzeln hochfahren.“',[],'Verstanden')],
  ['Wo kann ich auftanken?',()=>popup('Kapsel 07 / Jona','„Links an unserer Kapsel hängen zwei Flaschen. Nimm dir, was du brauchst.“',[],'Danke')]
 ],'Funk beenden')
}
function releaseRecorder(){
 s.unlocked=true;record('unlocked');tone(870,.2);ui();say('Das Schloss springt auf. Der Speicher ist mit zwei Schrauben gesichert.')
}
function recorder(){
 if(s.installed||has('core'))return say('Der Steckplatz ist leer. Der Notsender läuft unabhängig weiter.');
 if(s.unlocked)return say('Die Sicherungsschrauben sind winzig. Gut, dass mein Multitool eine Magnetspitze hat.');
 if(s.log.includes('warn'))return releaseRecorder();
 const known=s.log.includes('wait')||s.log.includes('pulse');
 popup('Flugschreiber / Empfang',known?'ARI hat die Sendepause markiert. In welchem Takt soll ich den Öffnungsbefehl senden?':'Der Sender hört nur in der Pause zu. In welchem Takt soll ich den Öffnungsbefehl senden?',
  [1,2,3,4].map(n=>['Takt '+n+(known&&n===4?' · Pause':''),()=>{
   if(n===4)return releaseRecorder();
   tone(114,.2);say('Der Sender übertönt mich. Ich sollte ihn mir genauer anschauen oder den Scanner benutzen.')
  }]));
 const display=document.createElement('div');display.className='pulses';
 for(let i=0;i<4;i++){const led=document.createElement('i');led.style.animationDelay=i*.6+'s';display.append(led)}
 $('content').children[1].append(display)
}
function switchboard(){
 if(!s.grounded)return say('Schutzschalter offen. Überprüfe den Massekontakt am Triebwerk.',true);
 if(s.online)return say('Die Bordbatterie liefert wieder Strom. Alle Systeme sind stabil.',true);
 const loads=[['Kühlung',2],['Druckpumpe',3],['Navigation',3]];
 const draw=()=>loads.reduce((w,[,kw],i)=>w+((s.circuits>>i&1)*kw),0);
 popup('MÖWE / Notstrom','',loads.map(([name])=>[name]),'Verteiler schließen');
 const nodes=$('content').children;
 nodes[1].setAttribute('role','status');
 nodes[1].className='loadInfo';
 function update(message){
  const load=draw();
  nodes[1].textContent=load+' / 5 kW · '+(s.pressure?'Druck stabil':'Kein Druck');
  const rail=document.createElement('span');rail.className='rail';
  for(let i=0;i<5;i++){
   const bar=document.createElement('i');
   if(i<load)bar.className=i<2?'cool':'aux';
   rail.append(bar)
  }
  nodes[1].append(rail,message||(s.pressure?'Pumpe abschalten und Navigation versorgen.':'Erst kühlen, dann Druck aufbauen.'));
  loads.forEach(([name,kw],i)=>{
   const on=!!(s.circuits&1<<i);
   nodes[2+i].textContent=(on?'AN  · ':'AUS · ')+name+'  '+kw+' kW';
   nodes[2+i].setAttribute('aria-pressed',on)
  })
 }
 loads.forEach((_,i)=>nodes[2+i].onclick=()=>{
  const next=s.circuits^1<<i;
  if((next&6)&&!(next&1))return update('Die Kühlung muss laufen.');
  if(next===7)return update('Überlast! Schalte zuerst einen Verbraucher ab.');
  if((next&4)&&!s.pressure)return update('Die Navigation braucht Hydraulikdruck.');
  s.circuits=next;tone(360+i*165);
  if(next===3){s.pressure=true;record('pressure')}
  if(next===5){
   s.online=true;record('online');dialog.close();ui();tone(1010,.3);
   return say('Bordbatterie gekoppelt. Der Flugrechner wartet auf die Bahndaten.',true)
  }
  update('');save()
 });
 update('')
}
function flightPlan(){
 s.plotted=true;record('plotted');ui();
 popup('Kapsel 07 / Startfenster','„Drei, wir sehen deine Flugbahn. In 47 Minuten kommt das Rückkehrschiff über den Horizont. Dann haben wir genau einen Versuch.“|„Eine Sache noch. Ennas Sauerstoffanschluss ist abgerissen. Wir sind drei. Die Fähre kann nur zwei versorgen.“|Kapitel II abgeschlossen · Der vierte Takt',[],'Weiter erkunden')
 const plot=document.createElement('div');
 plot.innerHTML=`<svg viewBox="0 0 440 118" role="img" aria-label="Aufstieg der MÖWE zum Rückkehrschiff in 47 Minuten" class="trajectory">
 <defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#1b374a"/></pattern></defs>
 <path d="M0 0H440V118H0Z" fill="url(#grid)"/>
 <path d="M0 84Q128 44 322 118H0Z" fill="#133b49" stroke="#3c858c"/>
 <path d="M0 35Q210 -42 440 58" stroke="#638392" stroke-dasharray="4 5" fill="none"/>
 <path d="M66 72Q133 -24 368 31" class="ascent" stroke="#62f3dc" fill="none" stroke-width="2.5"/>
 <circle cx="66" cy="72" r="4" fill="#ffd6a2"/><circle cx="368" cy="31" r="8" stroke="#ffaf64" fill="none"/>
 <path d="M354 31H382M368 17V45" stroke="#ffaf64"/>
 <g font-size="15" fill="#d3fff2"><text x="26" y="101">KHARON IV</text><text x="197" y="62">T − 47 MIN</text><text x="303" y="85">RENDEZVOUS</text></g></svg>`;
 $('content').children[0].append(plot)
}
function terminal(){
 if(s.plotted)return flightPlan();
 const diag=!s.grounded?'Fehler am Heck · Masseband fehlt.':!s.online?'Notstrom · Erst kühlen, dann Druck aufbauen. Der Druckspeicher hält auch ohne Pumpe. Danach die Navigation versorgen.':!s.installed?'Flugrechner bereit · Bahnspeicher am Cockpit einsetzen.':'Bahndaten verfügbar. Ziel im Orbit erfasst.';
 popup('Hangar / MÖWE',diag,[
  ...(s.installed?[['Startfenster berechnen',flightPlan]]:[]),
  ['Letzten Werftbericht lesen',()=>popup('Werftbericht / Enna','„Die MÖWE hat jetzt drei Sitze. Jona meint, ich hätte lieber Platz für Gepäck lassen sollen. Ich habe ihn gefragt, wer von uns dann im Frachtraum mitfliegt.“',[],'Schließen')],
  ['Sieben anfunken',sevenRadio]
 ],'Terminal verlassen')
}
function secondAction(id,v,item){
 const o=nearby().find(o=>o.id===id);
 if(o.default==='go'&&(item||v!=='go'))return say(o.look);
 if(item==='scanner')return survey();
 if(id==='plate'&&item==='tool'){
  if(has('cable')||s.grounded)return say('Das Masseband ist schon ausgebaut.');
  s.bag.push('cable');record('cable');tone(710);return say('Ein unbeschädigtes Masseband. Die Kontakte sind noch blank.')
 }
 if(id==='engine'&&item==='cable'){
  s.grounded=true;remove('cable');record('grounded');person.repairAt=now;person.pose='repair';tone(880);
  return say('Beide Enden verschraubt. Der Stromverteiler lässt sich jetzt einschalten.')
 }
 if(id==='beacon'&&item==='tool'&&s.unlocked&&!has('core')&&!s.installed){
  s.bag.push('core');record('core');tone(930);return say('Der Bahnspeicher ist frei. Jetzt brauche ich den Flugrechner der Fähre.')
 }
 if(['cockpit','shuttle','terminal'].includes(id)&&item==='core'){
  if(!s.online)return say('Der Einschub am Cockpit ist stromlos. Zuerst muss die Navigation laufen.');
  if(id==='terminal')return say('Das Terminal liest die Daten aus dem Cockpit. Dort muss der Speicher hinein.');
  s.installed=true;remove('core');record('installed');tone(1020);return say('Speicher erkannt. Am grünen Terminal kann ich den Kurs berechnen.',true)
 }
 if(item&&!(id==='beacon'&&item==='tool'))return say('Das passt hier nicht.');
 if(v==='talk'&&id!=='seven'&&id!=='terminal')return say('Ich versuche es besser über Funk.');
 if(id==='climb'){
  if(s.air<20)return say('Für den Weg zurück zu Kapsel 03 brauchst du 20 %. Fülle den Tank an Kapsel 07.',true);
  person.face=1;
  return rideCable(true,()=>{s.air-=12;enter('ridge',440,-1)})}
 if(id==='cross'){
  if(s.air<12)return say('Ich brauche 12 % für den Hin- und Rückweg. An Kapsel 07 hängen Reserveflaschen.',true);
  return approach('canyon')
 }
 if(id==='leave')return approach('hangar');
 if(id==='gate')return finishBridge('hangar');
 if(id==='bank')return finishBridge('canyon');
 if(id==='seven')return sevenRadio();
 if(id==='tanks'){s.air=s.energy=100;tone(790);return say('Sauerstoff und Akku sind voll.',true)}
 if(id==='beacon')return recorder();
 if(id==='plate')return say(has('cable')||s.grounded?'Das Band ist schon ab.':'Das Masseband ist an beiden Enden verschraubt.');
 if(id==='power')return switchboard();
 if(id==='terminal')return terminal();
 if(id==='cockpit'||id==='shuttle')return say(s.installed?'Kursberechnung am Hangarterminal.':s.online?'Ein leerer Schacht für den Bahnspeicher.':'Das Cockpit ist dunkel. Ich prüfe das grüne Terminal.');
 return say(o.look)
}
