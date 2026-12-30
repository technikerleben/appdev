'use strict';
// Die neue Fassung teilt sich Räume und Bedienung mit der Kampagne, aber keine Spielstände.
const singleTrip=/(?:^|[?&])flug=1(?:&|$)/.test(globalThis.location?.search||'');
const oneTrip=(()=>{
 function switchOption(){
  return [[singleTrip?'Zur bisherigen Kampagne':'Ein Flug reicht · eigener Spielstand',
   ()=>location.assign(location.pathname+(singleTrip?'':'?flug=1'))]]
 }
 function setup(){
  items.scanner[1]='Eine neue Messung kostet 15 % Akku. Der Nahfunk am Riss läuft auch bei leerem Akku.';
  Object.assign(records,{
   memory:['Flugspeicher 03','Die Bahn der ALBATROS vor dem Absturz.'],
   sight1:['Peilglas · 04:10','Ein Licht zwischen den beiden hellen Sternen.'],
   sight2:['Peilglas · 04:18','Der mittlere Punkt ist nach rechts unten gewandert.'],
   course:['Neue Bahn','Auf dem alten Kurs kämen wir hinter der ALBATROS an. Die Korrektur liegt im Flugrechner.'],
   seven:['Kapsel 07','Zwei abgerissene Gurte. Im Staub zieht sich eine Schleifspur zum Steg.'],
   warn:['Nahfunk','Im Rauschen antwortet jemand mit drei Schlägen.'],
   pulse:['Sender','Drei Impulse. Beim vierten bleibt die Lampe dunkel.'],
   bus:['Bordnetz','Die Zelle am Heck liefert Strom. Der Antrieb steht.'],
   examStart:['Untersuchung','Puls und Atmung unauffällig. Enna kann die Zehen bewegen.'],
   toeFeeling:['Berührung','Enna hat die Berührung zunächst kaum gespürt.'],
   engine:['Maschinenraum','Der Hilfskühler ist kalt. Die Leitung hat einen Doppelrand.'],
   tankScan:['Hilfskühler','Die Manschette passt auf eine Leitung mit zwei Rändern.'],
   s2:['Drei Plätze','Enna will auf die Liege. Jona hat die kleine Flasche unter der Rampe von 07 verstaut.'],
   refRun:['Ennas Vergleich','Der Druck blieb bei Ennas letztem Flug bis zum Ende gleich.'],
   curve:['Testlauf','Zuerst fällt der Druck, dann geht der Antrieb aus. Die Zelle liefert weiter Strom.'],
   gap:['Im Spiegel','Beim Kippen hebt sich der Halter am Heck vom Rahmen ab.'],
   c1:['Bruchstelle','Ich habe den gebrochenen Halter am Heck markiert. Die Abschaltung hat den Antrieb geschützt.'],
   sleeve:['Manschette','Der Doppelrand vom Hilfskühler passt ans Heck.'],
   c2:['Handwinde','Die Winde hebt die Kufe.'],
   yoke:['Joch','Das Joch trägt die Kufe. Der Haken ist frei.'],
   clear:['Freie Bahn','Die Winde hat die Strebe aus der Startbahn gezogen.'],
   c3:['Doppelrand','Die Manschette sitzt auf der Leitung.'],
   c4:['Prüfbalg','Im Stand hält der Druck.'],
   beltOK:['Gurt','Enna kann beide Hände loslassen.'],
   limit:['Belastungsgrenze','Bis zum vierten Strich hält der Druck. Beim fünften fällt er.'],
   e2:['Besatzung','Jona, Enna und ich. Drei Personen an Bord.']
  })
 }
 function mark(...keys){keys.forEach(record);ui();tone(720,.09)}
 function choice(test,name,fn){return test?[[name,fn]]:[]}
 function goal(detail=false){
  if(s.room==='canyon'&&s.air<64)return detail?'Nimm das Seil zur Hochebene und fülle in 03 auf.':'Wo gibt es auf dem Rückweg Luft?';
  if(s.voyage==='warning')return s.cargo.path==='A'?(detail?'Nimm Schub zurück.':'Wie weit liegen die beiden Striche auseinander?'):(detail?'Begrenze den Schub.':'Wo steht die Nadel?');
  if(['safe','end'].includes(s.voyage))return 'Alle drei sind an Bord der ALBATROS.';
  if(s.voyage)return detail?'Wähle den Punkt rechts unten. Gleiche die Geschwindigkeit an und schalte erst dann den Antrieb aus.':'Was bewegt sich gegenüber den beiden Sternen?';
  const next=[
   [!seen('s1'),'Wohin führt die Spur von 07?','Über den Steg zum Hangar. Untersuche die Schleifspur am Boden oder den hellen Riss rechts an der Tür.'],
   [!seen('s2')||!seen('a0'),'Wie geht es den beiden?',!seen('s2')?rescueHint('s2'):examHint(true)],
   [!seen('s4'),'Im Flur ist es dunkel.',rescueHint(seen('s3')?'s4':'s3')],
   [!seen('curve'),'Was passiert vor dem Abschalten?','Spule am grünen Testdisplay im Hangar zurück.'],
   [!seen('gap'),'Wie sieht das Heck von hinten aus?','Kippe die Fähre am verbogenen Tor. Beobachte den Spalt.'],
   [!seen('c1'),'Wo fängt das Leck an?','Markiere am Tor den Halter.'],
   [!seen('c2'),'Auf der Kufe liegt das Gewicht der Fähre.','Hebe die Kufe mit der Handwinde an.'],
   [!seen('yoke'),'Was kann die Last übernehmen?','Raste an der Winde das Joch ein.'],
   [!seen('sleeve'),'Die Leitung hat einen Doppelrand.','Hol die Manschette am Hilfskühler im Maschinenraum.'],
   [!seen('c4'),'Hält die Leitung im Stand?','Montiere die Manschette am Heck und drücke den Prüfbalg.'],
   [!seen('clear'),'Was hängt da vor dem Bug?','Zieh die Dachstrebe mit dem freien Haken weg.'],
   ...['a1','a2','a3','b1','b2','b3','b4','a4'].map(id=>[!seen(id),id[0]==='b'?'Wie bekommt Enna eigene Luft?':'Wie kommt Enna auf die Liege?',rescueHint(id)]),
   [!seen('e1'),'Hält die Leitung, wenn die Fähre kippt?',loading.goal(true)],
   [!seen('course'),'Wo ist die ALBATROS jetzt?',!seen('memory')?'Lies den Flugspeicher in 03.':'An der KEPLER auf der Hochebene zwei Sichtungen zu verschiedenen Zeiten festhalten. Gleiche sie mit der alten Bahn ab.'],
   [!seen('e2'),'Sind alle drei erfasst?',rescueHint('e2')],
   [!seen('beltOK'),'Wo rutscht Enna weg?','Prüfe den mittleren Gurt.'],
   [s.latches!==2,'Wie viele Riegel hat die Luke?','Schließe beide Riegel an der Luke.'],
   [!seen('limit'),'Wie weit hält die Leitung?','Prüfe am Sitzplan die Belastung bis zum fünften Strich.'],
   [true,'Welche Bahn bleibt unter Ennas Strich?','Mit der flachen Bahn musst du drei Minuten früher starten.']
  ];
  return next.find(row=>row[0])[detail?2:1]
 }
 function targets(list){
  const add=(id,name,box,x,look)=>list.push(obj(id,name,box,x,'use',look));
  const drop=(...ids)=>list=list.filter(o=>!ids.includes(o.id));
  switch(s.room){
   case 'land':drop('cord');break;
   case 'pod':drop('radar');add('memory','Flugspeicher',[162,84,96,66],258,'Die letzte Bahn der ALBATROS.');break;
   case 'ridge':
    drop('relay','wreck');add('scope','Brücke der KEPLER',[198,74,164,54],256,'Am Fenster hängt noch das Peilglas.');break;
   case 'canyon':
    drop('tanks','plate','reserve');
    list.find(o=>o.id==='seven').look='Zwei Paar Stiefelspuren führen zum Steg. Eine Spur schleift.';
    list.find(o=>o.id==='beacon').look=seen('silent')?'Die orange Lampe ist aus. Unter den Steinen blitzt es weiter.':'Der Sender hat einen Schalter an der Seite.';
    if(!s.plotted)list.push(...rescueObjects());
    list.find(o=>o.id==='seven').box=[81,44,94,88];
    add('straps','Leere Gurte',[47,98,34,52],78,'Beide Gurte sind durch.');break;
   case 'hangar':
    drop('terminal','engine','power','stern');
    if(!seen('s1')){
     drop('wheel');
     add('track','Schleifspur',[326,161,131,24],385,'Ein breiter Strich im Staub. Er endet am Handrad.');
     add('crack','Licht im Türspalt',[434,73,45,73],424,'Ein Handschuh. Die Lampe blinkt dreimal.');
    }
    add('tracePanel','Testdisplay',[40,87,49,60],96,'Die letzte Minute vor der Abschaltung.');
    add('mirror','Verbogenes Tor',[92,46,74,66],123,'Im Blech spiegelt sich die Rückseite der Fähre.');
    add('pipe','Heckleitung',[100,112,62,38],149,'Ein nasser Fleck unter der Leitung.');
    add('winch','Handwinde',[166,118,43,44],180,'Das Stahlseil läuft unter der Kufe durch.');
    add('beam','Dachstrebe',[329,16,85,79],359,seen('clear')?'Die Strebe liegt an der Wand.':'Das krumme Ende reicht bis vor den Bug.');break;
   case 'engine':
    drop('pipes','lever','tank');add('sleeve','Hilfskühler',[156,48,146,91],215,'Unter dem Staub erkenne ich zwei Ränder.');break;
   case 'pit':
    if(s.voyage)return [obj('orbit','Frontscheibe',[0,0,480,200],240,'use','Freie Sicht.')];
    add('nav','Flugrechner',[342,106,82,72],240,'Kurs, Belastung und Startfreigabe.');break
  }
  return list
 }
 function act(id,v,item){
  const actions={
   memory:()=>{mark('memory');popup('Kapsel 03 / Flugspeicher',[['suit','Da ist die ALBATROS.'],['ari','Da war sie, als du in die Kapsel gestiegen bist.']],compare())},
   scope:()=>scope(),straps:()=>say('Beide Gurte sind durch. Die großen Flaschen sind weg.'),
   seven:()=>{mark('seven');say('Zwei Paar Stiefel. Dann wird aus einem Paar ein Strich.')},
   beacon:recorderSignal,caps:recorderSignal,
   track:()=>door(false),crack:()=>door(true),tracePanel:()=>trace(),mirror:()=>mirror(),
   pipe:repair,winch,beam,sleeve:cooler,nav:()=>seen('e2')?controls():seatPlan(),orbit:orbit
  };
  if(!Object.hasOwn(actions,id))return false;
  if(!item&&!['use','go','open','push','pull','take'].includes(v))say(verbReply(nearby().find(o=>o.id===id),v));
  else if(item==='scanner'&&id==='memory')survey();
  else if(item&&!['scanner','tool'].includes(item))say('Das passt hier nicht.');
  else actions[id]();
  return true
 }
 function signal(){
  if(scans().length<3)return popup('ARI / Messungen','Drei Messorte. Düse, Kapsel 03 und Pilze auf der Hochebene.');
  mark('trace');
  popup('Nahfunk / Elf Sekunden','Die Signale kommen aus der Schlucht. Der vierte Impuls fehlt.',[
   ['Aufzeichnen',()=>{mark('wait');say('Drei Impulse. Dann Stille.')}],
   ['Sieben warnen',()=>{mark('warn');say(seen('s1')?'Jona klopft dreimal zurück.':'Drei Schläge im Rauschen.')}]
  ])
 }
 function compare(){
  return choice(seen('sight2')&&seen('memory')&&!seen('course'),'Bahnen vergleichen',()=>{
   popup('ALBATROS / Abweichung',[['suit','Wenn wir nach dem alten Plan fliegen, wo kommen wir dann raus?'],['ari','Hinter ihr.'],['suit','Wie weit?'],['ari','Zu weit.']],
    [['Korrektur übernehmen',()=>{mark('course');say('Neue Bahn im Flugrechner.')}]]);tripArt.panel('course')
  })
 }
 function scope(later=seen('sight2')){
  const label=later?'04:18':'04:10';
  popup('Peilglas / '+label,seen('course')?'Die Korrektur ist gespeichert.':seen('sight2')?'Der Punkt zwischen den Sternen wandert nach rechts unten.'+(seen('memory')?'':' Mir fehlt die alte Bahn aus 03.'):
   later?'Eben stand er noch zwischen den beiden.':seen('sight1')?'Erste Sichtung gespeichert. Wenn ich jetzt blinzle, find ich den nie wieder.':'Von hier aus hab ich mal eine Sonnenfinsternis gesehen. Damals war da noch eine Wand.',[
   ['Position festhalten',()=>{
    if(seen(later?'sight2':'sight1'))return say('Diese Uhrzeit habe ich schon.');
    mark(later?'sight2':'sight1');scope(later)
   }],
   ...choice(seen('sight1'),later?'Zur ersten Sichtung':'Acht Minuten vorspulen',()=>scope(!later)),...compare()
  ]);tripArt.panel('stars',later)
 }
 function door(signal){
  if(seen('s1'))return enter('lock',65,1);
  popup(signal?'Nahsignal / Türspalt':'Schleifspur / Handrad',signal?
   [['radio','… falls das jemand hört, wir sind …'],['suit','Jona, ich seh deine Hand.'],['radio','Welche?'],['suit','Die, mit der du mir gerade ins Gesicht leuchtest.'],['radio','Oh. Warte.']]:
   [['suit','Kannst du das noch mal machen?'],['radio','Ich drück von hier. Dreh du am Rad.'],['suit','Jona?'],['radio','Ja. Ich hab die Tür.'],['suit','Sicher?'],['radio','Frag mich gleich noch mal.']],
   [['Handrad drehen',()=>{
    s.rescueSave=JSON.parse(JSON.stringify(s));s.heardSignal=signal;complete('s1');enter('lock',65,1);quiet();
    popup('In der Nische',[['suit','Wie geht’s ihr?'],['radio','Sie sagt, ihr geht’s gut.'],['enna','Ich sitz direkt neben dir, Jona.'],['suit','Enna. Wie geht’s dir?'],['enna','Gut.'],['enna','Bleibst du kurz hier?']],[],'Bei ihr bleiben')
   }]])
 }
 function talk(who){
  if(seen('a4'))return boarding();
  const enna=who==='enna',key=enna?'metEnna':'metJona',first=!s[key];
  remember(key);if(!seen('s2')&&s.metEnna&&s.metJona)complete('s2');
  const lines=enna?
   [['enna','Jona will mich ins Cockpit tragen.'],['suit','Was willst du?'],['enna','Deine Liege. Mit den kleinen Rollen.'],['suit','Die passt durch die Luke?'],['enna','Auf den Zentimeter. Ich hab den dritten Sitz selber umgebaut.']]:
   [['radio','Bis zum Steg hab ich sie gestützt. Dann hab ich sie auf der Sitzschale hergezogen.'],['suit','Und der Verband?'],['radio','Von mir. Ich hatte noch zwei Kabelbinder.'],['suit','Halt mir gleich mal die Lampe.'],['radio',seen('b2')?'Du hast die Kleine mitgebracht. Ich bin dreimal drübergeklettert.':'Unter der Rampe von Sieben liegt noch eine kleine Flasche. Ich hab das Fach selbst gepackt.']];
  popup('Schleuse / '+(enna?'Enna':'Jona'),first?lines:enna?
   [['enna',s.bedOut?'Die Rollen quietschen immer noch.':seen('a1')?'Die Liege steht in der Krankenstation.':'Der Griff für die Liege steckt unter meinem Sitz.']]:
   [['radio',seen('s4')?'Links die Krankenstation, rechts der Hilfskühler.':'Am Gepäckband ist derselbe Blitz wie am Sicherungskasten.']],[
   ...choice(enna&&ready('a0'),'Zeig mir das Bein',askExam),
   ...choice(enna,'Über die MÖWE sprechen',compareRun),
   ...choice(enna,'Wo ist die ALBATROS?',aboutCourse),
   ...choice(s.bedOut&&seen('a0'),'Auf die Liege',()=>transfer(0))
  ],'Weiter')
 }
 function aboutCourse(){
  const reply=seen('course')?'Ich hab sie zweimal durchs Peilglas gekriegt. Den Versatz hab ich eingetragen.':
   seen('sight2')?'Ich hab zwei Positionen mit Uhrzeit. Ich muss sie noch mit der alten Bahn vergleichen.':
   seen('sight1')?'Ich hab da oben einen Punkt gefunden. Ob er sich bewegt, weiß ich noch nicht.':
   seen('memory')?'Ich weiß, wo sie vor dem Absturz war.':'Von hier unten krieg ich sie nicht ans Funkgerät.';
  popup('Nahfunk',[['enna','Wo ist die ALBATROS?'],['suit',reply],['radio','Ich hab die ganze Zeit hier reingesprochen.'],['suit',s.heardSignal||seen('warn')?'Mich hast du erreicht.':'Das Klopfen hab ich gehört.']],[],'Weiter')
 }
 function compareRun(){
  const lines=seen('c1')?[['suit','Der Halter am Heck ist ab. Wenn sie kippt, zieht’s die Leitung auf.'],['enna','Und die Zelle?'],['suit','Der geht’s prima.'],['radio','Ich hätt die Zelle getauscht.'],['enna','Du hast sie doch selbst eingebaut.'],['radio','Eben.']]:
   seen('curve')&&seen('gap')?[['suit','Im Spiegel bewegt sich was. Und in der Aufzeichnung fällt der Druck.'],['enna','Hast du beides gleichzeitig vor dir?'],['suit','Jetzt ja.']]:
   seen('curve')?[['suit','Der Druck fällt. Einen Augenblick später geht der Antrieb aus.'],['enna','Und die Zelle?'],['suit','Die liefert weiter.'],['enna','Ich leg dir meinen alten Lauf drunter.']]:
   seen('gap')?[['suit','Wenn sie kippt, hebt sich hinten ein Stück von der Leitung.'],['enna','Wie weit?'],['suit','Vielleicht einen Fingerbreit.'],['enna','Zeig mir mal, wann das passiert. Ich hab noch den letzten sauberen Lauf.']]:
   [['enna','Hast du sie schon laufen hören?'],['suit','Ich hab erst mal euch gesucht.'],['enna','Im Cockpit liegt noch mein letzter Probeflug. Da lief sie sauber. Gib mir dein Display.']];
  mark('refRun');popup('MÖWE / Probeflug',lines,[],'Weiter')
 }
 function transfer(step){
  if(!seen('b4'))return say('Vor dem Umsetzen prüfe ich noch Ennas Luftanschluss an der MÖWE.');
  popup('Schleuse / '+['Am Polster','Auf drei','Auf der Schiene'][step],step===2?[['suit','Dein Bein liegt auf.'],['enna','Dann los.']]:step===1?
   [['enna','Ja. Jona, du nimmst das Fußende. Und ihr sagt mir vorher, wenn ihr mich anhebt.'],['suit','Eins. Zwei. Drei.']]:
   [['suit','Ich halte dein Bein. Leg die Hand hier aufs Polster.'],['enna','Hier?'],['suit','Ja. Bist du so weit?']],
   [[['Auf Ennas Zeichen warten','Auf drei anheben','Gemeinsam zur MÖWE'][step],()=>step===2?rollBed(true):transfer(step+1)]],'Warte noch');
  tripArt.panel('transfer',step)
 }
 function trace(rewind=false){
  if(rewind)mark('curve');
  popup('Testdisplay / Letzter Lauf',rewind?'Druckabfall bei 12 s. Antrieb aus bei 16 s. Die Zelle liefert weiter Strom.'+(seen('refRun')?' Blass dahinter liegt Ennas Probeflug.':''):'Antrieb ausgefallen. Wann genau?',[
   ['Zurückspulen',()=>trace(true)],['Ersatzzelle testen',()=>popup('Zelle voll','Der Antrieb geht wieder an derselben Stelle aus.',[['Zur Aufzeichnung',()=>trace()]])]
  ]);tripArt.panel('curve',rewind)
 }
 function mirror(tilt=false){
  if(tilt)mark('gap');
  popup('Tor / Spiegelbild',seen('c1')?'Die Bruchstelle ist markiert.':tilt?'Zwischen Halter und Rahmen ist plötzlich Luft.':'Im Tor seh ich die Rückseite.',[
   [tilt?'Kufe absetzen':'Kufe leicht kippen',()=>mirror(!tilt)],
   ...choice(!seen('c1'),'Halter markieren',()=>{
    if(!seen('gap')||!seen('curve'))return say(!seen('gap')?'Was bewegt sich da?':'Wann fällt der Antrieb aus? Die Aufzeichnung fehlt mir noch.');
    mark('c1');popup('Heck / Bruchstelle',[['suit','Hier reißt es auf, sobald sie kippt.'],['ari','Und warum schaltet der Antrieb ab?'],['suit','Damit er uns nicht heißläuft. Das Abschalten funktioniert.'],...(seen('refRun')?[['enna','Dann lass die Zelle drin.']]:[])],[],'Weiter')
   })]);tripArt.panel('mirror',tilt)
 }
 function cooler(){
  if(seen('sleeve'))return say('Die Halterung ist leer.');
  popup('Hilfskühler','Kalt. Zwei Ränder. Einen davon hätte ich unter dem Dreck fast übersehen.',[['Manschette abnehmen',()=>{mark('sleeve');say('Die nehme ich mit zum Heck.')}]]);tripArt.panel('sleeve')
 }
 function winch(){
  if(!seen('c1'))return say('Bevor ich sie anhebe, muss ich die Bruchstelle finden.');
  if(seen('yoke'))return say('Das Joch trägt die Kufe. '+(seen('clear')?'Die Strebe ist weg.':'Der Haken ist frei.'));
  popup('Handwinde',seen('c2')?'Das Seil steht unter Spannung. Unter die Kufe passt jetzt das Joch.':'Die Kufe drückt auf die Leitung.',[
   seen('c2')?['Joch einrasten',()=>{mark('yoke');effects.loadingSound('lock');popup('Handwinde',[['suit','ARI?'],['ari','Das Joch trägt sie. Du kannst loslassen.'],['suit','Das hatte ich schon.']],[],'Weiter')}]:
   ['Kufe anheben',()=>{mark('c2');winch()}]
  ]);tripArt.panel('winch',seen('c2'))
 }
 function beam(){
  if(seen('clear'))return say('Vom Bug bis zum Tor ist jetzt Platz.');
  if(!seen('yoke'))return say(seen('c2')?'Wenn ich den Haken jetzt löse, kommt die ganze Fähre runter.':'Die Winde hängt noch an der Kufe.');
  popup('Dachstrebe','Der lose Haken reicht bis zur Strebe.',[['Strebe wegziehen',()=>{mark('clear');effects.loadingSound('lock');say('Vom Bug bis zum Tor ist jetzt Platz.')} ]])
 }
 function repair(){
  if(!seen('c1'))return popup('Heckleitung','Über der Pfütze ist alles trocken.',[['Fleck abdecken',()=>say('Jetzt ist der Lappen oben nass.')]]);
  if(!seen('c2'))return say('Unter der Kufe ist kein Platz für meine Hand.');
  if(!seen('sleeve'))return say('Die Leitung hat zwei Ränder. Mir fehlt die passende Manschette.');
  if(seen('c4')){
   if(s.cargo?.path)return say(seen('e1')?'Die Leitung hält unter Last.':'Die Befestigung sitzt. Die Nachprobe steht noch aus.');
   if(seen('tiltTest'))return say('Der Druck fällt unter Last.');
   if(!seen('yoke'))return say('Für den Bewegungstest muss erst das Joch einrasten.');
   if(!seen('s2'))return say('Ich kann das Joch nicht bewegen und gleichzeitig den Druck prüfen.');
   return popup('Heck / Prüfspiel','Das Joch trägt die Kufe. Eine Daumenbreite Spiel bleibt.',[['Joch bewegen lassen',()=>{
    mark('tiltTest');popup('Druckabfall',[['suit','Jona, beweg sie mal. Nur ein Stück.'],['radio','So?'],['suit','Halt.'],['radio','Zu viel?'],['suit','Wie weit war das?'],['radio','Eine Daumenbreite.'],['suit','Und ich wär so mit ihr losgeflogen.']],[],'Weiter');
    tripArt.panel('gauge',true)
   }]])
  }
  popup('Heckleitung',seen('c3')?'Die Manschette sitzt. Der Prüfbalg ist voll.':'Beide Ränder liegen frei.',[
   seen('c3')?['Prüfbalg drücken',()=>{mark('c4');say('Der Druck hält im Stand.')}]:['Manschette montieren',()=>{mark('c3');repair()}]
  ]);tripArt.panel('sleeve',seen('c3'))
 }
 function exit(){
  s.latches=0;
  popup('MÖWE / Ausstieg',[['radio','Du gehst noch mal raus?'],['suit','Ja.'],['enna','Wir sind hier.']],[],'Weiter')
 }
 function controls(){
  if(s.room!=='pit')return;
  if(s.voyage)return orbit();
  if(!seen('e2'))return seatPlan();
  const status=['Drei Personen',seen('course')?'Bahn korrigiert':'Bahndaten fehlen',seen('clear')?'Startbahn frei':'Strebe vor dem Bug',seen('beltOK')?'Gurt sitzt':'Gurt ungeprüft',s.latches===2?'Luke zu':'Luke offen'];
  popup('MÖWE / Startkontrolle',status.join(' · '),[
   ...choice(!seen('beltOK'),'Gurt prüfen',belt),
   ...choice(s.latches!==2,'Luke prüfen',hatch),
   ...choice(seen('counterbeat')&&!recordingChoice(),'Außenkamera',cameraTalk),
   ...compare(),['Belastung prüfen',loadTest],['Startfenster',()=>windowPlan()]
  ],'Zum Cockpit')
 }
 function belt(){
  popup('Bordfunk / Platz drei',[['suit','Wie sitzt du?'],['enna','Gut.'],['enna','Wenn ich mich abstütze, rutscht mir die Hüfte weg.'],['suit','Danke.'],['enna','Ja, ja.'],['radio','Welchen soll ich nachziehen?']],
   ['Kopfende','Mitte','Fußende'].map((name,i)=>[name,()=>{
    if(i!==1)return popup('Platz drei',[['enna','Ich rutsch immer noch.']],[['Noch mal',belt]]);
    mark('beltOK');popup('Platz drei',[['radio','Und jetzt?'],['enna','Jetzt kann ich loslassen.']],[['Zur Kontrolle',controls]])
   }]))
 }
 function hatch(){
  popup('Luke / Verriegelung',s.latches?'Oben verriegelt. Ich hatte gehofft, der Satz wäre länger.':'Die Luke hat zwei Riegel.',[
   [s.latches?'Unten verriegeln':'Oben verriegeln',()=>{
    s.latches=(s.latches||0)+1;save();effects.loadingSound('lock');
    if(s.latches<2)return hatch();
    popup('Luke',[['ari','Oben und unten verriegelt.'],['suit','Danke.']],[['Zur Kontrolle',controls]])
   }]
  ])
 }
 function loadTest(){
  if(!seen('clear')||!seen('course'))return popup('Prüfung gesperrt',!seen('clear')?'Die Dachstrebe hängt vor dem Bug.':'Die aktuelle Bahn der ALBATROS fehlt.',[['Zur Kontrolle',controls]]);
  popup('MÖWE / Unter Last',[['enna','Den Strich hab ich dir gesetzt. Bis dahin hält sie den Druck.'],['suit','Und dahinter?'],['enna','Geh noch einen Strich weiter. Ich zeig’s dir.']],
   [['Fünften Strich prüfen',()=>{mark('limit');popup('Belastungsgrenze','Beim fünften Strich fällt der Druck. Vier hält sie aus.',[['Zur Kontrolle',controls]]);tripArt.panel('load',true)}]]);
  tripArt.panel('load',false)
 }
 function windowPlan(note=''){
  const missing=!seen('limit')?'Belastungsgrenze unbekannt.':s.latches!==2?'Die Luke ist offen.':!seen('beltOK')?'Jona ist mit dem Gurt noch nicht fertig.':'';
  if(missing)return popup('Keine Freigabe',missing,[['Zur Kontrolle',controls]]);
  popup('Startfenster / Zwei Bahnen',(note?note+'|':'')+'Treffpunkt um 04:32. Steil dauert der Aufstieg 5 Minuten, flach 8 Minuten. Die Uhr wartet auf dich.',[
   ['Steil · 04:27',()=>windowPlan('Fünf Striche. Schub über der Belastungsgrenze.')],
   ['Flach · 04:27',()=>windowPlan('Wenn du dort ankommst, ist sie schon vorbei.')],
   ['Flach · 04:24',()=>popup('Start bereit / Ein Aufstieg',s.briefed?'Alle drei angeschnallt. Bahn frei.':[['radio','Hast du das mit dem Start schon mal gemacht?'],['suit','ARI hat mir das mal gezeigt.'],['ari','Ich wollte es dir zeigen.'],['suit','Ach. Der Beamer.'],['enna','Komm, Mädchen.']],
    [['Starten',()=>{quiet();s.briefed=true;stage('launch')}]],'Noch warten')]
  ]);tripArt.panel('plan')
 }
 // Animationszeit ist flüchtig. Gespeichert wird immer der letzte sichere Abschnitt.
 let started=null,view=null,hit=0,engine=null;
 const phases=['launch','warning','rise','light','stars','target','matched','capture','safe','end'];
 function valid(value){
  return value.room==='pit'&&phases.includes(value.voyage)&&value.cargo?.stage===3&&
   ['e1','e2','course','clear','limit','beltOK'].every(k=>value.log?.includes(k))&&value.latches===2
 }
 function syncFlight(){
  const phase=s.voyage,climb=phase==='launch'||phase==='rise';
  if(!climb&&engine){engine.stop();engine=null}
  $('skip').hidden=!climb;
  $('skip').onclick=climb?()=>{stage(phase==='launch'?'warning':'light');orbit()}:null;
  if(!phase){started=null;hit=0}
 }
 function stage(name){
  s.voyage=name;started=null;hit=0;ui();center();roomSound()
 }
 function warning(){
  const A=s.cargo.path==='A',correct=A?'Schub zurücknehmen':'Schub begrenzen';
  popup('Aufstieg / '+(A?'Heckspiegel':'Druckanzeige'),A?
   [['radio','Weiße Striche. Eben war’s einer.'],['suit','Das Heck bewegt sich.']]:
   [['enna','An meinem Strich vorbei. Sie fällt noch.'],['radio','Der Druck!']],
   [correct,'Schub erhöhen','Schub halten'].map(action=>[action,()=>{
    if(action!==correct){
     stage(null);return popup('Versuch abgebrochen','Die Leitung hält nicht. Zurück zum Stand vor dem Start.',[['Zur Flugplanung',()=>windowPlan()]])
    }
    stage('rise');popup('MÖWE',A?[['radio','Wieder einer.']]:[['enna','Da ist sie wieder.']],[['Weiterfliegen',quiet]]);tripArt.panel('gauge',false)
   }]),'Kurz warten');tripArt.panel('gauge',true)
 }
 function sky(){
  popup('Frontscheibe / Drei Lichter','Zwei helle Sterne. Ein schwächeres Licht. Auf der Hochebene lagen acht Minuten zwischen den Bildern.',[
   ['Links oben',()=>say('Der Punkt bleibt stehen.')],
   ['Rechts unten',()=>{stage('target');popup('Sichtkontakt',[['suit','Ich hab sie.']],[['Annähern',orbit]])}],
   ['Rechts oben',()=>say('Die beiden hellen Sterne stehen noch genauso wie vorher.')],
   ['Peilungen ansehen',()=>{popup('Peilglas / 04:10 und 04:18','Der mittlere Punkt wanderte nach rechts unten.',[['Zur Scheibe',sky]]);tripArt.panel('course')}]
  ]);tripArt.panel('stars',true)
 }
 function finish(){
  popup('Fangrahmen / Beide Seiten fest',[['enna','Und? Wie geht’s ihr?'],['suit','Sie hat’s geschafft.']],[['Ende',()=>stage('end')]],'Noch bleiben')
 }
 function recording(){
  const back=seen('watch');
  popup('Kharon IV',back?[['enna','Jona, hast du das gesehen?'],['radio','Die drei am Fluss?'],['enna','Den vierten.']]:
   [['radio','Was war das?'],['enna','Unser Sanitäter. Unten am Fluss.']],[['Wiederholen',recording],['Zur Scheibe',orbit]]);
  tripArt.panel('echo');if(!back)rockKnock()
 }
 function orbit(){
  switch(s.voyage){
   case 'launch':case 'rise':case 'capture':return;
   case 'warning':return warning();
   case 'light':
    popup('Frontscheibe',[['radio','Ich seh da oben ungefähr sechshundert Lichter.'],['suit','Mach mal die Lampe aus.']],[
     ['Lampe aus',()=>{stage('stars');sky()}],
     ...choice(recordingChoice(),seen('watch')?'Blick zurück':'Klopfprobe anhören',recording)
    ]);tripArt.panel('glare');return;
   case 'stars':return sky();
   case 'target':case 'matched':{
    const matched=s.voyage==='matched';
    popup('ALBATROS / Fangrahmen',matched?'ARI · Gleiche Geschwindigkeit. Bugring im markierten Bereich.':'Relativgeschwindigkeit 6 m/s. Bugring außerhalb des markierten Bereichs.',[
     ...choice(!matched,'Geschwindigkeit angleichen',()=>{stage('matched');orbit()}),
     ['Antrieb abschalten',()=>matched?stage('capture'):popup('Zu schnell','Der Ring würde gegen den Rahmen schlagen.',[['Weiter annähern',orbit],['Zur Flugplanung',()=>{stage(null);windowPlan()}]])]
    ]);tripArt.panel('approach',matched);return
   }
   case 'safe':return finish();
   case 'end':return popup('Kepler 03 / Ein Flug reicht','Drei an Bord der ALBATROS.',[['Schluss noch einmal ansehen',()=>stage('capture')],...switchOption()],'Schließen')
  }
 }
 function drawFlight(t){
  view??=createFlightView(seen);started??=t;
  const a=s.voyage,dt=t-started,still=calmScenery?.matches;
  const g=ctx;g.save();g.scale(2,2);
  if(['launch','warning','rise'].includes(a)){
   const up=a==='rise',u=a==='warning'?1:Math.min(1,dt/(still?600:up?2900:5100));
   const progress=(up?.63:0)+(up?.37:.63)*(still?1:u);
   if(a!=='warning'){
    engine??=effects.ignition();engine?.update(progress)
   }
   view.ascent(g,still?0:t/1000,progress,false);
   if(a!=='warning'&&u===1){stage(up?'light':'warning');orbit()}
  }else if(a==='end'){
   if(!still&&dt<1300){
    view.space(g,t/1000);tripArt.catchRing(g,1,true);g.globalAlpha=dt/1300
   }
   g.fillStyle='#030511';g.fillRect(0,0,480,200);g.fillStyle='#e7e4f9';g.textAlign='center';g.font='17px Orbit,monospace';g.fillText('KEPLER 03',240,97);
   g.font='9px Orbit,monospace';g.fillText('EIN FLUG REICHT',240,116)
  }else{
   view.space(g,t/1000);
   if(a==='capture'||a==='safe'){
    const u=a==='safe'?1:Math.min(1,dt/3800);
    tripArt.catchRing(g,u,still);
    if(a==='capture'&&u>=.4&&!hit){effects.loadingSound('lock');hit=1}
    if(u>=.67&&hit===1){effects.loadingSound('lock');hit=2}
    if(a==='capture'&&u===1){stage('safe');hit=2;finish()}
   }else if(a==='light'||a==='stars')tripArt.lights(g,a==='light',true);
   else view.drawCarrier(g,39,20,402,t/1000)
  }
  g.restore()
 }
 return {setup,syncFlight,valid,switchOption,goal,targets,act,talk,signal,controls,exit,drawFlight}
})();
