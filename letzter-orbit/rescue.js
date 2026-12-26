'use strict';
// Kapitel III. Use the same dependencies and inventory operations as the puzzle map.
const rescueTitle='III · Drei Plätze, zwei Anschlüsse';
const decks={lock:'Außenschleuse',hall:'Versorgungsflur',med:'Krankenstation',engine:'Maschinenraum',pit:'Cockpit'};
const rescueItems={
 link:'Zwei versetzte Zapfen. Das Zickzackzeichen kenne ich vom Sicherungskasten.',
 rail:'Der Griff vom dritten Sitz. Seine beiden Krallen passen ans Fußende der Liege.',
 splint:'Kurz, gepolstert, mit zwei Gurten. Damit lässt sich Ennas Bein auf der Liege ruhig halten.',
 reg:'Ein Verteiler vom Wagen in der Krankenstation. Die Öffnung für die Flasche ist dreieckig.',
 bottle:'Eine kleine Sauerstoffflasche mit einem dreieckigen Ventil. Passt an den Verteiler.',
 pack:'Der Zeiger steht auf voll. Das Set gehört an die Ladeplattform der MÖWE.'
};
const seen=id=>s.log.includes(id);
const ready=id=>plan.available(plan.byId[id],new Set(s.log));
Object.assign(records,{
 examStart:['Ennas Anzug','ARI meldet normale Werte. Enna sagt „Gut“.'],
 toeColor:['Beide Füße','Die Zehen am verletzten Bein waren blasser als am anderen Fuß.'],
 toeTest:['Farbprobe','Nach leichtem Druck kam die Farbe nur langsam zurück.'],
 toeFeeling:['Ennas Antwort','Erst auf Nachfrage hat Enna gesagt, dass sie die Berührung kaum spürt.'],
 wrapping:['Jonas Notverband','Jona hat den Verband mit zwei Kabelbindern gesichert. Sehr gründlich.'],
 lock:['Außenschleuse','Hier haben sich Jona und Enna in Sicherheit gebracht. Die Tür rechts führt in den Versorgungsflur.'],
 hall:['Versorgungsflur','Links geht es in die Krankenstation, rechts in den Maschinenraum. In der Mitte steht das Gepäckband.'],
 med:['Krankenstation','Meine letzte Schicht ist kaum einen Tag her. Es kommt mir vor wie ein Jahr.'],
 engine:['Maschinenraum','Die Leitungen führen zum Heck der MÖWE. Erst prüfen, dann tanken.'],
 pit:['Cockpit','Jona und Enna sind an Bord. Noch einmal alle durchzählen.'],
 hatchScan:['Packliste','Unter der Rampe von Kapsel 07 liegt eine kleine Flasche mit dreieckigem Ventil.'],
 hallScan:['Gepäckband','Gepäckband und Flur haben die gleichen Sicherungen. Das Band brauchen wir nicht mehr.'],
 medScan:['Transport','Die Liege hat zwei freie Halterungen. Eine für die Schiene, eine für den Griff vom dritten Sitz.'],
 tankScan:['Rohrbruch','Die mittlere Leitung ist gebrochen. Am Heck der MÖWE kann ich sehen, in welche Richtung der Treibstoff fließt.'],
 seatScan:['Sitzplan','Der Computer zählt nur Sitze mit Personen. Der dritte Platz ist noch als Fracht eingetragen.']
});
Object.assign(secondSites,{lock:'hatchScan',hall:'hallScan',med:'medScan',engine:'tankScan',pit:'seatScan'});
const journal3={
 s1:'Jona hat von der anderen Seite mitgedreht. Vom Hangar komme ich jetzt in die Außenschleuse.',
 s2:'Wir brauchen die Liege aus der Krankenstation, Luft für Enna und Treibstoff für die MÖWE.',
 s3:'Das Gepäckband hat eine Sicherung weniger. Ich habe dafür das passende Kupferstück.',
 s4:'Der Flur hat wieder Strom. Links liegt die Krankenstation, rechts der Maschinenraum. Die Ladeplattform hat auch wieder Strom.',
 a0:'Der Verband saß zu fest. Enna spürt ihre Zehen wieder. Beim Transport bleibe ich an ihrem Bein.',
 a1:'Sitz drei ist umgeklappt. Der Griff darunter passt an die Liege.',a2:'Ich habe die kurze Schiene für Ennas Bein.',
 a3:'Griff und Schiene sitzen. Die Rollen sind frei.',a4:'Enna liegt auf der Plattform. Jona wartet bei ihr am Ladehebel.',
 b1:'Der Verteiler vom Wagen hat einen dreieckigen Anschluss.',b2:'Die kleine Flasche unter der Rampe ist voll.',
 b3:'Die Ersatzflasche passt zum Verteiler. Das Set kann an die Plattform.',b4:'Der Zeiger bleibt im grünen Feld. Enna hat ihre eigene Luft.',
 c1:'Von links nach rechts blinken die Rohre ein-, zwei- und dreimal. Das mittlere Rohr ist gesperrt.',
 c2:'Am Heck der MÖWE führen drei Striche ins Schiff und ein Strich zurück zum Tank.',
 c3:'Der Test ist gelungen. Der Hebel am Tank ist frei.',c4:'Die MÖWE ist vollgetankt. Beide Schläuche sind ab.',
 e1:'Enna ist auf ihrem Platz, Jona sitzt vorne. Jetzt bin ich dran.',e2:'Drei von drei. Die MÖWE hat Startfreigabe.'
};
for(const n of plan.nodes)records[n.id]=[n.name,journal3[n.id]];
// Fitted parts count towards the puzzle even after leaving the inventory.
function fitted(id){
 return (id==='link'&&s.linked)||(id==='pack'&&s.connected)||
  ((id==='rail'||id==='splint')&&s.fitFirst===id)
}
function complete(id){
 const node=plan.byId[id];
 if(!ready(id)||!node.use.every(k=>has(k)||fitted(k)))return false;
 node.use.forEach(remove);s.bag.push(...node.add);record(id);
 tone(796,.12);ui();return true
}
// Only a newly completed boarding requirement triggers a call. The saved log
// already tells us which call comes next, even in saves from older versions.
function jonaUpdate(status){
 const done=plan.byId.e1.need.filter(seen).length;
 const lines=[
  'Noch 31 Minuten. Enna sagt, das ist reichlich. Sie hat mich jetzt dreimal gefragt, wie spät es ist.',
  'Noch 18 Minuten. Ich versuche, nicht auf die Uhr zu schauen. Sie hängt direkt vor meiner Nase.',
  'Noch 6 Minuten. Drei? Ich würde jetzt wirklich gern nach Hause.'
 ];
 popup('Bordfunk / Startfenster',[['suit',status],['radio',lines[done-1]]],[],'Verstanden')
}
function remember(key,value=true){s[key]=value;ui()}
function restartRescue(){
 s=s.rescueSave;
 enter('hangar',371,1);quiet()
}
function crewLocation(){
 return seen('e1')?'Beide sind in der MÖWE.':seen('a4')?'Enna und Jona warten an der Ladeplattform im Hangar.':'Jona und Enna warten in der Außenschleuse.'
}
function nextJob(group){
 return plan.nodes.find(n=>n.group===group&&ready(n.id))
}
function rescueHint(id){
 if(id==='s1')return s.room==='hangar'?'Benutze das Handrad neben dem gelben Kasten.':'Gehe zurück zum Hangar. Benutze das Handrad rechts neben dem gelben Kasten.';
 if(id==='s2')return 'Rede in der Schleuse noch mit '+(s.metEnna?'Jona.':s.metJona?'Enna.':'Enna und Jona.');
 if(id==='s3')return s.cover?'Benutze das Multitool mit dem Halter am Gepäckband.':'Öffne die Wartungsklappe am Gepäckband im Flur.';
 if(id==='s4')return s.linked?'Drücke die gelbe Taste am Sicherungskasten im Flur.':'Benutze das Kupferstück mit dem Sicherungskasten im Flur.';
 if(id==='a0')return (examining?'':'Wähle im Gespräch mit Enna in der Schleuse „Zeig mir das Bein“. ')+'Benutze das Multitool mit dem Verband. Die Kabelbinder sitzen zu eng.';
 if(id==='a1')return s.folded?'Nimm den Haltegriff an der offenen Serviceklappe der MÖWE.':'Öffne die Serviceklappe an der Seite der MÖWE.';
 if(id==='a2')return 'Öffne den Schrank links in der Krankenstation und nimm die kurze Beinschiene.';
 if(id==='a3')return s.fitFirst==='rail'?'Benutze die Beinschiene mit der Rettungsliege.':s.fitFirst==='splint'?'Benutze den Haltegriff mit der Rettungsliege.':'Benutze den Haltegriff und die Beinschiene nacheinander mit der Rettungsliege.';
 if(id==='a4')return s.bedOut?'Rede mit Enna in der Schleuse. Frag sie, ob sie bereit ist.':(examining?'Geh zurück in die Schleuse. ':'')+'Drücke auf die fertige Rettungsliege in der Krankenstation.';
 if(id==='b1')return 'Benutze das Multitool mit dem Sauerstoffwagen rechts in der Krankenstation.';
 if(id==='b2')return s.spareOpen?'Nimm die Ersatzflasche aus dem offenen Notfach an Kapsel 07.':'Öffne das Notfach unter der Rampe von Kapsel 07. Vom Hangar geht es links über den Steg dorthin.';
 if(id==='b3')return 'Benutze die Ersatzflasche mit dem Verteiler im Inventar.';
 if(id==='b4')return s.connected?'Drücke die Prüftaste am Sauerstoffanschluss unter dem Cockpit.':'Benutze das Sauerstoff-Set mit dem Sauerstoffanschluss unter dem Cockpit.';
 if(id==='c1')return 'Benutze den Tankstand im Maschinenraum.';
 if(id==='c2')return 'Öffne die Tankklappe links am Heck der MÖWE.';
 if(id==='c3')return 'Benutze den Tankstand. Drei Striche zur Fähre, einer zurück. Dann „Test“.';
 if(id==='c4')return s.pumping?'Drücke den gelben Hebel im Maschinenraum zurück.':'Ziehe den gelben Hebel im Maschinenraum.';
 if(id==='e1')return 'Rede mit Enna auf der Plattform im Hangar. Sie gibt das Zeichen zum Einfahren.';
 if(id==='e2')return 'Benutze den Sitzplan im Cockpit. Ändere „Fracht“ in „Rettungsliege“ und starte den Besatzungstest.';
 return plan.byId[id].hint
}
function rescueGoal(tip=false){
 if(examining&&!seen('a0'))return tip?rescueHint('a0'):'Finde heraus, wie es Enna geht.';
 if(examining)return 'Ennas Bein ist versorgt. Geh zurück in die Schleuse.';
 if(seen('e2'))return 'Alle drei sind an Bord. Wähle im Bordmenü oder am Sitzplan „Weiter zu Kapitel IV“.';
 if(s.room==='lock'&&ready('a0'))return tip?rescueHint('a0'):'Untersuche Ennas Bein, bevor ihr sie auf die Liege hebt.';
 const job=plan.nodes.find(n=>ready(n.id));
 if(tip)return rescueHint(job.id);
 if(!seen('s1'))return s.room==='hangar'?'Jona klopft von innen. Suche das Handrad ganz rechts im Hangar.':'Jona und Enna warten hinter der Seitentür im Hangar. Geh über den Wracksteg zurück zur MÖWE.';
 if(!seen('s2'))return rescueHint('s2');
 if(!seen('s4'))return 'Bringe im Versorgungsflur das Licht wieder zum Laufen.';
 if(!ready('e1')&&!seen('e1'))return 'Noch offen · '+plan.groups.slice(1,4).filter(([id])=>nextJob(id)).map(([,name])=>name).join(' · ');
 return seen('e1')?'Steige ins Cockpit und zähle die Besatzung durch.':'Enna wartet auf der Ladeplattform. Frag sie, ob es losgehen kann.'
}
function crewHelpOptions(){return prefs.hints?[['ARI fragen',jobHelp]]:[]}
function jobHelp(){
 if(!prefs.hints)return;
 const choices=flightOptions();
 for(const [id,title] of plan.groups){
  const n=nextJob(id);
  if(n)choices.push([title,()=>popup('ARI / '+title,clue3(n.id),[
   ['Was genau soll ich tun?',()=>popup('ARI / '+title,rescueHint(n.id),[['Andere Aufgabe',jobHelp]],'Funk beenden')],
   ['Andere Aufgabe',jobHelp]
  ],'Funk beenden')])
 }
 popup('ARI / Drei Plätze',rescueGoal(),choices,'Funk beenden')
}
function clue3(id){
 return ({
  s1:'Hörst du das Klopfen? Es kommt von der anderen Seite der Hangarwand.',
  s2:'Die beiden kennen unterschiedliche Teile des Schiffs.',
  s3:'Zwei gelbe Blitze. Welches Gerät darf heute ausfallen?',
  s4:s.linked?'Gelb heißt hier, dass der Test noch aussteht.':'Die Sicherung hat zwei versetzte Löcher. Danach fehlt noch der Test.',
  a0:seen('examStart')?'Ich messe, was im Anzug passiert. Was spürt Enna an den Zehen?':'Frag Enna, ob du dir ihr Bein ansehen darfst.',
  a1:s.folded?'Die Stange unter dem Sitz hat zwei Krallen. Die kenne ich von der Liege.':'Enna hat den dritten Sitz selbst umgebaut. Schau an der Seite der MÖWE nach dem Kufenzeichen.',
  a2:'Du kennst die Krankenstation besser als ich. Was passt zu Ennas Bein?',
  a3:'Vergleiche die Zeichnung auf der Liege mit deinem Inventar.',
  a4:s.bedOut?'Ich würde Enna das letzte Wort lassen.':'Die Liege rollt endlich. Versuch es am Fußende.',
  b1:'Auf der Krankenstation stehen noch Geräte für den Transport.',
  b2:s.spareOpen?'Die kleine Flasche hat das passende Ventil.':'Schau auf die Packliste in der Außenschleuse.',
  b3:'Schau dir die beiden Anschlüsse in deinem Inventar an.',
  b4:s.connected?'Die Flasche ist voll. Aber ist die Leitung auch dicht?':'An der Ladeplattform siehst du das Dreieck wieder.',
  c1:'An der Wand im Maschinenraum stehen drei Rohre. Die Lampen darüber sind zum Testen da.',
  c2:'Die Rohre enden an der MÖWE. Ihre Richtung erkennst du dort.',
  c3:'Die Pfeile vom Heck findest du im Logbuch. Achte auf die Zahl der Striche.',
  c4:s.pumping?'Voll ist gut. Aber die Schläuche müssen noch ab.':'Die Sperre am Hebel ist weg.',
  e1:'Alle drei Lampen sind an. Wer gibt das Zeichen zum Einsteigen?',
  e2:'Wir sind zu dritt. Wen hat der Computer im Cockpit vergessen?'
 })[id]
}
function sideDoor(){
 if(seen('s1'))return enter('lock',65,1);
 popup(rescueTitle,[['radio','Drei? Hörst du das?'],['suit','Dreimal klopfen. Jona, bist du hinter der Tür?'],['radio','Ja. Dreh das Rad. Ich helfe von hier aus. Auf drei.'],['suit','Diesmal zählst du. Beim letzten Mal bin ich zu früh los.']],
 [['Handrad drehen',()=>{
  s.rescueSave=JSON.parse(JSON.stringify(s));
  complete('s1');enter('lock',65,1,'Zwei Helmlampen. Endlich.')
 }]],'Noch warten')
}
function crewTalk(who){
 if(s.bedOut&&!seen('a0'))return popup('Außenschleuse',[
  ['suit','Die Liege ist da. Bevor wir dich bewegen, sehe ich mir dein Bein an.'],
  ['enna','Solange du mir vorher sagst, was du machst.']
 ],[['Zeig mir das Bein',askExam]],'Warte noch');
 if(s.bedOut&&!seen('a4'))return popup('Außenschleuse',[
  ['suit','Die Schiene ist gepolstert. Ich bleibe bei deinem Bein. Enna, bist du so weit?'],['enna','Ja. Jona, du nimmst das Fußende. Und ihr sagt mir vorher, wenn ihr mich anhebt.'],
  ['radio','Versprochen. Bis zur MÖWE ist alles frei.']
 ],[['Gemeinsam zur MÖWE',()=>rollBed(true)]],'Warte noch');
 if(seen('a4'))return boarding();
 if(seen('s2'))return popup('Außenschleuse',who==='enna'?
  [['enna',seen('a1')?'Du hast den Griff. Die Liege steht in der Krankenstation.':'Mein Sitz lässt sich umklappen. Dahinter steckt der Griff für die Liege.']]:
  [['radio',seen('s4')?'Die Tür zur Krankenstation ist links. Rechts geht es zum Tankstand.':'Auf dem Gepäckband ist derselbe Blitz wie am Sicherungskasten.']],
  [...(who==='enna'&&ready('a0')?[['Zeig mir das Bein',askExam]]:[]),...crewHelpOptions()],'Weiter');
 if(who==='enna')remember('metEnna');else remember('metJona');
 if(s.metEnna&&s.metJona)complete('s2');
 const lines=who==='enna'?[
  ['enna',seen('enna')?'Du hast versprochen, mich abzuholen.':'Da bist du ja. Jona wollte mich schon tragen.'],
  ['suit','Ich sehe mir erst dein Bein an. Wie kriegen wir dich in die MÖWE, ohne dass du aufstehen musst?'],
  ['enna','Klapp den dritten Sitz um. Da passen die Kufen von deiner Liege rein. Den Griff findest du unterm Sitz.'],
  ['suit','Jona wollte da doch Gepäck unterbringen.'],['enna','Gut, dass ich nicht auf ihn gehört habe.']
 ]:[
  ['radio','Die Krankenstation ist im Flur links. Rechts geht’s zu den Tanks. Aber seit dem Aufprall ist alles dunkel.'],
  ['suit','Und wie kriegen wir Luft für drei?'],
  ['radio','Unter der Rampe von Sieben liegt eine kleine Flasche. Schau auf die Packliste. Ich bleibe bei Enna.']
 ];
 popup(who==='enna'?'Enna / Der dritte Sitz':'Jona / Der dunkle Flur',lines,who==='enna'&&ready('a0')?[['Zeig mir das Bein',askExam]]:[],'Weiter')
}
function conveyor(item){
 if(seen('s3'))return say('Nur noch der leere Halter. Die Koffer müssen heute laufen.');
 if(!s.cover){
  if(item)return say('Die Schrauben liegen unter der Klappe.');
  remember('cover');return say('Das Kupferstück ist mit zwei Schrauben befestigt.')
 }
 if(item!=='tool')return say('Zwei Schrauben. Dafür habe ich doch was.');
 complete('s3');say('Passt in die Handfläche. Hoffentlich auch in den Kasten.')
}
function fuse(item){
 if(seen('s4'))return say('Das Licht bleibt an. Ich fasse da nichts mehr an.');
 if(item==='link'){
  remove(item);remember('linked');return say('Beide Zapfen sitzen. Die Taste leuchtet gelb.')
 }
 if(!s.linked)return say('Die Taste leuchtet rot. Die Sicherung ist gebrochen.');
 if(complete('s4'))say('Licht im Flur. Beide Türen sind frei. Die Ladeplattform läuft auch wieder.',true)
}
function thirdSeat(item,v){
 if(!seen('s4'))return say('Die Klappe hat keinen Strom. Ich muss erst das Licht im Flur reparieren.');
 if(seen('a1'))return say('Sitz drei ist umgeklappt. Platz für die Liege.');
 if(!s.folded){
  remember('folded');return say('Sitz drei klappt um. Darunter steckt ein Griff mit zwei Krallen.')
 }
 if(v==='open')return say('Die Klappe ist offen. Der Griff steckt noch im Sitz.');
 if(complete('a1'))say('Den kenne ich. Der gehört ans Fußende meiner Liege.')
}
function bedStatus(){
 if(seen('a3'))return 'Schiene und Griff sitzen. Die Rollen sind frei.';
 if(s.fitFirst==='rail')return 'Der Griff sitzt. Die Halterung für die Schiene ist noch leer.';
 if(s.fitFirst==='splint')return 'Die Schiene sitzt. Am Fußende fehlt noch der Griff.';
 return 'Die Rollen sind blockiert. Auf der Zeichnung sind eine Beinschiene und ein Griff mit zwei Krallen.'
}
function stretcher(item){
 if(seen('a3'))return rollBed(false);
 if(!item||item===s.fitFirst)return say(bedStatus());
 if(!s.fitFirst){
  remove(item);remember('fitFirst',item);return say(bedStatus())
 }
 if(complete('a3'))say(bedStatus())
}
function oxygen(item){
 if(seen('b4'))return say('Die Luft reicht für alle drei.');
 if(item==='pack'){
  remove(item);remember('connected');return say('Das Set sitzt. Die Prüftaste leuchtet gelb.')
 }
 if(!s.connected)return say('Der Zeiger rührt sich nicht. Am Anschluss fehlt die Luft für Enna.');
 if(complete('b4'))jonaUpdate('Der Zeiger bleibt im grünen Feld. Enna hat ihre eigene Luft.')
}
function spareBottle(item,v){
 if(seen('b2'))return say('Das Fach ist leer. Die großen Flaschen links bleiben hier.');
 if(!s.spareOpen){
  remember('spareOpen');return say('Eine kleine Ersatzflasche. Der Zeiger steht auf voll.')
 }
 if(v==='open')return say('Die Klappe ist schon offen. Die Flasche liegt noch drin.');
 if(complete('b2'))say('Eine für Enna. Mein eigener Vorrat bleibt, wo er ist.')
}
function gauge3(n,total){
 const bar=document.createElement('div');bar.className='checkbar';
 for(let i=0;i<total;i++){const led=document.createElement('i');led.className=i<n?'lit':'';bar.append(led)}
 $('content').children[0].append(bar)
}
function stern(){
 if(!seen('c2'))complete('c2');
 say('Drei Striche zur MÖWE, einer zurück zum Tank. Die Pfeile stehen jetzt im Logbuch.')
}
function pumpStation(msg=''){
 if(seen('c3'))return say(leverStatus());
 if(!seen('c1'))complete('c1');
 const marks=n=>['–','I','II','III'][n||0];
 function turn(k){remember(k,(s[k]||0)%3+1);pumpStation()}
 function test(){
  if(!s.send||!s.backflow)return pumpStation('Wähle für beide Richtungen ein Rohr.');
  if(s.send===2||s.backflow===2)return pumpStation('Die Spur endet am Riss im mittleren Rohr.');
  if(s.send===s.backflow)return pumpStation('Zwei Richtungen brauchen zwei verschiedene Rohre.');
  if(!seen('c2'))return pumpStation('Am Heck der MÖWE muss ich noch die Pfeile prüfen.');
  if(s.send!==3)return pumpStation('Die Spur läuft rückwärts. Ich habe die Leitungen vertauscht.');
  complete('c3');say(leverStatus())
 }
 const status='Die Lampen blinken einmal, zweimal und dreimal. Das mittlere Rohr ist gerissen.';
 const direction=seen('c2')?'':'|Die Pfeile am Heck der MÖWE zeigen die Richtung.';
 popup('Tankstand / Leitungstest',msg||status+direction,[
  ['Zum Schiff · '+marks(s.send),()=>turn('send')],['Zurück · '+marks(s.backflow),()=>turn('backflow')],['Test',test]
 ],'Tankstand verlassen')
}
function leverStatus(){
 if(seen('c4'))return 'Tank voll, Schläuche ab. Kein Tropfen auf den Schuhen.';
 if(s.pumping)return 'Die Tanks sind voll. Die Schläuche hängen noch am Heck.';
 if(seen('c3'))return 'Die Sperre ist weg. Der gelbe Hebel ist frei.';
 return 'Der Hebel ist gesperrt. Die Lampe am Tankstand blinkt.'
}
function lever(){
 if(!seen('c3')||seen('c4'))return say(leverStatus());
 if(!s.pumping){
  remember('pumping');tone(160,.35);return say(leverStatus())
 }
 s.pumping=false;
 if(complete('c4'))jonaUpdate(leverStatus())
}
function boarding(){
 if(seen('e1'))return enter('pit',240,1,'Alle da. Wieso zählt der Computer nur zwei?');
 const missing=[['a4','Enna zur Plattform bringen'],['b4','Ennas Sauerstoff prüfen'],['c4',s.pumping?'Tankschläuche lösen':'MÖWE betanken']].filter(([id])=>!seen(id));
 if(missing.length){
  popup('Ladeplattform / Noch offen',missing.map(([,text])=>text).join('|'),crewHelpOptions(),'Weiter');
  return gauge3(3-missing.length,3)
 }
 popup('Plattform / Drei grüne Lampen',[
  ['suit','Liege fest. Luft für drei. Tanks voll, Schläuche ab. Enna?'],
  ['enna','Siehst du, Jona? Genau die richtige Größe fürs Handgepäck.'],
  ['radio','Ich werde nie wieder etwas über den dritten Sitz sagen.'],
  ['enna','Sehr gut. Fahr mich rein.']
 ],[['Plattform hochfahren',()=>rollBed('lift')]],'Warte noch')
}
function seatPlan(note){
 if(seen('e2'))return finale();
 popup('Cockpit / Sitzplan',note||'01 · Jona     02 · Sanitäter|Der dritte Platz hat noch den alten Eintrag.',[
  ['03 · '+(s.medSeat?'Rettungsliege':'Fracht'),()=>{remember('medSeat',!s.medSeat);seatPlan()}],
  ['Besatzungstest',()=>{
   if(!s.medSeat)return seatPlan('Nur zwei Personen. Auf Platz drei ist Fracht eingetragen. Das muss ich ändern.');
   popup('MÖWE / Besatzungstest',[
    ['ari','Platz eins?'],['radio','Jona. Bereit.'],['ari','Platz drei?'],['enna','Enna. Ich wollte die Zeile immer mal ändern.'],['ari','Platz zwei?']
   ],[['Hier. Alle an Bord.',()=>{complete('e2');finale()}]],'Abbrechen')
  }]
 ],'Sitzplan schließen');
 gauge3(s.medSeat?3:2,3)
}
function flightOptions(){
 if(!seen('e2'))return [];
 const depart=()=>location.assign('/letzter-orbit/kapitel-4/#abflug');
 return [['Weiter zu Kapitel IV',()=>{
  save();
  if(persistent)return depart();
  popup('Spielstand nicht gespeichert','Beim Wechsel zu Kapitel IV kann dein Fortschritt in Kapitel III verloren gehen.',[
   ['Trotzdem weiter',depart]
  ],'Hierbleiben')
 }]]
}
function finale(){
 popup('Kapitel III abgeschlossen',[
  ['ari','Drei von drei. Startfreigabe erteilt.'],
  ['enna','So. Jetzt kannst du mich auf die Liste setzen.'],
  ['suit','Da standest du die ganze Zeit.'],
  ['radio','Und wer fliegt?'],
  ['suit','ARI? Sag mir bitte, dass du den Kurs auch hattest.'],
  ['ari','Ich habe ihn gegeben.']
 ],flightOptions(),'Weiter erkunden')
}
// Only persist the departure and the arrival. Reloading mid-journey keeps the stretcher in reach.
function rollBed(mode){
 if(mode===true&&!ready('a4'))return say('Erst sehe ich mir Ennas Bein an.');
 person.transport={mode,start:now};person.stride=0;person.dest=null;
 $('game').inert=true;tone(250,.3)
}
function finishBed(mode){
 person.transport=null;$('game').inert=false;
 if(mode==='lift'){complete('e1');say('Beide an Bord. Ich steige vorn ins Cockpit.');return}
 if(mode){
  if(!complete('a4'))return;
  enter('hangar',205,1);
  return jonaUpdate('Enna ist auf der Plattform. Jona steht am Hebel.')
 }
 s.bedOut=true;enter('lock',94,1);say(seen('a0')?'Enna sieht mich an. Ich frage sie lieber, bevor wir weiterfahren.':'Die Liege ist da. Jetzt sehe ich mir Ennas Bein an.')
}
// Inventory combinations are checked separately. Looking is always possible.
function rule(kind,verbs,replies={}){
 return {kind,allowed:['look',...verbs],replies}
}
const passage=rule('container',['go','open','use'],{take:'Eine Tür zum Mitnehmen. Jetzt fehlt nur noch die passende Wand.'});
const rescueRules={
 wheel:rule('device',['open','use'],{talk:'Jona? Ach, richtig. Erst das Rad, dann der Funk.'}),
 patient:rule('person',['talk'],{take:'Tragen darf ich sie nicht. Das hat sie sehr deutlich gesagt.',close:'Wenn Enna das letzte Wort hat, ist das Gespräch von allein zu Ende.'}),
 jona:rule('person',['talk'],{take:'Jona kommt mit. Er hat sogar eigene Beine.',pull:'Er hilft mir freiwillig. Das möchte ich gern so lassen.'}),
 cot:rule('device',['use','push'],{take:'Die hat extra Rollen, damit ich das nicht muss.'}),
 list:rule('view',[],{pull:'Dann hätten wir keine Packliste mehr, nur noch Papier.',talk:'Ich bin auch auf einer Liste. Das verbindet.',use:'Ich könnte abhaken, was fehlt. Das dauert.'}),
 belt:rule('container',['open'],{push:'Wenn jetzt mein Koffer kommt, traue ich dem Frieden nicht.'}),
 fuse:rule('device',['push','use'],{talk:'Er hat eine Sicherung verloren. Ich lasse ihm etwas Zeit.',take:'Dann hätten wir im Flur noch weniger Licht.'}),
 locker:rule('container',['open'],{take:'Den Schrank kriege ich durch die Tür. Die Tür kriege ich dann nicht mehr zu.'}),
 bed:rule('device',['push','use'],{take:'Die Liege hat vier Rollen. Ich habe einen Rücken.'}),
 cart:rule('device',[],{
  take:'Mit dem Wagen und der Liege bräuchte ich einen zweiten Jona.',
  get use(){return seen('b1')?'Den Verteiler habe ich schon abgenommen.':'Den Verteiler brauche ich. Wo ist mein Multitool?'}
 }),
 monitor:rule('device',[],{open:'Wenn ich den aufmache, steigt hier genau ein Puls. Meiner.',talk:'Piep. Piep. Ja, ich höre zu.'}),
 pipes:rule('device',['use'],{talk:'Drei Leitungen und ich kriege trotzdem niemanden dran.'}),
 lever:rule('device',['use','pull'],{push:'Der Hebel ist schon ganz hinten. Weiter geht es nur durch die Wand.',take:'Ich traue mir zu, ihn abzubrechen. Beim Anbauen wird es eng.'}),
 tank:rule('container',[],{open:'Der Treibstoff ist genau da, wo ich ihn haben möchte. Außerhalb meines Anzugs.',take:'Voll zu schwer. Leer zu schade.',use:'Der Tank lagert. Die Arbeit macht der Tankstand.'}),
 hold:rule('container',['open','use'],{pull:'Wenn ich den Griff abreiße, habe ich zwar einen Griff. Aber den falschen.'}),
 stern:rule('container',['open'],{talk:'Ich habe hinten an der Fähre nachgefragt. Sie hält dicht.'}),
 port:rule('device',['push','use'],{talk:'Das ist die Leitung für Luft. Die für Gespräche ist im Helm.'}),
 lift:rule('device',['use','pull'],{push:'Die Plattform soll hoch. Tiefer wäre schon Keller.'}),
 cockpit:rule('device',['use'],{take:'Ohne den Rest der Fähre fliegt es sich schlecht.'}),
 spare:rule('container',['open','use'],{take:'Das Fach ist noch zu. Die ganze Rampe passt nicht in meinen Rucksack.',talk:'„Im Notfall öffnen.“ Von einem Kennwort steht hier nichts.'}),
 seats:rule('device',['use'],{take:'Ich kenne alle drei Namen auswendig.'}),
 skyline:rule('view',[],{pull:'Als ich das letzte Mal dem Horizont näher kam, sind wir hier gelandet.'})
};
const openSpare={...rule('container',['open','take','use'],{talk:rescueRules.spare.replies.talk}),containerName:'Notfach unter der Rampe'};
const fullLever=rule('device',['use','push'],{...rescueRules.lever.replies,pull:'Weiter zu mir geht nur, wenn ich ihn mitnehme.'});
const foldedSeat={...rule('container',['open','use','take','pull'],{talk:'Auf Platz drei meldet sich gerade niemand.'}),containerName:'Serviceklappe'};
function rescueObjects(){
 function spot(id,name,box,x,verb,look,action,extra){
  const commands=verb==='go'?passage:
   id==='lever'&&s.pumping?fullLever:
   id==='spare'&&s.spareOpen?openSpare:
   id==='hold'&&s.folded?foldedSeat:rescueRules[id];
  const o={...obj(id,name,box,x,verb,look,extra),...commands,action};
  if(id==='patient'&&ready('a0'))o.allowed=[...o.allowed,'use'];
  return o
 }
 const door=(to,box,x,at,face,first,extra='')=>spot('to'+to,rooms[to],box,x,'go','Hier geht es zum Bereich „'+rooms[to]+'“.',()=>{
  if(to==='hall'&&!seen('s2'))return say(prefs.hints?rescueHint('s2'):'Ich will erst wissen, wie es den beiden geht.');
  if((to==='engine'||to==='med')&&!seen('s4'))return say('Die Tür rührt sich nicht. Am Sicherungskasten blinkt etwas.');
  enter(to,at,face,first)
 },extra);
 const enna=(box,x)=>spot('patient','Enna',box,x,'talk',seen('a0')?'Enna hält das Bein ruhig. Sie hat mich längst gesehen.':'Enna hält ihr Bein ganz still. Jona hat es verbunden.',(_,v)=>v==='use'?askExam():crewTalk('enna'));
 const jona=(box,x)=>spot('jona','Jona',box,x,'talk','Anzug heil, Visier klar. Jona geht es gut.',()=>crewTalk('jona'));
 if(s.room==='lock')return [
  door('hangar',[37,45,80,101],84,424,-1,'','exit left'),
  ...(!seen('a4')?[enna([209,103,64,52],196),jona([277,86,39,68],321)]:[]),
  ...(s.bedOut&&!seen('a4')?[spot('cot','Liege',[108,117,86,44],99,'use',seen('a0')?'Sie ist bereit. Jetzt fehlt nur noch Ennas Zustimmung.':'Die Liege ist bereit. Ennas Bein muss ich mir noch ansehen.',()=>crewTalk('enna'))]:[]),
  spot('list','Packliste',[324,76,34,41],316,'look',records.hatchScan[1]),
  door('hall',[383,46,74,98],404,180,1,'Kein Licht. Wenigstens blinkt der Sicherungskasten.','exit')
 ];
 if(s.room==='hall')return [
  door('lock',[207,156,64,39],233,395,-1,'','exit down'),
  door('med',[20,40,81,104],83,415,-1,'Mein alter Arbeitsplatz. Sogar der Wagen steht noch da.'),
  door('engine',[375,50,87,96],396,66,1,'Drei Rohre. Bei einem davon sehe sogar ich, was kaputt ist.'),
  spot('belt',s.cover?'Halter am Gepäckband':'Wartungsklappe',[187,108,83,36],187,'open',seen('s3')?'Der Halter ist leer.':s.cover?'Das Kupferstück ist mit zwei Schrauben befestigt.':'Ein Blitz auf der Klappe. Das Zeichen ist auch am Sicherungskasten.',conveyor),
  spot('fuse','Sicherungskasten',[272,39,61,64],281,s.linked&&!seen('s4')?'push':'look',seen('s4')?'Alle Lampen leuchten.':s.linked?'Das Kupferstück sitzt. Die Taste leuchtet gelb.':'Ein Kupferstück ist zerbrochen. Der Halter hat zwei versetzte Löcher.',fuse)
 ];
 if(s.room==='med')return [
  door('hall',[409,47,63,101],426,82,1,'','exit'),
  spot('locker','Schrank mit Schienen',[24,43,73,102],100,'open',seen('a2')?'Nur die lange Deckenschiene ist noch da.':'Die kurze Schiene ist gepolstert. Die lange hängt an zwei Haken.',()=>{
   if(seen('a2'))return say('Die lange Schiene lasse ich hier.');
   popup('Krankenstation / Schrank','Zwei Schienen. Nur eine trägt das Kufenzeichen der Liege.',[
    ['Kurze Beinschiene nehmen',()=>{complete('a2');say('ARI, diesmal kann ich dir erklären, wie das geht.')}],
    ['Lange Schiene nehmen',()=>say('Die gehört an die Decke. So lang sind Ennas Beine nun auch wieder nicht.')]
   ])
  }),
  ...(!s.bedOut?[spot('bed','Rettungsliege',[164,103,102,55],279,seen('a3')?'push':'look',bedStatus(),stretcher)]:[]),
  spot('cart','Sauerstoffwagen',[347,98,50,54],339,'look',seen('b1')?'Der Verteiler ist ab. Der Wagen hat eine eigene Leitung.':'Der Verteiler mit dem Dreieck ist angeschraubt.',()=>{
   if(seen('b1'))return say('Den Verteiler habe ich schon abgenommen.');
   complete('b1');say('Ein dreieckiger Anschluss. Wo habe ich das schon mal gesehen?')
  }),
  spot('monitor','Herzmonitor',[346,47,56,48],332,'look','Das ist die Testkurve. So entspannt ist hier gerade niemand.')
 ];
 if(s.room==='engine')return [
  door('hall',[5,55,77,91],66,397,-1,'','exit left'),
  spot('pipes','Tankstand',[153,44,149,94],211,'use','Drei Leitungen. Die mittlere ist gesperrt.',()=>pumpStation()),
  spot('lever','Gelber Hebel',[302,66,56,73],291,s.pumping?'push':'pull',leverStatus(),lever),
  spot('tank','Vorratstank',[380,20,90,121],358,'look','Genug Treibstoff für die MÖWE. Jetzt muss er nur noch in die richtigen Rohre.')
 ];
 if(s.room==='pit')return [
  door('hangar',[0,140,51,60],29,251,1,'','exit left'),
  spot('seats','Sitzplan',[135,115,209,71],240,'use','Der Bordcomputer zählt die Besatzung.',()=>seatPlan()),
  spot('skyline','Horizont',[116,23,240,78],240,'look','Von hier sieht der Planet fast friedlich aus.')
 ];
 if(s.room==='canyon'&&seen('s4'))return [
  spot('spare',s.spareOpen&&!seen('b2')?'Ersatzflasche im Notfach':'Notfach unter der Rampe',[125,133,42,29],192,s.spareOpen&&!seen('b2')?'take':'open',seen('b2')?'Das Fach ist leer.':s.spareOpen?'Im offenen Fach liegt eine volle Ersatzflasche.':'Das Dreieck von der Packliste.',spareBottle)
 ];
 if(s.room!=='hangar')return [];
 return [
  spot('wheel',seen('s1')?'Außenschleuse':'Handrad der Seitentür',[435,74,45,72],424,seen('s1')?'go':'open',seen('s1')?'Jona und ich haben die Tür geöffnet.':'Da klopft jemand von der anderen Seite.',sideDoor,seen('s1')?'exit':''),
  spot('cockpit','Cockpit',[248,64,82,34],256,'use','Das Cockpit liegt direkt über der Ladeplattform.',boarding),
  spot('hold',s.folded&&!seen('a1')?'Haltegriff an der Serviceklappe':'Serviceklappe',[211,91,36,32],214,s.folded&&!seen('a1')?'take':'open',seen('a1')?'Sitz drei ist umgeklappt. Der Griff ist ab.':s.folded?'Unter der Sitzfläche steckt der Haltegriff.':'Zwei Kufen auf dem kleinen Schild. Dahinter liegt der dritte Sitz.',thirdSeat),
  ...(seen('s4')?[
   spot('stern','Tankklappe',[114,65,44,32],150,'open','Zwei Pfeile. Einer führt zur Fähre, der andere von ihr weg.',stern),
   spot('port','Sauerstoffanschluss',[304,99,26,32],289,s.connected&&!seen('b4')?'push':'look',seen('b4')?'Der Zeiger steht im grünen Feld.':s.connected?'Das Set ist angeschlossen. Die Prüftaste leuchtet gelb.':'Eine dreieckige Buchse für die Luft am dritten Platz.',oxygen),
   spot('lift','Ladehebel',[350,111,34,45],389,'use','Drei Lampen. Liege, Luft und Treibstoff.',boarding),
   ...(seen('a4')&&!seen('e1')?[enna([229,112,72,48],224),jona([330,98,20,59],306)]:[])
  ]:[])
 ]
}
function rescueAction(o,item,v){
 if(!item){
  if(v==='look')return say(o.look);
  if(!o.allowed.includes(v))return say(verbReply(o,v))
 }
 if(item==='scanner'&&o.id!=='stern')return survey();
 if(item&&!({belt:['tool'],cart:['tool'],bed:['rail','splint'],fuse:['link'],port:['pack'],stern:['scanner']}[o.id]||[]).includes(item)){
  if(['reg','bottle','pack'].includes(item))return say(has('pack')?'Das Set gehört an die Plattform unter dem Cockpit.':'Ich brauche die kleine Flasche und den Verteiler zusammen.');
  return say('Das hilft mir hier nicht weiter.')
 }
 o.action(item,v)
}
