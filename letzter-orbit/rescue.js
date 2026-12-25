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
 s4:'Der Flur hat wieder Strom. Links liegt die Krankenstation, rechts der Maschinenraum. Die Ladeplattform ist auch wieder da.',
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
function complete(id){
 const node=plan.byId[id];
 if(!ready(id)||!node.use.every(has))return false;
 node.use.forEach(remove);s.bag.push(...node.add);record(id);
 tone(796,.12);ui();return true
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
 if(id==='s1')return s.room==='hangar'?'Gehe ganz nach rechts zum Handrad neben dem gelben Kasten.':'Geh zurück zum Hangar. Rechts neben dem gelben Kasten ist eine Seitentür.';
 if(id==='s2')return 'Sprich in der Schleuse noch mit '+(s.metEnna?'Jona.':s.metJona?'Enna.':'Enna und Jona.');
 if(id==='s3')return 'Öffne die Klappe am Gepäckband im Flur. Löse das Kupferstück mit dem Multitool.';
 if(id==='s4')return s.linked?'Drücke den Prüftaster am Sicherungskasten im Flur.':'Setze das Kupferstück in den Sicherungskasten im Flur.';
 if(id==='a4')return s.bedOut?'Frag Enna in der Schleuse, ob sie bereit ist.':'Schiebe die Liege aus der Krankenstation. Wähle dafür „Drücke“.';
 if(id==='c3')return 'Am Tankstand müssen drei Striche zur Fähre zeigen und einer zurück. Drücke auf Test.';
 if(id==='c4'&&!s.pumping)return 'Ziehe den gelben Hebel im Maschinenraum.';
 if(id==='e1')return 'Sprich mit Enna auf der Plattform im Hangar. Sie gibt das Zeichen zum Einfahren.';
 if(id==='e2')return 'Öffne den Sitzplan im Cockpit. Ändere „Fracht“ in „Rettungsliege“ und starte den Besatzungstest.';
 return ({
  a1:'Öffne die Serviceklappe am Rumpf der MÖWE. Klappe Sitz drei um und ziehe den Griff heraus.',
  a2:'Nimm die kurze Beinschiene aus dem Schrank links in der Krankenstation.',
  a3:'Benutze die Liege in der Krankenstation. Setze die Schiene ein und hake den Griff ein.',
  b1:'Benutze das Multitool mit dem Sauerstoffwagen rechts in der Krankenstation.',
  b2:'Vom Hangar links über den Steg zu Kapsel 07. Öffne das Fach unter der Rampe und nimm die Flasche.',
  b4:'Benutze das Sauerstoff-Set mit dem Dreieck rechts unter dem Cockpit. Dann drücke auf „Prüfen“.',
  c1:'Wähle am Tankstand im Maschinenraum „Leitungen testen“.',
  c2:'Öffne die Tankklappe links am Heck der MÖWE und teste die Lichter.'
 })[id]||plan.byId[id].hint
}
function rescueGoal(tip=false){
 if(seen('e2'))return 'Kapitel III abgeschlossen. Alle drei sind an Bord. Der Start folgt in Kapitel IV.';
 const job=plan.nodes.find(n=>ready(n.id));
 if(tip)return rescueHint(job.id);
 if(!seen('s1'))return s.room==='hangar'?'Jona klopft von innen. Suche das Handrad ganz rechts im Hangar.':'Jona und Enna warten hinter der Seitentür im Hangar. Geh über den Wracksteg zurück zur MÖWE.';
 if(!seen('s2'))return rescueHint('s2');
 if(!seen('s4'))return 'Bringe im Versorgungsflur das Licht wieder zum Laufen.';
 if(!ready('e1')&&!seen('e1'))return 'Noch offen · '+plan.groups.slice(1,4).filter(([id])=>nextJob(id)).map(([,name])=>name).join(' · ');
 return seen('e1')?'Steige ins Cockpit und zähle die Besatzung durch.':'Enna wartet auf der Ladeplattform. Frag sie, ob es losgehen kann.'
}
function jobHelp(){
 const choices=[];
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
  s4:'Die Sicherung hat zwei versetzte Löcher. Danach fehlt noch der Test.',
  a1:'Enna hat den dritten Sitz selbst umgebaut. Schau an der Seite der MÖWE nach dem Kufenzeichen.',
  a2:'Du kennst die Krankenstation besser als ich. Was passt zu Ennas Bein?',
  a3:'Vergleiche die Zeichnung auf der Liege mit deinem Inventar.',
  a4:s.bedOut?'Ich würde Enna das letzte Wort lassen.':'Die Liege rollt endlich. Versuch es am Fußende.',
  b1:'Auf der Krankenstation stehen noch Geräte für den Transport.',
  b2:'Schau auf die Packliste in der Außenschleuse.',
  b3:'Schau dir die beiden Anschlüsse in deinem Inventar an.',
  b4:'An der Ladeplattform siehst du das Dreieck wieder.',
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
 if(s.bedOut&&!seen('a4'))return popup('Außenschleuse',[
  ['suit','Die Schiene ist gepolstert. Ich bleibe bei deinem Bein. Enna, bist du so weit?'],['enna','Ja. Jona, du nimmst das Fußende. Und ihr sagt mir vorher, wenn ihr mich anhebt.'],
  ['radio','Versprochen. Bis zur MÖWE ist alles frei.']
 ],[['Gemeinsam zur MÖWE',()=>rollBed(true)]],'Warte noch');
 if(seen('a4'))return boarding();
 if(seen('s2'))return popup('Außenschleuse',who==='enna'?
  [['enna',seen('a1')?'Du hast den Griff. Die Liege steht in der Krankenstation.':'Mein Sitz lässt sich umklappen. Dahinter steckt der Griff für die Liege.']]:
  [['radio',seen('s4')?'Die Tür zur Krankenstation ist links. Rechts geht es zum Tankstand.':'Auf dem Gepäckband ist derselbe Blitz wie am Sicherungskasten.']],
  [['ARI fragen',jobHelp]],'Weiter');
 if(who==='enna')remember('metEnna');else remember('metJona');
 if(s.metEnna&&s.metJona)complete('s2');
 const lines=who==='enna'?[
  ['enna',seen('enna')?'Du hast versprochen, mich abzuholen.':'Wenn du fragst, wie es mir geht, sage ich „gut“.'],
  ['suit','Ich sehe mir erst dein Bein an. Wie kriegen wir dich in die MÖWE, ohne dass du aufstehen musst?'],
  ['enna','Klapp den dritten Sitz um. Da passen die Kufen von deiner Liege rein. Den Griff findest du unterm Sitz.'],
  ['suit','Jona wollte da doch Gepäck unterbringen.'],['enna','Gut, dass ich nicht auf ihn gehört habe.']
 ]:[
  ['radio','Die Krankenstation ist im Flur links. Rechts geht’s zu den Tanks. Aber seit dem Aufprall ist alles dunkel.'],
  ['suit','Und wie kriegen wir Luft für drei?'],
  ['radio','Unter der Rampe von Sieben liegt eine kleine Flasche. Schau auf die Packliste. Ich bleibe bei Enna.']
 ];
 popup(who==='enna'?'Enna / Der dritte Sitz':'Jona / Der dunkle Flur',lines,[],'Weiter')
}
function conveyor(item){
 if(seen('s3'))return say('Nur noch der leere Halter. Die Koffer müssen heute laufen.');
 if(!s.cover)return popup('Gepäckband','Auf der Klappe ist ein gelber Blitz. Genau wie am Sicherungskasten.',[['Klappe öffnen',()=>{remember('cover');say('Das Kupferstück ist mit zwei Schrauben befestigt.')} ]]);
 if(item!=='tool')return say('Zwei Schrauben. Dafür habe ich doch was.');
 complete('s3');say('Passt in die Handfläche. Hoffentlich auch in den Kasten.')
}
function fuse(item){
 if(seen('s4'))return say('Das Licht bleibt an. Ich fasse da nichts mehr an.');
 if(item==='link')remember('linked');
 if(!s.linked)return say('Die Sicherung ist gebrochen. Ich brauche ein Kupferstück mit zwei versetzten Zapfen.');
 popup('Sicherungskasten','Beide Zapfen sitzen. Die Taste leuchtet gelb.',[['Prüftaster drücken',()=>{
  complete('s4');say('Licht im Flur. Beide Türen sind frei. Die Ladeplattform läuft auch wieder.',true)
 }]],'Später prüfen')
}
function thirdSeat(){
 if(!seen('s4'))return say('Die Klappe hat keinen Strom. Ich muss erst das Licht im Flur reparieren.');
 if(seen('a1'))return say('Sitz drei ist umgeklappt. Platz für die Liege.');
 popup('MÖWE / Sitz drei',s.folded?'Unter der Sitzfläche klemmt ein Griff mit zwei Krallen.':'Hinter der Klappe ist ein Sitz. Auf dem Hebel sind zwei Kufen abgebildet.',s.folded?
 [['Haltegriff herausziehen',()=>{complete('a1');say('Den kenne ich. Der gehört ans Fußende meiner Liege.')}]]:
 [['Sitz umklappen',()=>{remember('folded');thirdSeat()}]])
}
function stretcher(item,v){
 if(seen('a3')){
  if(v==='push'||v==='use')return rollBed(false);
  return say('Jetzt kann ich die Liege zur Schleuse schieben.')
 }
 if(!has('rail')||!has('splint'))return say(!has('rail')&&!has('splint')?'Die Beinschiene und der Griff fehlen.':has('rail')?'Mir fehlt noch die kurze Beinschiene.':'Der Griff fehlt. Enna sagte, er steckt unter Sitz drei.');
 if(item==='rail'||item==='splint')remember('fitFirst',item);
 const first=s.fitFirst;
 const attach=id=>{remember('fitFirst',id);stretcher()};
 const lock=()=>{complete('a3');say('Die Rollen sind frei. Jetzt kann ich die Liege schieben.')};
 popup('Krankenstation / Liege',first?(first==='rail'?'Der Griff sitzt. Die Polsterung für das Bein fehlt.':'Schiene eingesetzt. Jetzt noch den Griff am Fußende einhaken.'):'Beide Teile sind da. Womit fange ich an?',[
  ...(first==='rail'?[]:[['Griff einhaken',first?lock:()=>attach('rail')]]),
  ...(first==='splint'?[]:[['Schiene einsetzen',first?lock:()=>attach('splint')]])
 ],'Später')
}
function oxygen(item){
 if(seen('b4'))return say('Die Luft reicht für alle drei.');
 if(item==='pack')remember('connected');
 if(!s.connected)return say(has('pack')?'Das Sauerstoff-Set passt hier hinein.':'Hier passt der Verteiler vom Wagen hin. Ich brauche noch eine Flasche mit demselben Dreieck.');
 popup('Plattform / Sauerstoff','Die Kappe sitzt auf dem freien Ende. Wenn der Zeiger im grünen Feld bleibt, ist die Leitung dicht.',[['Prüfen',()=>{
  complete('b4');popup('Sauerstoff / Platz 3','Der Zeiger bleibt im grünen Feld. Enna kann ihren Anzug anschließen.',[],'Fertig');gauge3(3,3)
 }]],'Später prüfen')
}
function gauge3(n,total){
 const bar=document.createElement('div');bar.className='checkbar';
 for(let i=0;i<total;i++){const led=document.createElement('i');led.className=i<n?'lit':'';bar.append(led)}
 $('content').children[0].append(bar)
}
function stern(){
 if(seen('c2'))return fuelSigns();
 popup('Heck / Tankklappe','Eine Anzeige zeigt in die Fähre, eine aus ihr heraus. Die gleichen Lampen gibt es am Tankstand.',[['Lichter testen',()=>{complete('c2');fuelSigns()}]])
}
function fuelSigns(){
 popup('MÖWE / Tankleitungen','Zum Schiff · drei Striche|Zurück zum Tank · ein Strich|Ich habe mir beide Pfeile im Logbuch notiert.',[],'Klappe schließen');
 const bar=document.createElement('div');bar.className='pipes';bar.textContent='III  →  MÖWE  →  I';$('content').children[0].append(bar)
}
function pumpStation(msg=''){
 if(seen('c3'))return lever();
 if(!seen('c1'))return popup('Maschinenraum / Tankstand','Staub auf der Tafel. Ich wische mit dem Handschuh drüber. Drei Rohre, zwei Wähler. Das mittlere Rohr hat einen Riss.',[['Leitungen testen',()=>{complete('c1');pumpStation()}]]);
 const marks=n=>['–','I','II','III'][n||0];
 function turn(k){remember(k,(s[k]||0)%3+1);pumpStation()}
 function test(){
  if(!s.send||!s.backflow)return pumpStation('Wähle für beide Richtungen ein Rohr.');
  if(s.send===2||s.backflow===2)return pumpStation('Die Spur endet am Riss im mittleren Rohr.');
  if(s.send===s.backflow)return pumpStation('Zwei Richtungen brauchen zwei verschiedene Rohre.');
  if(!seen('c2'))return pumpStation('Am Heck der MÖWE muss ich noch die Pfeile prüfen.');
  if(s.send!==3)return pumpStation('Die Spur läuft rückwärts. Ich habe die Leitungen vertauscht.');
  complete('c3');lever()
 }
 popup('Tankstand / Leitungstest',(msg||'Die Lampen blinken von links nach rechts einmal, zweimal und dreimal. Tippe auf die Wähler, um sie zu drehen.')+'|'+(seen('c2')?'Logbuch · III zur Fähre, I zurück.':'Die Pfeile am Heck der MÖWE zeigen die Richtung.'),[
  ['Zum Schiff · '+marks(s.send),()=>turn('send')],['Zurück · '+marks(s.backflow),()=>turn('backflow')],['Test',test]
 ],'Tankstand verlassen')
}
function lever(){
 if(!seen('c3'))return say('Gesperrt. Ich muss erst beide Leitungen am Tankstand prüfen.');
 if(seen('c4'))return say('Tank voll, Schläuche ab. Kein Tropfen auf den Schuhen.');
 popup('Treibstoff / MÖWE',s.pumping?'Voll. Die Schläuche hängen noch am Heck.':'Der Weg zur Fähre und zurück ist frei.',[
  s.pumping?['Hebel zurückdrücken',()=>{s.pumping=false;complete('c4');say('Die Schläuche sind ab. Der Weg ist frei.',true)}]:
  ['Hebel ziehen',()=>{remember('pumping');tone(160,.35);lever()}]
 ],'Zurück');
 gauge3(s.pumping?8:1,8)
}
function boarding(){
 if(seen('e1'))return enter('pit',240,1,'Alle da. Wieso zählt der Computer nur zwei?');
 const missing=[['a4','Enna zur Plattform bringen'],['b4','Ennas Sauerstoff prüfen'],['c4',s.pumping?'Tankschläuche lösen':'MÖWE betanken']].filter(([id])=>!seen(id));
 if(missing.length){
  popup('Ladeplattform / Noch offen',missing.map(([,text])=>text).join('|'),[['ARI fragen',jobHelp]],'Weiter');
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
function finale(){
 popup('Kapitel III abgeschlossen',[
  ['ari','Drei von drei. Startfreigabe erteilt.'],
  ['enna','So. Jetzt kannst du mich auf die Liste setzen.'],
  ['suit','Da standest du die ganze Zeit.'],
  ['radio','Und wer fliegt?'],
  ['suit','ARI? Sag mir bitte, dass du den Kurs auch hattest.'],
  ['ari','Ich habe ihn gegeben.']
 ],[],'Weiter erkunden')
}
// Only persist the departure and the arrival. Reloading mid-journey keeps the stretcher in reach.
function rollBed(mode){
 person.transport={mode,start:now};person.stride=0;person.dest=null;
 $('game').inert=true;tone(250,.3)
}
function finishBed(mode){
 person.transport=null;$('game').inert=false;
 if(mode==='lift'){complete('e1');say('Beide an Bord. Ich steige vorn ins Cockpit.');return}
 if(mode){complete('a4');enter('hangar',205,1);say('Enna ist auf der Plattform. Jona steht am Hebel.');return}
 s.bedOut=true;enter('lock',94,1);say('Enna sieht mich an. Ich frage sie lieber, bevor wir weiterfahren.')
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
 spare:rule('container',['open','take','use'],{talk:'„Im Notfall öffnen.“ Von einem Kennwort steht hier nichts.'}),
 seats:rule('device',['use'],{take:'Ich kenne alle drei Namen auswendig.'}),
 skyline:rule('view',[],{pull:'Als ich das letzte Mal dem Horizont näher kam, sind wir hier gelandet.'})
};
const fullLever=rule('device',['use','push'],{...rescueRules.lever.replies,pull:'Weiter zu mir geht nur, wenn ich ihn mitnehme.'});
const foldedSeat=rule('container',['open','use','take','pull'],{talk:'Auf Platz drei meldet sich gerade niemand.'});
function rescueObjects(){
 function spot(id,name,box,x,verb,look,action,extra){
  const commands=verb==='go'?passage:
   id==='lever'&&s.pumping?fullLever:
   id==='hold'&&s.folded?foldedSeat:rescueRules[id];
  return {...obj(id,name,box,x,verb,look,extra),...commands,action}
 }
 const door=(to,box,x,at,face,first,extra='')=>spot('to'+to,rooms[to],box,x,'go','Hier geht es zum Bereich „'+rooms[to]+'“.',()=>{
  if(to==='hall'&&!seen('s2'))return say(rescueHint('s2'));
  if((to==='engine'||to==='med')&&!seen('s4'))return say('Die Tür rührt sich nicht. Am Sicherungskasten blinkt etwas.');
  enter(to,at,face,first)
 },extra);
 const enna=(box,x)=>spot('patient','Enna',box,x,'talk','Enna hält das Bein ganz still. Sie hat mich längst gesehen.',()=>crewTalk('enna'));
 const jona=(box,x)=>spot('jona','Jona',box,x,'talk','Anzug heil, Visier klar. Jona geht es gut.',()=>crewTalk('jona'));
 if(s.room==='lock')return [
  door('hangar',[37,45,80,101],84,424,-1,'','exit left'),
  ...(!seen('a4')?[enna([209,103,64,52],196),jona([277,86,39,68],321)]:[]),
  ...(s.bedOut&&!seen('a4')?[spot('cot','Liege',[108,117,86,44],99,'use','Sie ist bereit. Jetzt fehlt nur noch Ennas Zustimmung.',()=>crewTalk('enna'))]:[]),
  spot('list','Packliste',[324,76,34,41],316,'look',records.hatchScan[1]),
  door('hall',[383,46,74,98],404,232,1,'Kein Licht. Wenigstens blinkt der Sicherungskasten.','exit')
 ];
 if(s.room==='hall')return [
  door('lock',[207,156,64,39],233,395,-1,'','exit down'),
  door('med',[20,40,81,104],83,415,-1,'Mein alter Arbeitsplatz. Sogar der Wagen steht noch da.'),
  door('engine',[375,50,87,96],396,66,1,'Drei Rohre. Bei einem davon sehe sogar ich, was kaputt ist.'),
  spot('belt',s.cover?'Halter am Gepäckband':'Wartungsklappe',[187,108,83,36],187,'open',seen('s3')?'Der Halter ist leer.':'Ein Blitz auf der Klappe. Das Zeichen ist auch am Sicherungskasten.',conveyor),
  spot('fuse','Sicherungskasten',[272,39,61,64],281,'use',seen('s4')?'Alle Lampen leuchten.':'Ein Kupferstück ist zerbrochen. Der Halter hat zwei versetzte Löcher.',fuse)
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
  ...(!s.bedOut?[spot('bed','Rettungsliege',[164,103,102,55],279,seen('a3')?'push':'use',seen('a3')?'Ich kann sie schieben.':'Auf der Zeichnung sind eine Beinschiene und ein Griff mit zwei Krallen.',stretcher)]:[]),
  spot('cart','Sauerstoffwagen',[347,98,50,54],339,'use',seen('b1')?'Der Wagen hat eine eigene Leitung.':'Der Verteiler mit dem Dreieck ist angeschraubt.',()=>{
   if(seen('b1'))return say('Den Verteiler habe ich schon abgenommen.');
   complete('b1');say('Ein dreieckiger Anschluss. Wo habe ich das schon mal gesehen?')
  }),
  spot('monitor','Herzmonitor',[346,47,56,48],332,'look','Das ist die Testkurve. So entspannt ist hier gerade niemand.')
 ];
 if(s.room==='engine')return [
  door('hall',[5,55,77,91],66,397,-1,'','exit left'),
  spot('pipes','Tankstand',[153,44,162,94],211,'use','Drei Leitungen. Die mittlere ist gesperrt.',()=>pumpStation()),
  spot('lever','Gelber Hebel',[316,68,42,71],307,s.pumping?'push':'pull',s.pumping?'Die Tanks sind voll. Die Schläuche hängen noch.':'Die Sperre löst sich nach dem Leitungstest.',()=>lever()),
  spot('tank','Vorratstank',[380,20,90,121],358,'look','Genug Treibstoff für die MÖWE. Jetzt muss er nur noch in die richtigen Rohre.')
 ];
 if(s.room==='pit')return [
  door('hangar',[0,140,51,60],29,251,1,'','exit left'),
  spot('seats','Sitzplan',[135,115,209,71],240,'use','Der Bordcomputer zählt die Besatzung.',()=>seatPlan()),
  spot('skyline','Horizont',[116,23,240,78],240,'look','Von hier sieht der Planet fast friedlich aus.')
 ];
 if(s.room==='canyon'&&seen('s4'))return [
  spot('spare','Notfach unter der Rampe',[132,128,45,36],192,'open',seen('b2')?'Das Fach ist leer.':'Das Dreieck von der Packliste.',()=>{
   if(seen('b2'))return say('Das Fach ist leer. Die großen Flaschen links bleiben hier.');
   popup('Kapsel 07 / Notfach','Eine kleine versiegelte Flasche. Die Anzeige steht auf voll.',[['Ersatzflasche nehmen',()=>{complete('b2');say('Eine für Enna. Mein eigener Vorrat bleibt, wo er ist.')} ]])
  })
 ];
 if(s.room!=='hangar')return [];
 return [
  spot('wheel',seen('s1')?'Außenschleuse':'Handrad der Seitentür',[441,82,39,68],431,seen('s1')?'go':'open',seen('s1')?'Jona und ich haben die Tür geöffnet.':'Da klopft jemand von der anderen Seite.',sideDoor,seen('s1')?'exit':''),
  spot('cockpit','Cockpit',[248,64,82,34],256,'use','Das Cockpit liegt direkt über der Ladeplattform.',boarding),
  spot('hold','Serviceklappe',[209,91,38,34],214,'open','Zwei Kufen auf dem kleinen Schild. Dahinter liegt der dritte Sitz.',thirdSeat),
  ...(seen('s4')?[
   spot('stern','Tankklappe',[113,68,55,52],150,'open','Zwei Pfeile. Einer führt zur Fähre, der andere von ihr weg.',stern),
   spot('port','Sauerstoffanschluss',[304,97,26,34],289,'use','Eine dreieckige Buchse für die Luft am dritten Platz.',oxygen),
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
