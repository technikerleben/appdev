'use strict';
const freshFlight=()=>({room:'pit',x:60,face:1,port:0,turn:0,log:[],n3:0,n7:0});
const flightRooms={pit:'MÖWE · Cockpit',orbit:'Kharon IV',bay:'Schleuse B',helm:'Brücke',home:'Heimkehr'};
function validFlight(f){
 return !!f&&Object.hasOwn(flightRooms,f.room)&&Array.isArray(f.log)
}
function createFlight(f,initial){
effects.scene(f.room);
const speaker={ari:'ARI',suit:'Ich',radio:'Jona',enna:'Enna'};
let show=false,selected='',walkTo=null,sceneTime=0,previousFrame,film=null,until=0;
const actor={player:true,x:f.x,y:174,face:f.face,phase:0,act:-1200,stride:0};
const known=id=>f.log.includes(id);
const {paintFlight,transferX}=createFlightView(known);
const canLaunch=()=>known('seat')&&known('course');
function mark(id){if(!known(id))f.log.push(id);save()}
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
 night:'Die Kamera zeigt drei Lichtpulse in der Schlucht. Im vierten Takt blitzt es auf der Nachtseite von Kharon IV.',
 tape:'Wir haben das Klopfen aus der Schlucht mitgenommen. Was dort nach dem Start leuchtete, wissen wir nicht.',
 coffee:'Jona nimmt seinen Kaffee schwarz. Enna hat noch nie einen Becher abgelehnt.',
 home:'Wir sind zu Hause.'
};
function task(){
 if(f.room==='home')return ['Willkommen zu Hause.','Das Flugbuch hält eure Reise fest.'];
 if(f.room==='pit'){
  if(!known('seat'))return ['Frag Enna, ob sie bereit ist.','Benutze den Sprechknopf rechts im Cockpit. Ennas Hüfte rutscht. Welcher Verschluss liegt dort?'];
  if(!known('course'))return ['Prüfe den gespeicherten Kurs am Radar.','Öffne links das Radar. Der mittlere Bogen führt durch die Lücke im Trümmerfeld.'];
  return ['Gib das Zeichen zum Start.','Drücke auf „Flug starten“ in der Mitte des Cockpits.']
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
 effects.tone(freq,duration,.035)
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
function confirmRestart(){
 box('Neustart','Zum Cockpit vor dem Abflug zurückkehren? Dein Fortschritt aus Kapitel III bleibt erhalten.',[
  ['Neu starten',()=>{effects.stopMusic();Object.assign(f,freshFlight());arrive('pit')}]
 ],'Abbrechen')
}
// The roster stores that a report exists. Its content stays secret until played.
const report=()=>known('night')?'night':known('tape')?'tape':'';
function flightBook(){
 const unplayed=report()&&!known('played');
 const list=f.log.map(id=>unplayed&&id===report()?'Neue Aufnahme am Funkgerät.':notes[id]).filter(Boolean);
 box('Flugbuch / MÖWE',[...(prefs.hints?[task()[0]]:[]),...list.reverse()].join('|')||'Noch keine Einträge.',
  report()?[[(unplayed?'Neue Aufnahme ':'Aufnahme ')+(known('night')?'ansehen':'anhören'),()=>kharonCall('Schließen')]]:[],'Schließen')
}
function help(){
 if(!prefs.hints)return;
 box('ARI / Bordfunk',task()[0],[['Auf Mensch, bitte.',()=>box('ARI / Hinweis',task()[1],[],'Danke')]],'Funk beenden')
}
function menuFlight(){
 walkTo=null;quietFlight();
 openBoard('IV · '+flightRooms[f.room],saveMessage(),[
  ...(typeof oneTrip==='undefined'?[]:oneTrip.switchOption()),
  ['Steuerung',()=>box('Steuerung','Tippe auf ein Objekt oder auf ein Instrument. „Ansehen“ zeigt Details. Wähle für eine Reparatur erst einen Gegenstand und dann sein Ziel.'+(prefs.hints?'|„Ziele“ zeigt anklickbare Stellen. ARI gibt Hinweise.':''))],
  ['Flugbuch',flightBook],
  ['Kapitel IV neu starten',confirmRestart],
  ['Ganzes Spiel neu starten',()=>box('Neustart','Zurück zur Notlandung? Der gesamte Spielfortschritt geht verloren.',[['Neu starten',restartCampaign]],'Abbrechen')]
 ],()=>{show=false;refreshFlight()})
}
function arrive(room,x=60,face=1){
 effects.scene(room);show=false;f.room=room;f.x=x;f.face=face;walkTo=null;selected='';
 Object.assign(actor,{x,face,stride:0,act:-2000});
 save();refreshFlight();trackActor(actor.x,true);quietFlight()
}
// Enna describes the fault. A button only shows a state that Jona has checked.
function ennaCheck(tried=[]){
 if(known('seat'))return say('Enna ist bereit. Ich bin noch unentschlossen.');
 const places=['Kopfende','Mitte','Fußende'];
 const last=tried.at(-1);
 box('MÖWE / Platz drei',tried.length?[
  ['radio','Der Verschluss am '+places[last]+' hält.'],
  ['enna','Sag ich doch. Wenn ich mich abstütze, rutscht meine Hüfte zur Seite.'],
  ['radio','Wo soll ich noch mal nachsehen?']
 ]:[
  ['suit','Enna? Wie sitzt die Schiene?'],['enna','Gut.'],['suit','Das hatten wir schon.'],
  ['enna','Sie drückt ein bisschen. Und wenn ich mich abstütze, rutscht meine Hüfte zur Seite.'],
  ['radio','Einer der drei Verschlüsse gibt nach. Welchen soll ich nachziehen?']
 ],places.map((place,i)=>[place+(tried.includes(i)?' · fest':''),()=>{
  if(i!==1)return ennaCheck([...tried.filter(k=>k!==i),i]);
  mark('seat');refreshFlight();ping(840);
  say('Der mittlere Verschluss rastet ein. „Jetzt sitzt alles“, sagt Enna. „Flieg so, als würdest du mich durch eine Tür schieben.“ '+(known('course')?'ARI erteilt die Startfreigabe.':'Jetzt fehlt noch der Kurs.'))
 }]),'Später')
}
function plot(note=''){
 if(known('course'))return say('Der Kurs zur ALBATROS ist gespeichert.',true);
 box('Radar / Gespeicherte Flugbahn',note||'Trümmer der KEPLER kreuzen unseren Kurs. Auf welchem Weg kommen wir durch die Lücke? Die orangefarbenen Teile treiben auf die Flugbahnen zu.',[
  ['1 · Oberer Bogen',()=>plot('Da treibt ein Stück der Tragfläche. Ich hätte die KEPLER lieber in guter Erinnerung.')],
  ['2 · Mittlerer Bogen',()=>{mark('course');ping();refreshFlight();say('Kurs gespeichert. '+(known('seat')?'Startfreigabe erteilt. Du hast das Steuer.':'Die Gurte sind noch nicht geprüft.'),true)}],
  ['3 · Unterer Bogen',()=>plot('Auf dieser Strecke liegt ein Triebwerk.')],
  ...(prefs.hints?[['ARI, beschreib mir das Bild.',()=>plot('Oben treibt die Tragfläche. Weiter unten liegt ein Triebwerk. Dazwischen ist alles frei.')]]:[])
 ]);
 const route=document.createElement('div');route.innerHTML=`<svg class="trajectory" viewBox="0 0 400 121" role="img" aria-label="Tragfläche auf der oberen Flugbahn, Triebwerk auf der unteren.">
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
 if(!canLaunch())return say(prefs.hints?task()[0]:'Der Start ist noch gesperrt.',prefs.hints);
 startFilm('launch')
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
 f.port=n;save();refreshFlight();
 if(n===2)return align();
 say(n===1?'Hinter A kommt eine Leiter. Die Liege nehmen wir mit.':'Die letzte Kapsel steht noch in C. Wir brauchen eine freie Schleuse.')
}
const direction=['oben','rechts','unten','links'];
function align(){
 if(f.port!==2||!known('call'))return say(prefs.hints?task()[0]:'Keine Freigabe für diese Schleuse.',prefs.hints);
 box('Schleuse B / Ausrichten','Beide gelben Dreiecke müssen auf derselben Seite stehen. Drehe dazu die MÖWE.',[
  ['Andocken',()=>f.turn===3?startFilm('dock'):say(prefs.hints?'Die Markierungen stehen noch versetzt. Wir bleiben auf Abstand.':'Andocken abgebrochen.',prefs.hints)]
 ],'Abstand halten');
 const panel=document.createElement('div');panel.className='dial';
 const screen=document.createElement('div');screen.className='screen';panel.append(screen);
 function ring(angle){
  return '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="33" fill="#112639" stroke="#72eadb" stroke-width="3"/><g transform="rotate('+angle*90+' 40 40)"><path d="M31 12H49L40 26Z" fill="#ffc16b"/><path d="M39 2H41V10H39Z" fill="white"/></g><circle cx="40" cy="40" r="9" stroke="#619abc" fill="none"/></svg>'
 }
 function update(turn){
  f.turn=(f.turn+turn+4)%4;save();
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
 if(!known('secured'))return say(prefs.hints?'Die Plattform ist nicht gesichert. Prüfe beide Rillen unter dem grünen Kreuz.':'Die Plattform ist nicht gesichert.',prefs.hints);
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
  ['ari',prefs.hints?'Am Funkgerät liegt noch eine Meldung für dich.':'Willkommen zurück an Bord.']
 ],[],'Umsehen')
}
function rescueRadio(){
 if(known('night')||known('tape'))return kharonCall();
 if(known('roster'))return say('Alle von der KEPLER sind an Bord. Ich könnte diesen Satz noch zwölfmal hören.');
 if(known('traffic'))return tally();
 mark('traffic');
 box('Brücke / Letzte Suchmeldung',[
  ['ari','Alle Rettungskapseln sind zurück. Bis auf zwei. Die Suche nach null drei und null sieben läuft noch.'],
  ['suit','Die können lange suchen. Die Kapseln haben wir unten gelassen.'],
  ['ari',prefs.hints?'Sag der Leitstelle, wie viele Menschen aus jeder Kapsel mit uns angekommen sind.':'Die Leitstelle wartet auf unsere Meldung.'],
  ['suit','Endlich mal eine Aufgabe aus meiner Ausbildung.']
 ],[['Liste öffnen',()=>tally()]],'Später')
}
function kharonCall(back='Heimkurs vorbereiten'){
 const night=known('night');
 if(!known('played'))mark('played');
 box(night?'MÖWE / Die letzte Aufnahme':'Anzug / Die Klopfprobe',night?[
  ['enna','Siehst du das? Dreimal Licht in der Schlucht. Genau wie bei deinem Versuch.'],
  ['radio','Halt das Bild an. Da hinten. Auf der Nachtseite.'],
  ['suit','Noch ein Licht. Wie weit ist das weg?'],
  ['ari','Viertausend Kilometer.'],
  ['enna','Spiel es noch mal ab. Achte auf die Pause.']
 ]:[
  ['enna','Ich habe deine Aufnahme bestimmt zwanzigmal abgespielt.'],
  ['radio','Ich weiß. Mein Bett steht neben deinem.'],
  ['enna','Was die Pilze wohl machen, jetzt, wo keiner mehr klopft?'],
  ['suit','Ich hab gerade die Bilder vom Start durchgesehen. Nur Sterne und Schrott.'],
  ['radio','Ich weiß. Ich hab dich gebeten, die Kamera vorn zu lassen.']
 ],[],back);
 const strip=document.createElement('div');strip.className='nightRecord';
 if(night){
  strip.setAttribute('role','img');
  strip.setAttribute('aria-label','In den ersten drei Takten leuchtet die Schlucht. Im vierten leuchtet die Nachtseite.');
  for(const [label,pattern] of [['Schlucht',initialBeats],['Nachtseite',replyBeats(initialBeats)]]){
   const row=document.createElement('div');row.className='beatRow';
   const name=document.createElement('span');name.className='beatLabel';name.textContent=label;row.append(name);
   for(const bit of pattern){
    const light=document.createElement('span');light.className=bit==='1'?'lit':'';
    light.textContent=bit==='1'?'Licht':'–';row.append(light)
   }
   strip.append(row)
  }
 }else{
  strip.textContent='Aufnahme · Stille, Stille, Stille, ein Schlag auf Stein.';
  globalThis.setTimeout?.(()=>{
   if(dialog.open&&$('content').children[0]?.children[0]===strip)rockKnock()
  },960)
 }
 $('content').children[0].append(strip)
}
function tally(note=''){
 function add(key){f[key]=(f[key]+1)%4;save();tally()}
 function confirm(){
  if(f.n3+f.n7!==3)return tally(prefs.hints?'Die Summe stimmt nicht. Wir waren zu dritt in der MÖWE.':'Die Summe stimmt nicht.');
  if(f.n3!==1)return tally(prefs.hints?'Das passt nicht zum Funkprotokoll. In Sieben waren Jona und Enna.':'Das passt nicht zum Funkprotokoll.');
  // Commit the observation with the roster so a reload cannot lose the optional scene.
  const found=seen('watch')?'night':seen('forward')?'tape':null;
  if(found&&!known(found))f.log.push(found);
  mark('roster');refreshFlight();ping(940);
  box('Brücke / Empfang bestätigt',[
   ['ari','Alle von der KEPLER sind an Bord. Niemand ist mehr auf Kharon.'],
   ['suit','Kannst du das bitte wiederholen?'],
   ['ari','Niemand ist mehr auf Kharon.'],
   ...(found?[['enna',found==='night'?'Warte. Ich habe die Aufnahme vom Start.':'Hast du die Aufnahme vom Fels noch?']]:[])
  ],found?[[found==='night'?'Aufnahme ansehen':'Aufnahme anhören',()=>kharonCall()]]:[],'Heimkurs vorbereiten')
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
 const len={launch:15800,dock:3700,transfer:4300,home:9800}[kind];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 film={kind,start:sceneTime,len};
 if(kind==='home')effects.cue('heim');
 if(reduced)return endFilm();
 if(kind==='launch'){
  film.engine=effects.ignition();
  // One short pulse on ignition, followed by two on lift-off where supported.
  try{film.haptic=window.navigator?.vibrate?.([90,1260,100,60,180])}catch{}
 }
 $('game').classList.add('film');$('skip').hidden=false;$('skip').focus();$('points').replaceChildren();ping(kind==='launch'?90:170,.72)
}
// The warning is a choice even if animation is disabled or skipped.
function warning(skip){
 const A=s.cargo.path==='A',current=film;
 current.engine?.update(0);current.waiting=true;
 const lines=A?[['radio','Ich seh jetzt zwei.'],['suit','Zwei was?'],['radio','Weiße Striche. Eben war’s einer.']]:
  [['enna','Die Nadel fällt.'],['suit','Wie weit?'],['enna','An meinem Strich vorbei. Sie fällt noch.']];
 function retry(){
  if(!film||film!==current)return;
  current.engine?.stop();film=null;
  if(current.haptic)try{window.navigator.vibrate(0)}catch{}
  $('game').classList.remove('film');$('skip').hidden=true;
  refreshFlight();say(A?'Die Striche driften auseinander. Zurück zur Flugplanung.':'Der Druck fällt weiter. Zurück zur Flugplanung.')
 }
 function correct(){
  if(current!==film)return;
  current.corrected=true;
  const text=A?'Wieder einer.':'Da ist sie wieder.';
  box(A?'Heckspiegel':'Leitungsdruck',[[A?'radio':'enna',text]],[['Weiterfliegen',()=>{
   current.waiting=false;
   if(skip)endFilm()
  }]],null);
  instrument(false)
 }
 function instrument(failed){
  const pic=document.createElement('canvas');pic.width=1440;pic.height=675;
  pic.className='flightCheck';pic.setAttribute('role','img');
  pic.setAttribute('aria-label',A?(failed?'Versetzte Markierungen':'Markierungen deckungsgleich'):(failed?'Druck unter der Marke':'Druck stabil'));
  $('content').append(pic);loading.art.paint(pic,'gauge',A,failed);
  dialog.classList.add('flightWarning')
 }
 const actions=A?[['Schub halten',retry],['Schub zurücknehmen',correct]]:
  [['Schub begrenzen',correct],['Weiter beschleunigen',retry]];
 box(A?'Heckspiegel':'Leitungsdruck',lines,actions,null);instrument(true)
}
function endFilm(){
 if(!film)return;
 if(film.waiting)return;
 if(film.kind==='launch'&&s.cargo?.path&&!film.corrected)return warning(true);
 const kind=film.kind;film.engine?.stop();
 if(film.haptic)try{window.navigator.vibrate(0)}catch{}
 film=null;$('game').classList.remove('film');$('skip').hidden=true;
 if(kind==='launch'){
  mark('launch');arrive('orbit');say('Da ist sie. Die ALBATROS. Sie hat auf uns gewartet.')
 }else if(kind==='dock'){
  mark('dock');arrive('bay',60);say('Ich gehe vor. Jona, bleib kurz bei Enna.')
 }else if(kind==='transfer'){
  mark('safe');arrive('bay',311);say('Die beiden sind auf dem Weg zur Krankenstation. Rechts geht es zur Brücke.')
 }else{
  mark('home');arrive('home');paintFlight(sceneTime,f,actor,film);epilogue()
 }
}
const actionSet=()=>({
 pit:[
  ['Radar',[20,110,91,80],plot,'pin',[139,135,100,19]],
  ['Flug starten',[139,154,202,29],launch,'go'],
  ['Bordfunk',[370,111,85,80],()=>ennaCheck(),'talk',[239,135,102,19]]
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
 'Flug starten':'Ein großer Knopf. So sah der im Grundkurs auch aus.',
 'Schleuse A':'Hinter dem Tor führt eine Leiter nach oben.',
 'Schleuse B':'Ein ebener Zugang. Der Boden hat zwei Rillen.',
 'Schleuse C':'In der dritten Schleuse steht noch eine Kapsel.',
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
 $('place').textContent=flightRooms[f.room];$('action').textContent=focusText();
 const roomChanged=$('world').dataset.room!==f.room;
 $('world').dataset.room=f.room;
 $('inspect').hidden=f.room==='home';$('inspect').setAttribute('aria-pressed',selected==='look');

 $('goal').textContent=prefs.hints?task()[0]:'';$('crew').textContent=known('roster')?'Alle da':'3 / 3';
 const points=$('points'),keys=$('choices');points.replaceChildren();keys.replaceChildren();
 $('targets').replaceChildren();displayTargets(show);
 if(f.room==='home')$('detect').hidden=true;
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
   if(name==='Funkgerät'&&known('roster'))return say(!report()?'Die Suche ist beendet. Endlich Ruhe.':known('played')?'Die Aufnahme ist noch gespeichert.':'Das Licht blinkt wieder. Eine neue Aufnahme.');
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
  const [name,rect,fn,ic,extra]=entry,marking=f.room==='orbit'?extra:null;
  if(!rect)continue;
  targetButton(name,()=>use(entry));
  // Screen labels and physical instruments share one action and one target-list entry.
  const labelRect=f.room==='pit'&&extra;
  for(const [x,y,w,h] of labelRect?[rect,labelRect]:[rect]){
   const b=button(points,'',()=>use(entry),'spot '+(marking?'target'+(marking==='ABC'[f.port-1]?' active':''):ic==='go'&&f.room!=='pit'&&fn!==homeCourse?'exit'+(x<10?' left':''):''));
   b.setAttribute('aria-label',name);if(marking)b.dataset.mark=marking;
   Object.assign(b.style,{left:x/4.8+'%',top:y/2+'%',width:w/4.8+'%',height:h/2+'%'});
   b.onpointerenter=()=>{$('action').textContent=(selected?focusText().slice(0,-1):'')+name};
   b.onpointerleave=()=>{$('action').textContent=focusText()};
   if(labelRect&&x===labelRect[0])b.tabIndex=-1
  }
 }
 // The same bottom row holds only items in walkable scenes and instruments in flight.
 if(['pit','orbit','home'].includes(f.room)){
  for(const entry of list){
   const [name,rect,,ic]=entry;
   if(f.room==='orbit'&&(rect||ic==='look'))continue;
   const b=button(keys,name,()=>use(entry),ic==='go'?'main':'');
   if(name==='Flug starten'&&canLaunch())b.classList.add('cleared');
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
 const dt=previousFrame===undefined?0:Math.min(120,time-previousFrame);previousFrame=time;
 if(!document.hidden&&!dialog.open){
  sceneTime+=dt;
  if(film?.waiting){
   // Escape closes the native dialog. Reoffer its decision instead of bypassing it.
   film.waiting=false;
   if(film.corrected)endFilm();else warning(true);
   return
  }
  if(film?.kind==='launch'&&s.cargo?.path&&!film.corrected&&sceneTime-film.start>=.65*film.len){
   warning(false);return
  }
  if(film?.engine)film.engine.update((sceneTime-film.start)/film.len);
  if(film?.kind==='transfer')trackActor(transferX((sceneTime-film.start)/film.len));
  if(film&&sceneTime-film.start>=film.len)endFilm();
  if(walkTo){
   const dx=walkTo.x-actor.x,step=Math.min(Math.abs(dx),.112*dt);
   const before=actor.phase;
   actor.stride=Math.min(1,actor.stride+dt/115);actor.phase+=step*Math.PI*suitUnits/(stepLength*59);
   if(Math.floor(before/Math.PI)!==Math.floor(actor.phase/Math.PI))effects.step();
   actor.face=Math.sign(dx)||actor.face;actor.x+=step*actor.face;
   trackActor(actor.x);
   if(Math.abs(dx)<=step){
    const dest=walkTo;walkTo=null;actor.face=actor.x<dest.mid?1:-1;actor.pose='use';actor.act=sceneTime;
    f.x=actor.x;f.face=actor.face;save();refreshFlight();dest.run()
   }
  }else actor.stride=Math.max(0,actor.stride-dt/115);
  if(until<sceneTime)$('speech').hidden=true
 }
 if(!document.hidden)paintFlight(sceneTime,f,actor,film);

}
$('canvas').onclick=e=>{
 if(film||!['bay','helm'].includes(f.room))return;
 if(selected){const observing=selected==='look';selected='';refreshFlight();return say(observing?'Ein sauberer Boden. Das habe ich vermisst.':'Hier passt das nicht.')}
 quietFlight();selected='';refreshFlight();
 const b=$('canvas').getBoundingClientRect(),x=Math.max(22,Math.min(458,(e.clientX-b.left)*480/b.width));
 walkTo={x,mid:x+actor.face,run(){}}
};
$('skip').onclick=()=>{if(film?.kind==='home')effects.stopMusic();endFilm()};
$('ari').onclick=help;$('flightStats').onclick=flightBook;$('menu').onclick=menuFlight;
$('detect').onclick=()=>{
 if(!prefs.hints||f.room==='home')return;
 show=!show;displayTargets(show)
};
$('inspect').onclick=()=>{
 if(film||dialog.open)return;
 walkTo=null;quietFlight();selected=selected==='look'?'':'look';refreshFlight()
};
function keydown(e){
 if(dialog.open||film)return;
 if(e.key==='Escape'){show=false;walkTo=null;selected='';quietFlight();refreshFlight()}
 if(e.code==='Space'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();$('detect').onclick()}
}
refreshFlight();
if(initial)say('Jona sitzt neben mir. Gut, dass wenigstens einer von uns den Grundkurs ernst genommen hat.');
return {frame:frameFlight,keydown,say,center(){trackActor(actor.x,true);panButtons()},
 visibility(){
  previousFrame=undefined;
  if(document.hidden)film?.engine?.update(0)
 }}
}
