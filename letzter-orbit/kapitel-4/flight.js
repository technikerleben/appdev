'use strict';
// Separate checkpoint. The main adventure is only ever read here.
const dialog=$('dialog'),saveKey='letzter-orbit.4',mainKey='letzter-orbit.1';
const locations={pit:'MÖWE',orbit:'Kharon IV',bay:'Schleuse B',helm:'Brücke',home:'Heimkehr'};
const speaker={ari:'ARI',suit:'Ich',radio:'Jona',enna:'Enna'};
const freshFlight=()=>({room:'pit',x:60,face:1,port:0,turn:0,log:[],n3:0,n7:0});
function readSlot(id){try{return JSON.parse(localStorage.getItem(id))}catch{return null}}
const previousCrew=readSlot(mainKey)?.log||[];
const prior=readSlot(saveKey);
let f=prior&&Object.hasOwn(locations,prior.room)&&Array.isArray(prior.log)?prior:freshFlight();
let saved=true,show=false,selected='',walkTo=null,sceneTime=0,previousFrame,film=null,until=0;
let soundOn=false,audioBus;
const actor={player:true,x:f.x,y:174,face:f.face,phase:0,act:-1200,stride:0};
function storeFlight(){
 try{localStorage.setItem(saveKey,JSON.stringify(f))}catch{saved=false}
}
const known=id=>f.log.includes(id);
function mark(id){if(!known(id))f.log.push(id);storeFlight()}
const notes={
 seat:'Alle drei sitzen fest. Die Liege verträgt einen sanften Start.',
 course:'Die ALBATROS kommt im Osten über den Horizont. Der Kurs ist im Rechner.',
 launch:'Kharon IV liegt unter uns. Die MÖWE hat uns hochgebracht.',
 call:'Schleuse A hat eine Leiter. B hat einen ebenen Boden. C ist noch belegt.',
 dock:'Die MÖWE liegt an Schleuse B. Wir sind auf der ALBATROS.',
 rails:'Ennas Liege hat zwei Kufen. Die Plattform braucht die beiden schmalen Führungsschienen.',
 tools:'Zwei passende Schienen aus dem Schrank. Die gelben Enden gehören zur Tür der MÖWE.',
 fitted:'Die Schienen sitzen. Ein Riegel ist noch locker.',
 secured:'Beide Schienen sind fest. Die Plattform kann Enna übernehmen.',
 safe:'Enna ist auf der Krankenstation. Jona ist bei ihr.',
 traffic:'Alle anderen Kapseln sind an Bord. In der Liste fehlen noch die Besatzungen von 03 und 07.',
 roster:'Kapsel 03 · eine Person. Kapsel 07 · zwei Personen. Alle sind an Bord.',
 coffee:'Jona nimmt seinen Kaffee schwarz. Enna hat noch nie einen Becher abgelehnt.',
 home:'Wir sind zu Hause.'
};
function task(){
 if(f.room==='home')return ['Willkommen zu Hause.','Das Flugbuch hält eure Reise fest.'];
 if(f.room==='pit'){
  if(!known('seat'))return ['Frag Enna, ob sie bereit ist.','Benutze den Sprechknopf rechts im Cockpit.'];
  if(!known('course'))return ['Prüfe den gespeicherten Kurs am Radar.','Öffne links das Radar. Der mittlere Bogen führt durch die Lücke im Trümmerfeld.'];
  return ['Gib das Zeichen zum Start.','Wähle die Anzeige in der Mitte. Enna braucht den sanften Start.']
 }
 if(f.room==='orbit'){
  if(!known('call'))return ['Ruf die ALBATROS an.','Frag über Funk nach einem Weg für die Liege.'];
  if(f.port!==2)return ['Wähle eine Schleuse für Ennas Liege.','Nur B ist frei und hat keine Stufen.'];
  return ['Richte die MÖWE an der Schleuse aus.','Drehe die MÖWE, bis beide gelben Dreiecke links stehen. Dann andocken.']
 }
 if(!known('safe')){
  if(!known('rails'))return ['Sieh dir die Plattform unter dem Kreuz an.','Sie braucht zwei Schienen für Ennas Liege.'];
  if(!known('tools'))return ['Finde zwei passende Schienen.','Im Schrank links sind zwei schmale Schienen.'];
  if(!known('fitted'))return ['Setze die Schienen auf die Plattform.','Wähle die Schienen und dann die Plattform. Die gelbe Tür links führt zur MÖWE.'];
  if(!known('secured'))return ['Sichere die Schienen.','Benutze das Multitool mit der Plattform.'];
  return ['Hol Enna an Bord.','Am Pult unter dem Fenster kannst du die Liege herüberholen.']
 }
 if(!known('traffic'))return ['Prüfe, ob noch jemand auf Kharon ist.','Auf der Brücke rechts im Schiff steht ein Funkgerät.'];
 if(!known('roster'))return ['Melde die Besatzungen von 03 und 07 an.','Du warst allein in 03. Jona und Enna kamen mit 07. Trage am Funkgerät 1 und 2 ein.'];
 return ['Lege auf der Brücke den Heimkurs fest.','Am rechten Pult der Brücke liegt der Kurs zur Erde bereit.']
}
function ping(freq=490,duration=.11){
 if(!audioBus||!soundOn)return;
 const t=audioBus.currentTime,o=audioBus.createOscillator(),gain=audioBus.createGain();
 o.type='sine';o.frequency.value=freq;gain.gain.setValueAtTime(.035,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(gain).connect(audioBus.destination);o.start();o.stop(t+duration)
}
function button(parent,label,fn,cls=''){
 const el=document.createElement('button');el.className=cls;el.textContent=label;el.onclick=fn;parent.append(el);return el
}
function quietFlight(){speech.stop();$('speech').hidden=true}
function say(text,ai=false){
 const el=$('speech');el.classList.toggle('ai',ai);el.textContent=(ai?'ARI · ':'')+text;el.hidden=false;
 speech.speak(text,ai?'ari':'suit');until=sceneTime+Math.max(3900,text.length*70)
}
function box(title,lines,options=[],back='Zurück'){
 walkTo=null;selected='';quietFlight();refreshFlight();
 const c=$('content');c.replaceChildren();const talk=Array.isArray(lines);
 dialog.className=talk?'conversation':'';
 const add=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;c.append(e);return e};
 add('h2',title);
 if(talk){
  for(const [role,line]of lines){
   const b=document.createElement('b');b.className=role;b.textContent=speaker[role];add('p','').append(b,line)
  }
 }else for(const text of lines.split('|'))add('p',text);
 for(const [name,fn]of [...options,...(back?[[back,null]]:[])])button(c,name,()=>{
  speech.stop();dialog.close();if(fn)fn()
 });
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
 if(talk)speech.speak(lines);
 else if(title.startsWith('ARI'))speech.speak(lines,'ari')
}
function beginFlight(){
 f.started=true;storeFlight();
 say('Jona sitzt neben mir. Hinter uns ist es verdächtig still.')
}
function confirmRestart(){
 box('Neustart','Deinen gespeicherten Flug durch einen neuen ersetzen? Dein Spielstand der ersten drei Kapitel bleibt erhalten.',[
  ['Neu starten',()=>{f=freshFlight();f.started=true;arrive('pit',60)}]
 ],'Abbrechen')
}
function fromCockpit(){
 // The link marks a one-time handoff. Reloading should simply resume the flight.
 history.replaceState(null,'',location.pathname+location.search);
 if(!f.started)return beginFlight();
 if(f.room==='pit'&&!f.log.length)return;
 box('IV · Kurs nach Hause','Du hast schon einen Flug gespeichert. Wo möchtest du weiterspielen?',[
  ['Flug fortsetzen · '+locations[f.room],null],
  ['Kapitel IV neu starten',confirmRestart],
  ['Zu Kapitel I bis III',()=>location.assign('../')]
 ],null)
}
function intro(){
 const linked=previousCrew.includes('e2');
 box('IV · Kurs nach Hause',linked?'Die drei Plätze sind belegt. Enna hat ihren eigenen Sauerstoff. Die ALBATROS kommt in Reichweite.':'Vorschau mit eigenem Spielstand. Du bist mit Enna und Jona in der MÖWE. Ennas Bein ist gebrochen. Im Orbit wartet euer Rückkehrschiff, die ALBATROS.|Dein bisheriges Abenteuer bleibt unverändert.',[
  [linked?'Flug fortsetzen':'Vorschau starten',beginFlight],
  ['Zu Kapitel I bis III',()=>location.assign('../')]
 ],null)
}
function flightBook(){
 const list=f.log.map(id=>notes[id]).filter(Boolean);
 box('Flugbuch / MÖWE',[task()[0],...list.reverse()].join('|'),[], 'Schließen')
}
function help(){
 box('ARI / Bordfunk',task()[0],[['Auf Mensch, bitte.',()=>box('ARI / Hinweis',task()[1],[],'Danke')]],'Funk beenden')
}
function menuFlight(){
 box('Kepler 03 / Kapitel IV',(saved?'Eigener Spielstand auf diesem Gerät.':'Speichern ist auf diesem Gerät nicht möglich.')+'|Tippe direkt auf die Szene. Mit „Ansehen“ untersuchst du Dinge. „Ziele“ zeigt alle erreichbaren Stellen als Tasten. ARI kennt deinen nächsten Schritt.',[
  ['Flugbuch',flightBook],['Zu Kapitel I bis III',()=>location.assign('../')],
  ['Kapitel IV neu starten',confirmRestart]
 ],'Weiterspielen')
}
function arrive(room,x=60,face=1){
 show=false;f.room=room;f.x=x;f.face=face;walkTo=null;selected='';
 Object.assign(actor,{x,face,stride:0,act:-2000});
 storeFlight();refreshFlight();trackActor(actor.x,true);quietFlight()
}
function ennaCheck(){
 if(known('seat'))return say('Enna ist bereit. Ich bin noch unentschlossen.');
 mark('seat');
 box('MÖWE / Platz drei',[
  ['suit','Enna? Wie sitzt die Schiene?'],['enna','Gut.'],['suit','Das hatten wir schon.'],
  ['enna','Sie drückt ein bisschen. Aber wenn du uns sanft hier rausbringst, geht’s.'],
  ['suit','Ich hab noch nie jemanden auf einer Liege geflogen.'],['enna','Dann stell dir vor, du fährst sie durch eine Tür. Ohne den Rahmen mitzunehmen.']
 ],[],'Gurte prüfen')
}
function plot(note=''){
 if(known('course'))return say('Der Kurs zur ALBATROS ist gespeichert.',true);
 box('Radar / Gespeicherte Flugbahn',note||'Trümmer der KEPLER kreuzen unseren Kurs. Auf welchem Weg kommen wir durch die Lücke? Die orangefarbenen Teile treiben auf die Flugbahnen zu.',[
  ['1 · Oberer Bogen',()=>plot('Da treibt ein Stück der Tragfläche. Ich hätte die KEPLER lieber in guter Erinnerung.')],
  ['2 · Mittlerer Bogen',()=>{mark('course');ping();refreshFlight();say('Kurs steht. Den Rest übernehme ich.',true)}],
  ['3 · Unterer Bogen',()=>plot('Auf dieser Strecke liegt ein Triebwerk. Versuch es etwas höher.')],
  ['ARI, beschreib mir das Bild.',()=>plot('Oben treibt die Tragfläche. Weiter unten liegt ein Triebwerk. Dazwischen ist alles frei.')]
 ]);
 const route=document.createElement('div');route.innerHTML=`<svg class="trajectory" viewBox="0 0 400 121" role="img" aria-label="Tragfläche auf der oberen Flugbahn, Triebwerk auf der unteren. Der mittlere Weg ist frei.">
 <path d="M0 121V73Q45 61 108 121" fill="#234365"/>
 <g stroke="#68e4d9" stroke-width="2" fill="none">
 <path d="M32 74C89 0 250 0 356 44"/><path d="M32 74Q193 49 356 44"/><path d="M32 74Q210 131 356 44"/></g>
 <g fill="#b75836" stroke="#ffb170" stroke-width="2">
  <g class="debris wing"><path d="M161 22l13-16 13 3-6 7 11 5-7 5-11-6-5 5z"/><path d="M171 14l9 1" stroke="#391f30"/></g>
  <g class="debris motor"><path d="M183 86h15l6 5v8l-6 4h-15z"/><path d="M183 87v15m7-16v17m7-14v11" stroke="#4c2633"/></g>
 </g>
 <circle cx="32" cy="74" r="4" fill="white"/><circle cx="356" cy="44" r="6" fill="#ffb772"/>
 <g fill="#e1fff9" font-size="15"><text x="8" y="100">MÖWE</text><text x="310" y="90">ALBATROS</text>
 <text x="101" y="19">1</text><text x="101" y="57">2</text><text x="101" y="108">3</text></g></svg>`;$('content').children[0].append(route)
}
function launch(){
 if(!known('seat')||!known('course'))return say(task()[0],true);
 box('MÖWE / Startfreigabe',[['radio','Da! Direkt über dem Horizont.'],['ari','Wir können starten. Soll ich den kürzesten Weg nehmen?'],['suit','Was spürt man auf dem kürzesten Weg?'],['ari','Seine sämtlichen Knochen.']],[
  ['Sanft abheben',()=>startFilm('launch')],
  ['Den kürzesten Weg nehmen',()=>say('Als Sanitäter lege ich hiermit Einspruch ein.')]
 ],'Noch warten')
}
function radioCall(){
 mark('call');
 box('ALBATROS / Landefunk',[
  ['radio','Ich habe die Freigabe. A ist am nächsten. Da müssten wir die Leiter hoch.'],
  ['suit','Mit der Liege? Was gibt’s sonst noch?'],
  ['radio','B hat eine ebene Plattform. In C steht noch eine Kapsel.'],
  ['enna','Wenn ich einen Wunsch frei habe, streicht die Leiter.']
 ],[],'Schleuse wählen')
}
function selectPort(n){
 if(!known('call'))return say('Erst funken. Ich will wissen, was uns hinter dem Tor erwartet.');
 f.port=n;storeFlight();refreshFlight();
 if(n===2)return align();
 say(n===1?'Hinter A kommt eine Leiter. Die Liege nehmen wir mit.':'Die letzte Kapsel steht noch in C. Wir brauchen eine freie Schleuse.')
}
const direction=['oben','rechts','unten','links'];
function align(){
 if(f.port!==2||!known('call'))return say(task()[0],true);
 box('Schleuse B / Ausrichten','Beide gelben Dreiecke müssen auf derselben Seite stehen. Drehe dazu die MÖWE.',[
  ['Andocken',()=>f.turn===3?startFilm('dock'):say('Die Markierungen stehen noch versetzt. Wir bleiben auf Abstand.',true)]
 ],'Abstand halten');
 const panel=document.createElement('div');panel.className='dial';
 const screen=document.createElement('div');screen.className='screen';panel.append(screen);
 function ring(angle){
  return '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="33" fill="#112639" stroke="#72eadb" stroke-width="3"/><g transform="rotate('+angle*90+' 40 40)"><path d="M31 12H49L40 26Z" fill="#ffc16b"/><path d="M39 2H41V10H39Z" fill="white"/></g><circle cx="40" cy="40" r="9" stroke="#619abc" fill="none"/></svg>'
 }
 function update(turn){
  f.turn=(f.turn+turn+4)%4;storeFlight();
  screen.innerHTML='Tor<br>links'+ring(3)+ring(f.turn)+'MÖWE<br>'+direction[f.turn];
  screen.setAttribute('aria-label','Tor links, MÖWE '+direction[f.turn]);if(turn)ping(f.turn===3?900:380)
 }
 screen.setAttribute('aria-live','polite');
 button(panel,'Links drehen',()=>update(-1));button(panel,'Rechts drehen',()=>update(1));
 $('content').children[1].append(panel);update(0)
}
function locker(){
 if(known('tools'))return say('Ich habe genommen, was wir brauchen. Der Rest passt sowieso nicht in meine Taschen.');
 box('Werkzeugschrank','Auf zwei schmalen Schienen sind kleine Kufen eingeritzt. Eine breite Schiene trägt das Zeichen einer Kiste.',[
  ['Schmale Schienen nehmen',()=>{mark('tools');refreshFlight();say('Zwei Schienen. Die gelben Enden gehören zur Tür der MÖWE.')}],
  ['Breite Schiene nehmen',()=>say('Die ist für Fracht. Das Thema hatten wir gerade erst.')]
 ])
}
function platform(item){
 if(known('safe'))return say('Die Liege ist schon auf der Krankenstation.');
 if(known('secured'))return say('Beide Riegel halten. Am Pult kann ich die Liege holen.');
 if(known('fitted')){
  if(item!=='tool')return say('Der rechte Riegel klemmt. Eine Vierteldrehung mit dem Multitool sollte reichen.');
  actor.pose='repair';mark('secured');refreshFlight();ping(790);return say('Beide Riegel fest. Jetzt ans Pult.')
 }
 mark('rails');refreshFlight();
 if(item!=='pair'||!known('tools'))return say(known('tools')?'Die Schienen aus dem Schrank passen in die beiden Rillen.':'Zwei Rillen für die Kufen. Aber die Schienen fehlen.');
 box('Plattform / Kufen','Die gelben Enden müssen zur Tür der MÖWE zeigen. In welche Richtung lege ich die Schienen?',[
  ['Nach links',()=>{mark('fitted');refreshFlight();say('Links eingerastet. Rechts klemmt der Riegel. Gut, dass ich das Multitool habe.')}],
  ['Nach rechts',()=>say('So rollen wir die Liege gegen den Anschlag. Ich drehe die Schienen um.')]
 ])
}
function cargoDesk(){
 if(known('safe'))return say('Jona ist bei Enna. Ich sollte auf die Brücke gehen.');
 if(!known('secured'))return say('Die Plattform ist nicht gesichert. Prüfe beide Rillen unter dem grünen Kreuz.',true);
 box('Schleuse B / Transport',[
  ['suit','Enna? Die Schienen liegen. Wenn du so weit bist, hole ich euch rüber.'],
  ['enna','Ja. Und sobald die Tür aufgeht, sagst du den Leuten, dass ich noch selbst reden kann.'],
  ['suit','Versprochen.']
 ],[['Liege herüberholen',()=>startFilm('transfer')]],'Warten')
}
function goBridge(){
 if(!known('safe'))return say('Erst Enna. Die Brücke läuft mir nicht weg.');
 const first=!known('helm');arrive('helm',43,1);mark('helm');
 if(first)box('ALBATROS / Brücke',[
  ['radio','Enna ist auf der Krankenstation. Die Ärztin fragt, wer ihr das Bein geschient hat.'],
  ['suit','In welchem Tonfall?'],['radio','Sie sagt, du kannst dir morgen freinehmen.'],
  ['ari','Am Funkgerät liegt noch eine Meldung für dich.']
 ],[],'Umsehen')
}
function rescueRadio(){
 if(known('roster'))return say('Alle von der KEPLER sind an Bord. Ich könnte diesen Satz noch zwölfmal hören.');
 if(known('traffic'))return tally();
 mark('traffic');
 box('Brücke / Letzte Suchmeldung',[
  ['ari','Alle Rettungskapseln sind zurück. Bis auf zwei. Die Suche nach null drei und null sieben läuft noch.'],
  ['suit','Die können lange suchen. Die Kapseln haben wir unten gelassen.'],
  ['ari','Sag der Leitstelle, wie viele Menschen aus jeder Kapsel mit uns angekommen sind.'],
  ['suit','Endlich mal eine Aufgabe aus meiner Ausbildung.']
 ],[['Liste öffnen',()=>tally()]],'Später')
}
function tally(note=''){
 function add(key){f[key]=(f[key]+1)%4;storeFlight();tally()}
 function confirm(){
  if(f.n3+f.n7!==3)return tally('Die Summe stimmt nicht. Wir waren zu dritt in der MÖWE.');
  if(f.n3!==1)return tally('Das passt nicht zum Funkprotokoll. In Sieben waren Jona und Enna.');
  mark('roster');refreshFlight();ping(940);
  box('Brücke / Empfang bestätigt',[
   ['ari','Alle von der KEPLER sind an Bord. Niemand ist mehr auf Kharon.'],
   ['suit','Kannst du das bitte wiederholen?'],
   ['ari','Niemand ist mehr auf Kharon.']
  ],[],'Heimkurs vorbereiten')
 }
 box('Angekommen mit der MÖWE',note||'Wie viele Personen kamen aus welcher Kapsel? Tippe auf die Zeilen, um die Zahlen zu ändern.',[
  ['Kapsel 03 · '+f.n3,()=>add('n3')],['Kapsel 07 · '+f.n7,()=>add('n7')],
  ['Funkprotokoll lesen',()=>tally('03 · Sanitäter, allein an der Absturzstelle.|07 · Jona und Enna, Silberschlucht.')],
  ['Meldung senden',confirm]
 ])
}
function coffee(){
 if(known('coffee'))return say('Drei Becher. Zwei Hände. Ich brauche schon wieder einen Plan.');
 mark('coffee');box('Brücke / Kaffeekanne',[
  ['suit','Jona, Kaffee?'],['radio','Schwarz. Enna nimmt auch einen.'],
  ['suit','Sie hat doch bestimmt gerade erst …'],['enna','Ich kann noch selbst reden. Ja, bitte.']
 ],[],'Drei Becher füllen')
}
function homeCourse(){
 if(!known('roster'))return say('Solange noch jemand vermisst wird, fliegen wir nicht. Ich prüfe den Funk.');
 box('ALBATROS / Heimkurs',[
  ['ari','Kurs zur Erde berechnet. Soll ich dir die Einzelheiten erklären?'],
  ['suit','Auf Mensch, bitte.'],['ari','Wir können nach Hause.']
 ],[['Heimflug beginnen',()=>startFilm('home')]],'Noch hierbleiben')
}
function epilogue(){
 box('Einige Wochen später',[
  ['radio','Ich sehe die Küste. Da unten, unter den Wolken.'],['enna',known('coffee')?'Der Kaffee war übrigens grauenhaft. Danke.':'Wenn du wieder Dienst hast, bring ich dir die Schiene zurück.'],
  ['ari','Für morgen habe ich dich zum Aufbaukurs Raumschifftechnik angemeldet.'],
  ['suit','Wie lange?'],['ari','Sechs Stunden.'],['suit','Und der Beamer?'],['ari','Ist angeschlossen.']
 ],[],'Ende')
}
function startFilm(kind){
 quietFlight();walkTo=null;selected='';show=false;displayTargets(false);
 const len={launch:8600,dock:3700,transfer:4300,home:9800}[kind];
 film={kind,start:sceneTime,len:matchMedia('(prefers-reduced-motion: reduce)').matches?120:len};
 $('game').classList.add('film');$('skip').hidden=false;$('skip').focus();$('points').replaceChildren();ping(kind==='launch'?90:170,.72)
}
function endFilm(){
 if(!film)return;
 const kind=film.kind;film=null;$('game').classList.remove('film');$('skip').hidden=true;
 if(kind==='launch'){
  mark('launch');arrive('orbit');say('Da ist sie. Die ALBATROS. Sie hat auf uns gewartet.')
 }else if(kind==='dock'){
  mark('dock');arrive('bay',60);say('Ich gehe vor. Jona, bleib kurz bei Enna.')
 }else if(kind==='transfer'){
  mark('safe');arrive('bay',311);say('Die beiden sind auf dem Weg zur Krankenstation. Rechts geht es zur Brücke.')
 }else{
  mark('home');arrive('home');paintFlight(sceneTime);epilogue()
 }
}
const actionSet=()=>({
 pit:[
  ['Bordfunk',[370,111,85,80],ennaCheck,'talk'],['Radar',[20,110,91,80],plot,'pin'],['Start',[133,111,214,78],launch,'go']
 ],
 orbit:[
  ['Landefunk',null,radioCall,'talk'],['Ausrichten',null,align,'use'],['Schleuse B',[211,77,58,50],()=>selectPort(2),'go','B'],
  ['Schleuse A',[145,77,59,50],()=>selectPort(1),'go','A'],['Schleuse C',[277,77,59,50],()=>selectPort(3),'go','C'],
  ['Rückkehrschiff',null,()=>say('16 Wochen habe ich die ALBATROS jeden Morgen durchs Fenster gesehen. So schön war sie noch nie.'),'look']
 ],
 bay:[
  ['MÖWE',[3,47,63,100],()=>say(known('safe')?'Danke, kleiner Vogel.':'Hinter der orangen Tür warten Enna und Jona in der MÖWE.'),'look'],
  ['Schrank',[73,45,81,104],locker,'open'],['Pult',[173,97,128,56],cargoDesk,'use'],
  ['Plattform',[309,115,93,42],platform,'use'],['Zur Brücke',[406,44,74,108],goBridge,'go'],
  ['Fenster',[163,39,186,56],()=>say('Von oben erkennt man nicht, wie tief diese Schlucht ist.'),'look']
 ],
 helm:[
  ['Funkgerät',[66,84,53,71],rescueRadio,'talk'],['Heimkurs',[308,87,111,70],homeCourse,'go'],
  ['Kaffee',[424,88,56,40],coffee,'take'],['Zur Schleuse',[0,47,55,110],()=>arrive('bay',420,-1),'go'],
  ['Bank',[160,129,124,27],()=>say('Ich setze mich jetzt besser nicht hin. Sonst schlafe ich ein.'),'look'],
  ['Sterne',[196,32,74,87],()=>say('Von einem dieser Punkte sind wir mal losgeflogen.'),'look']
 ],
 home:[
  ['Schlussdialog',null,epilogue,'talk'],['Flugbuch',null,flightBook,'open'],['Bordmenü',null,menuFlight,'menu']
 ]
})[f.room];
const observations={
 'Bordfunk':'Ennas Sprechknopf blinkt. Sie wartet auf meinen Anruf.',
 'Radar':'Auf dem Schirm ziehen Trümmer an der MÖWE vorbei.',
 'Start':'Zwei Startprogramme. Bei einem davon würde ich vorher die Zähne zusammenbeißen.',
 'Schleuse A':'An der ersten Schleuse ist schon eine Fähre.',
 'Schleuse B':'Ein ebener Zugang. Der Boden hat zwei Rillen.',
 'Schleuse C':'Eine Treppe. Der Konstrukteur ist offenbar noch nie mit einer Liege verreist.',
 'Schrank':'Zwei schmale Halter und eine breite Schiene für Fracht.',
 'Plattform':'Zwei Rillen führen von der MÖWE zum grünen Kreuz.',
 'Pult':'Das Pult steuert die Übergabe aus der MÖWE.',
 'Zur Brücke':'Hinter der Schleuse führt der Gang zur Brücke.',
 'Funkgerät':'Das Licht für eingehende Meldungen blinkt.',
 'Heimkurs':'Hier stelle ich den Kurs zur Erde ein.',
 'Kaffee':'Die einzige Maschine, für die ich die vollständige Ausbildung habe.',
 'Zur Schleuse':'Der Gang führt zur MÖWE zurück.'
};
function focusText(){return selected==='look'?'Ansehen …':selected?(selected==='pair'?'Schienen':'Multitool')+' mit …':({pit:'Cockpit der MÖWE',orbit:'Anflug auf die ALBATROS',bay:'An Bord der ALBATROS',helm:'Brücke der ALBATROS',home:'Ende · Kepler 03'})[f.room]}
function refreshFlight(){
 $('place').textContent=locations[f.room];$('action').textContent=focusText();
 const roomChanged=$('world').dataset.room!==f.room;
 $('world').dataset.room=f.room;
 $('inspect').hidden=f.room==='home';$('inspect').setAttribute('aria-pressed',selected==='look');
 $('detect').hidden=f.room==='home';
 $('goal').textContent=task()[0];$('crew').textContent=known('roster')?'Alle da':'3 / 3';
 const points=$('points'),keys=$('choices');points.replaceChildren();keys.replaceChildren();
 $('targets').replaceChildren();displayTargets(show);
 panButtons();
 if(roomChanged)trackActor(actor.x,true);
 const list=actionSet();
 function use(entry){
  if(film||dialog.open)return;
  quietFlight();walkTo=null;
  const [name,rect,fn,kind]=entry,item=selected;
  selected='';show=false;displayTargets(false);
  if(item==='look'){
   refreshFlight();
   if(kind==='look')return fn();
   if(name==='Plattform'&&known('fitted'))return say(known('secured')?'Beide Riegel sitzen.':'Der rechte Riegel steht noch hoch.');
   if(name==='Schrank'&&known('tools'))return say('Nur die breite Schiene für Fracht ist noch da.');
   if(name==='Funkgerät'&&known('roster'))return say('Die Suche ist beendet. Endlich Ruhe.');
   if(name==='Bordfunk'&&known('seat'))return say('Enna ist bereit.');
   if(name==='Landefunk')return say('Der Funk steht auf dem Kanal der ALBATROS.');
   if(name==='Ausrichten')return say('Die Dreiecke zeigen die Stellung von Schleuse und Fähre.');
   return say(observations[name]||'Das kenne ich schon.')
  }
  const run=()=>{
   if(item&&fn!==platform)return say(f.room==='bay'?'Das brauche ich an der Plattform unter dem Kreuz.':'Die ALBATROS funktioniert. Ich würde das gern so lassen.');
   if(fn===platform)fn(item);else fn()
  };
  if(rect&&['bay','helm'].includes(f.room)){
   const mid=rect[0]+rect[2]/2;
   refreshFlight();
   walkTo={x:Math.min(450,Math.max(28,mid+(actor.x>mid?21:-21))),mid,run};
   $('action').textContent=name
  }else{refreshFlight();run()}
 }
 for(const entry of list){
  const [name,rect,fn,ic,marking]=entry;
  if(!rect)continue;
  targetButton(name,()=>use(entry));
  const [x,y,w,h]=rect;
  const b=button(points,'',()=>use(entry),'spot '+(marking?'target'+(marking==='ABC'[f.port-1]?' active':''):ic==='go'&&f.room!=='pit'&&fn!==homeCourse?'exit'+(x<10?' left':''):''));
  b.setAttribute('aria-label',name);if(marking)b.dataset.mark=marking;
  Object.assign(b.style,{left:x/4.8+'%',top:y/2+'%',width:w/4.8+'%',height:h/2+'%'});
  b.onpointerenter=()=>{$('action').textContent=(selected?focusText().slice(0,-1):'')+name};
  b.onpointerleave=()=>{$('action').textContent=focusText()}
 }
 // The same bottom row holds only items in walkable scenes and instruments in flight.
 if(['pit','orbit','home'].includes(f.room)){
  for(const entry of list){
   const [name,rect,,ic]=entry;
   if(f.room==='orbit'&&(rect||ic==='look'))continue;
   const b=button(keys,name,()=>use(entry),ic==='go'?'main':'');
   b.innerHTML='<i>'+icon(ic)+'</i>'+name
  }
  if(f.room==='orbit')targetButton('Rückkehrschiff',()=>use(list[list.length-1]))
 }else{
  const inventory=[['tool','Multitool']];
  if(known('tools')&&!known('fitted'))inventory.push(['pair','Schienen']);
  for(const [id,name]of inventory){
   const b=itemButton(id==='pair'?'rails':'tool',name,()=>{
    if(film||dialog.open)return;
    walkTo=null;quietFlight();
    if(selected==='look'){
     selected='';refreshFlight();
     return say(id==='pair'?'Zwei schmale Schienen mit gelben Enden.':'Mein Multitool. Inzwischen könnte ich damit vermutlich Dienst machen.')
    }
    selected=selected===id?'':id;refreshFlight()
   });
   b.setAttribute('aria-pressed',selected===id);keys.append(b)
  }
 }
}
function frameFlight(time){
 const dt=Math.min(120,time-(previousFrame??time));previousFrame=time;
 if(!document.hidden&&!dialog.open){
  sceneTime+=dt;
  if(film?.kind==='transfer')trackActor(transferX((sceneTime-film.start)/film.len));
  if(film&&sceneTime-film.start>=film.len)endFilm();
  if(walkTo){
   const dx=walkTo.x-actor.x,step=Math.min(Math.abs(dx),.112*dt);
   actor.stride=Math.min(1,actor.stride+dt/115);actor.phase+=step*Math.PI*suitUnits/(stepLength*59);
   actor.face=Math.sign(dx)||actor.face;actor.x+=step*actor.face;
   trackActor(actor.x);
   if(Math.abs(dx)<=step){
    const dest=walkTo;walkTo=null;actor.face=actor.x<dest.mid?1:-1;actor.pose='use';actor.act=sceneTime;
    f.x=actor.x;f.face=actor.face;storeFlight();refreshFlight();dest.run()
   }
  }else actor.stride=Math.max(0,actor.stride-dt/115);
  if(until<sceneTime)$('speech').hidden=true
 }
 if(!document.hidden)paintFlight(sceneTime);
 requestAnimationFrame(frameFlight)
}
$('canvas').onclick=e=>{
 if(film||!['bay','helm'].includes(f.room))return;
 if(selected){const observing=selected==='look';selected='';refreshFlight();return say(observing?'Ein sauberer Boden. Das habe ich vermisst.':'Hier passt das nicht.')}
 quietFlight();selected='';refreshFlight();
 const b=$('canvas').getBoundingClientRect(),x=Math.max(22,Math.min(458,(e.clientX-b.left)*480/b.width));
 walkTo={x,mid:x+actor.face,run(){}}
};
$('skip').onclick=endFilm;
$('ari').onclick=help;$('stats').onclick=flightBook;$('menu').onclick=menuFlight;
$('detect').onclick=()=>{show=!show;displayTargets(show)};
$('inspect').onclick=()=>{
 if(film||dialog.open)return;
 walkTo=null;quietFlight();selected=selected==='look'?'':'look';refreshFlight()
};
window.addEventListener?.('resize',()=>{trackActor(actor.x,true);panButtons()});
$('sound').innerHTML=icon('mute');
$('sound').onclick=()=>{
 try{
  audioBus??=new AudioContext();soundOn=!soundOn;
  if(soundOn)audioBus.resume();else audioBus.suspend();
  $('sound').innerHTML=icon(soundOn?'sound':'mute');$('sound').setAttribute('aria-label',soundOn?'Geräusche ausschalten':'Geräusche einschalten');
  $('sound').setAttribute('aria-pressed',soundOn);ping()
 }catch{say('Die Geräusche sind hier nicht verfügbar.')}
};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{say('Vollbild ist in diesem Browser nicht verfügbar.')}};
dialog.oncancel=e=>{if(!f.started)e.preventDefault();else speech.stop()};
document.addEventListener('keydown',e=>{
 if(dialog.open||film)return;
 if(e.key==='Escape'){show=false;walkTo=null;selected='';quietFlight();refreshFlight()}
 if(e.code==='Space'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();$('detect').onclick()}
});
refreshFlight();requestAnimationFrame(frameFlight);
if(location.hash==='#abflug')fromCockpit();
else if(!f.started)intro()
