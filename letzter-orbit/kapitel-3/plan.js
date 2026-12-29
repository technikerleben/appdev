'use strict';
// Entwurf. Die IDs sind stabil, Texte und angezeigte Reihenfolge dürfen sich ändern.
const plan = (() => {
 const places = {
  hangar:'Hangar', lock:'Außenschleuse', hall:'Versorgungskorridor', med:'Krankenstation',
  engine:'Maschinenraum', pit:'Cockpit', seven:'Kapsel 07', pod:'Kapsel 03', kit:'Inventar'
 };
 const objects = {tool:'Multitool',scanner:'Scanner',link:'Kupferstück',rail:'Haltegriff',splint:'Beinschiene',reg:'O₂-Verteiler',bottle:'Ersatzflasche',pack:'Sauerstoff-Set'};
 const groups = [
  ['start','Der Weg ins Wrack','Die Crew finden und das Licht einschalten.'],
  ['a','Enna bergen','Enna untersuchen und die Liege vorbereiten.'],
  ['b','Luft für drei','Den defekten Anschluss umgehen.'],
  ['c','Treibstoff','Den richtigen Tankweg finden.'],
  ['end','Drei an Bord','Die Systeme gemeinsam prüfen.']
 ];
 // Alle Einträge in need sind Voraussetzung. Die Reihenfolge zwischen Zweigen bleibt frei.
 const nodes = [];
 function step(id,name,where,need,clue,action,result,miss,hint,add=[],use=[]){
  nodes.push({id,name,where,need,clue,action,result,miss,hint,add,use,group:id[0]==='s'?'start':id[0]==='e'?'end':id[0]})
 }
 step('s1','Die Stimme hinter dem Tor','hangar',[],
  'Der Kurs ist berechnet. Aus dem Funkgerät kommt Jonas Stimme. „Hörst du das?“ Rechts vom gelben Stromverteiler klopft es dreimal.',
  'Dem Klopfen nachgehen. Die neue, geschlossene Seitentür untersuchen und das Handrad drehen. Der Gang zur äußeren Schleuse liegt hinter dieser Tür.',
  'Ein Spalt gibt den Blick auf zwei Helmlampen frei. Am Handrad der Gegenseite hilft Jona mit. Die Tür bleibt offen.',
  'Die Rampe links führt weiterhin zum Wracksteg. Jona meldet sich am Terminal erneut.',
  'Das Klopfen klingt auf der rechten Seite des Hangars lauter.');
 step('s2','Drei Plätze','lock',['s1'],
  'Enna sitzt mit gestrecktem Bein an der Wand. Jona hält die Helmlampe auf eine Skizze mit drei Sitzen. Das Symbol am dritten sieht aus wie zwei Kufen.',
  'Als Sanitäter direkt mit Enna sprechen. Wenn sie schon über Funk mit dir gesprochen hat, erinnert sie dich an dein Versprechen. Sie erklärt den dritten Sitz. Jona zeigt dir den Weg zur Krankenstation. Die Reihenfolge der Gespräche ist frei.',
  'Enna erklärt den umklappbaren Sitz. „Gepäck, hat er gesagt. Gut, dass ich nicht auf ihn gehört habe.“ Jona zeigt die dunkle Tür zum Versorgungsflur. Drei Aufgaben erscheinen im Logbuch.',
  'Enna lässt sich nicht tragen. Sie will die rollbare Liege aus der Krankenstation. Jona bleibt bei ihr.',
  'Warum hat Enna neben den dritten Sitz zwei Kufen gezeichnet?');
 step('s3','Eine Brücke aus Kupfer','hall',['s2'],
  'Die Flurtür lässt sich von Hand aufschieben. Im Sicherungskasten steckt ein gebrochenes Kupferstück. Gleich daneben, am stillgelegten Gepäckband, entdecke ich dieselbe Zickzackmarkierung.',
  'Am stillgelegten Gepäckband die Wartungsklappe öffnen und mit dem Multitool das passende Kupferstück lösen.',
  'Der Halter am Gepäckband ist sichtbar leer. Das Ersatzteil hat an jedem Ende einen Zapfen.',
  'Die Fähre hat schon Strom. ARI zeigt, wo der Strom für den Flur fehlt.',
  'Suche die gezackte Markierung ein zweites Mal. Welches Gerät brauchen wir nicht mehr?',['link']);
 step('s4','Licht im Korridor','hall',['s3'],
  'Die Kontakte im Sicherungskasten liegen schräg gegenüber.',
  'Die Bruchstücke aus dem Halter nehmen. Das Kupferstück drehen, bis beide Zapfen über den Kontakten liegen. Einsetzen und die gelbe Prüftaste drücken.',
  'Licht läuft den Flur entlang. Links fährt die Medizintür auf, rechts läuft der Lüfter des Maschinenraums an. Die Ladeplattform der MÖWE hat Strom. Alle drei Aufgaben lassen sich ab jetzt mischen.',
  'Ohne Ersatzteil leuchtet nur die unterbrochene Leitung. Der Taster verbraucht nichts.',
  'Beide Zapfen müssen gleichzeitig auf die Kontakte passen.',[],['link']);

 step('a0','Ennas „Gut“','lock',['s2'],
  'ARI meldet normale Werte. Enna sagt „Gut“. Ihre Zehen sind blasser als die Haut über dem Verband.',
  'Enna um Erlaubnis bitten. Zehen ansehen oder Druck prüfen, Enna nach der Berührung fragen und Verband oder Bänder untersuchen. Die drei Befunde in beliebiger Reihenfolge sammeln, dann die Kabelbinder mit dem Multitool lösen.',
  'Die Farbe kehrt zurück. Enna spürt die Berührung wieder. Jetzt kann sie dem Transport zustimmen.',
  'Die Anzeige kennt nur den Anzug. Knie und falsche Werkzeuge ändern nichts. Die leere Liege darf schon in die Schleuse.',
  'Vergleiche, was Enna spürt, mit dem, was dir der Anzug anzeigt.');
 step('a1','Der fehlende Griff','hangar',['s4'],
  'Am Laderaum der MÖWE zeigt ein Schild zwei Kufen mit einem waagerechten Strich dazwischen. Die Griffstange steckt unter der Sitzfläche. Enna kennt den Umbau.',
  'Die Serviceklappe öffnen. Sitz drei klappt um. Am freigelegten Griff „Ziehe“, „Nimm“ oder „Benutze“ wählen.',
  'Wo eben noch der Sitz war, passen jetzt die Kufen der Liege hinein. Ein Griff mit zwei Krallen liegt im Inventar. Die seitliche O₂-Buchse bleibt zugänglich.',
  'Die Sitzschale selbst ist vernietet. Enna erklärt per Funk, dass nur die Querstrebe mitgenommen wird.',
  'Sieh unter den dritten Sitz. Der Quergriff hat dieselben Krallen wie die Liege.',['rail']);
 step('a2','Die kurze Schiene','med',['s4'],
  'Im offenen Schrank hängen eine lange Deckenschiene und eine kurze, gepolsterte Beinschiene. Nur eine trägt das Symbol der Liege.',
  'Die kurze Schiene mit dem Kufenzeichen nehmen. Der Sanitäter erkennt sie sofort. „ARI, diesmal kann ich dir erklären, wie das geht.“ Das geht auch vor dem Besuch der Fähre.',
  'Die Halterung im Schrank wird leer. Die kurze Schiene passt in die Aussparung auf der Liege.',
  'Die lange Schiene bleibt im Schrank. Sie gehört an die Decke.',
  'Der gepolsterte Einsatz hat die gleiche Länge wie die Aussparung in der Liege.',['splint']);
 step('a3','Die Liege lösen','med',['a1','a2'],
  'Am rechten Polster sind zwei Schnallen leer. Am Fußende sitzen zwei Ösen. Die Rollen sind blockiert.',
  'Die Liege öffnen. Die Schiene auf das rechte Polster setzen und den Griff am Fußende einhaken. Die Reihenfolge ist frei. Das erste Teil bleibt auch bei einem Raumwechsel an der Liege.',
  'Beide Teile sitzen. Die Rollen sind frei.',
  'Mit nur einem Teil bleibt die zweite Halterung leer. Nichts geht verloren.',
  'Die kurze Schiene passt in die Liege. Mit dem Griff kannst du sie vom Boden lösen.',[],['rail','splint']);
 step('a4','Zusammen schieben','lock',['a3','a0'],
  'Die freien Rollen zeigen zum Flur. Auf dem Boden läuft eine breite Spur zurück zur Schleuse.',
  'In der Krankenstation „Drücke“ oder „Benutze“ an der Liege wählen. Kurze Fahrt durch den geöffneten Flur. In der Schleuse Enna fragen, ob sie bereit ist. Jona hilft Enna auf die Liege. Gemeinsam zur Plattform im Hangar rollen.',
  'Enna wartet gesichert auf der Plattform, sie atmet weiter aus ihrem eigenen Tank. Jona steht am Ladehebel. Der Weg durch die Schleuse bleibt frei. Die beiden sprechen ab jetzt von hier aus.',
  'Bei „Warte noch“ bleibt die Liege in der Schleuse. Sprich Jona noch einmal an, wenn du so weit bist.',
  'Enna entscheidet, wann es losgeht. Sprich sie an, sobald die Liege bei ihr ist.');

 step('b1','Platz für eine Flasche','med',['s4'],
  'Am Wagen neben der Liege hängt ein Verteiler. An einer Buchse ist eine kleine Flasche abgebildet. Der Platz ist leer.',
  'Den Verteiler mit dem Multitool vom Wagen lösen. Die Krankenstation hat ihre eigene Leitung.',
  'Der Anschluss am Verteiler ist dreieckig. Mit einer passenden Flasche hätte Enna ihren eigenen Vorrat.',
  'Ein Verteiler allein schafft keinen zusätzlichen Sauerstoff. Die beiden intakten Sitzleitungen bleiben unangetastet.',
  'Am Wagen ist ein Eingang für eine eigene Flasche eingezeichnet.',['reg']);
 step('b2','Der Vorrat unter der Rampe','seven',['s4'],
  'Jona erinnert sich an das Dreieck unter der Rampe von Kapsel 07. In der Schleuse hängt die passende Packliste. Der Hinweis funktioniert auch ohne den Verteiler.',
  'Vom Hangar über den Steg zurück. An den Reserveflaschen auftanken, wenn nötig. Das dreieckige Notfach unter der Kapselrampe öffnen. An der Ersatzflasche „Nimm“ oder „Benutze“ wählen.',
  'Das Fach steht offen. Beide großen Reserveflaschen bleiben zum Nachfüllen nutzbar. Ein kleines Fenster zeigt, wie voll die Flasche ist.',
  'Die großen Flaschen bleiben am Ladeanschluss. ARI weist auf die kleinere, abnehmbare Reserve unter der Rampe hin.',
  'Untersuche die Unterkante der Rampe von Kapsel 07. Dort ist ein Dreieck.',['bottle']);
 step('b3','Eine eigene Luftquelle','kit',['b1','b2'],
  'Das Dreieck am Verteiler passt zum Verschluss der Ersatzflasche. Die dritte Leitung an der Fähre ist abgerissen.',
  'Im Inventar Flasche und Verteiler in beliebiger Reihenfolge kombinieren. Die Anzeige am neuen Sauerstoff-Set wechselt von leer zu voll.',
  'Die beiden Teile belegen zusammen nur noch einen Platz. Der Sauerstoff des eigenen Anzugs bleibt unverändert.',
  'Die Flasche lässt sich nicht in die alte Leitung einsetzen. „Mir fehlt das Teil vom Wagen in der Krankenstation.“',
  'Beide Dreiecke gehören zusammen. Verbinde die Teile im Inventar.',['pack'],['reg','bottle']);
 step('b4','Hält die Leitung?','hangar',['b3'],
  'An der Seite der Ladeplattform sitzt ein dreieckiger Anschluss mit einer Kappe. Er ist auch bei hochgeklapptem Sitz frei.',
  'Das Sauerstoff-Set einstecken. Danach „Drücke“ oder „Benutze“ am Anschluss wählen. Bleibt der Zeiger im grünen Feld, ist die Leitung dicht.',
  'Zwei Bordanzeigen und eine separate Flasche leuchten. Der dritte Platz ist versorgt. Wenn Enna einsteigt, kann sie ihren Anzug dort anschließen.',
  'Am defekten Anschluss im Cockpit fehlt die ganze Leitung. Das Symbol am Modul findet sich außen am Liegeplatz wieder.',
  'Die Kappe hält die Luft im Schlauch. Du kannst ihn schon jetzt prüfen.',[],['pack']);

 step('c1','Drei Leitungen','engine',['s4'],
  'Unter der Staubschicht zeigt die Tafel am Tankstand drei Wege. Nur der mittlere ist gesperrt. Die äußeren Leitungen sind beim Aufprall aus ihren Beschriftungen gerissen.',
  'Den Tankstand benutzen. Der Leitungstest startet von selbst. Von links nach rechts blinken die Anschlüsse einmal, zweimal und dreimal. ARI speichert das Muster als Striche.',
  'Die Lichter blinken weiter. Welches Rohr führt zur Fähre und welches zurück? Das lässt sich am Heck erkennen.',
  'Ein Startversuch bleibt im Prüfmodus. Die Automatik sperrt den Tank, bis die Zuordnung stimmt.',
  'Schalte den Leitungstest im Maschinenraum ein. Die Zeichen erscheinen auch am anderen Ende.');
 step('c2','Was am Heck ankommt','hangar',['s4'],
  'Hinter der Tankklappe am Heck der MÖWE sind zwei Anzeigen mit Richtungspfeilen. Eine zeigt zum Schiff, die andere vom Schiff weg. Die Lichter sind mit dem Tankstand verbunden.',
  'Tankklappe ansehen, öffnen oder den Scanner an die Klappe halten. Drei Striche zeigen in die Fähre, einer heraus. Die Pfeile landen automatisch im Logbuch.',
  'Die beiden Pfeile mit ihren Strichen stehen im Logbuch. Dieser Fund ist vor oder nach dem Besuch im Maschinenraum möglich.',
  'Ein leerer Scannerakku blockiert nichts. Die Streifen sind auch im Sichtfenster der Tankklappe ablesbar.',
  'Achte auf die Pfeilspitzen an der Fähre. Welche Leitung führt hinein?');
 step('c3','Hin und zurück','engine',['c1','c2'],
  'Am Tankstand sind die drei Leitungen mit einem, zwei und drei Strichen markiert. Daneben liegen zwei drehbare Wähler. Das Logbuch zeigt die Pfeile vom Heck.',
  '„Zum Schiff“ auf drei Striche, „Zurück“ auf einen Strich stellen. Auf „Test“ drücken. Der mittlere Anschluss bleibt zu.',
  'Ein Licht läuft vom Tank zur Fähre und zurück. Jetzt lässt sich der gelbe Hebel bewegen.',
  'Bei vertauschten Leitungen fließt die Spur rückwärts. Bei der mittleren endet sie am Bruch. Du kannst es noch einmal versuchen. Dabei geht kein Treibstoff verloren.',
  'Drei Striche führen zur Fähre. Ein Strich bringt den Rücklauf zum Tank.');
 step('c4','Noch ein Tropfen','engine',['c3'],
  'Am Tank leuchtet der Pfeil für den Rückweg. Der Weg zur MÖWE ist frei.',
  'Den gelben Hebel ziehen. Sobald der Tank voll ist, den Hebel zurückdrücken. Auch zweimal „Benutze“ erledigt beide Schritte.',
  'Die Tanks sind bereit. Die Schläuche ziehen sich am Heck ein und die Startbahn bleibt frei.',
  'Am Hebel lässt sich ablesen, ob die Schläuche noch angeschlossen sind.',
  'Die Schläuche hängen noch an der Fähre. Drücke den Hebel zurück.');

 step('e1','Ennas Platz','hangar',['a4','b4','c4'],
  'Jona wartet am Ladehebel. An der Plattform leuchten drei Haken. Enna zeigt auf die Kufen und grinst.',
  'Leitung unter Bewegung prüfen. Schienenpaar und Kartusche auf Heck und Transportweg verteilen. Enna fragen und erst dann den Hub auslösen. Liege verriegeln, Anschluss und Leitung erneut prüfen.',
  'Enna schließt ihren Anzug an die Flasche an. Jona steigt über dieselbe Plattform ein. Die drei Namensfelder erscheinen an der Cockpitluke.',
  'Ein früher Versuch zeigt genau die fehlenden Freigaben. Solange die Tankleitungen hängen, bleibt der Ladeweg gesperrt.',
  'Prüfe Liege, Sauerstoff-Set und abgekoppelte Tankleitung. Dann sprich Enna am Ladehebel an.');
 step('e2','Drei Stimmen','pit',['e1'],
  'Das Cockpit kennt den Kurs bereits. Der automatische Aufruf springt von Sitz zwei zu „Fracht“. Enna lacht. „Diese Zeile wollte ich immer noch ändern.“',
  'Auf dem Sitzplan den dritten Platz von „Fracht“ auf „Rettungsliege“ umstellen. Den Besatzungstest starten. Jona, Enna und die Spielfigur bestätigen nacheinander.',
  'ARI meldet „Drei von drei“. Enna sagt „So. Jetzt kannst du mich auf die Liste setzen.“ Kapitel III endet mit vollständiger Besatzung im Cockpit. Gurte, Kurs und Startfreigabe folgen in Kapitel IV.',
  'Solange der dritte Platz als Fracht geführt wird, zählt der Rechner nur zwei Personen. Er zeigt das abweichende Feld, ohne den Kurs zu löschen.',
  'Der Computer kennt noch die alte Sitzordnung. Welche Zeile hat Enna beim Umbau vergessen?');
 const byId=Object.fromEntries(nodes.map(n=>[n.id,n]));
 function available(n,done){return !done.has(n.id)&&n.need.every(k=>done.has(k))}
 function inventory(done){
  const bag=new Set(['tool','scanner']);
  for(const id of done){
   const n=byId[id];
   for(const k of n.use)bag.delete(k);
   for(const k of n.add)bag.add(k)
  }
  return [...bag]
 }
 return {places,objects,groups,nodes,byId,available,inventory}
})();
if(typeof module!=='undefined')module.exports=plan;
