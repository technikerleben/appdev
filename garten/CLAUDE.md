# Das alte Gewächshaus – Arbeitsplan

Leitdokument für `appdev/garten`. **Hier stehen alle Planungen und Entscheidungen. Vor jeder Arbeit lesen, bei jeder Änderung am Spiel oder am Plan im selben Commit aktualisieren.** Der Abschnitt „Stand“ beschreibt nur, was wirklich im Ordner liegt.

## Stand · 30.12.2026

- **Spielbar:** das ganze Gewächshaus freilegen (`/garten/`): 9 Efeuwände, Bodenefeu, 4 Beete mit Ackerwinde, 2 freie Beete. Dazu Grabegabel, Tür zum nächsten Flügel, Tag und Nacht, automatisches Speichern.
- **Neu:** Pflanzen, gießen, ernten, verkaufen und der Onlineshop „Einkauf“. 32 Arten mit 816 Sorten, davon 64 Grundsorten im Shop. Alle Sorten zeigt die Saatgutschau (`/garten/sorten`).
- **Geprüft:** Spielablauf, Neuladen, Tag und Nacht, Quer- und Hochformat in Chromium mit WebGL2-Rückfall und den Sicherheitsregeln aus `vercel.json`. Regeln und Saatgutdaten mit `npm test` (`tests/garten*.test.js`).
- **Rückmeldung von Christoph (29.12.):** Bauschritt 1 sieht gut aus und läuft flüssig, das Gewächshaus sollte größer sein. Umgesetzt nach zwei Referenzbildern.
- **Rückmeldung vom Handy (29.12.):** Shop sieht gut aus, Warenbilder erscheinen, läuft flüssig mit vollen Beeten. Gießen ging nicht, weil die Werkzeugsymbole keine Knöpfe waren. Behoben.
- **Nicht geprüft:** echtes iPad.
- **Bauschritt 2 fertig (29.12.):** drei Gierschflecken (14 Felder), Kittmesser unter dem mittleren Fleck, 6 alte kaputte Scheiben plus alle, die beim Abreißen von grünem Efeu springen. Fensterglas gibt es im Einkauf. Geprüft mit nachgestellten Fingertipps quer (740 × 340) und hochkant (390 × 760), auch mit altem Spielstand. Noch nicht auf einem echten Gerät geprüft.
- **Behoben (29.12.):** Die hohe Trefferfläche der Beete verdeckte Ziele dahinter. Streift der Tipp nur den Raum über einem Beet, zählt jetzt, was dahinter liegt.
- **Beetansicht (29.12., Wunsch von Christoph):** Ein Tipp auf ein freies Beet zeigt es bildschirmfüllend, Samen, Gießen, Ernten, Einkauf und Schlafen stehen daneben. Kleinster Abstand der Pflanzplätze auf 740 × 340 rund 65 Pixel, auf 390 × 760 rund 55.
- **App-Prüfer (29.12.):** Ein ganzes Spiel nur mit nachgestellten Fingertipps bis Tag 8 (alles frei, alle Scheiben heil), dazu Störversuche. Behoben: verdeckte Statusanzeige hochkant, versehentliches Pflanzen neben dem Beet, Samenbeutel ohne Schließen-Knopf und ungefragtes Aufspringen, Pfeiltasten nach dem Einkauf. Bewusst belassen: Tipps bis 8 Pixel neben einem Knopf lösen ihn aus (Toleranz des Browsers).
- **Klang (29.12., Wunsch von Christoph):** 12 kurze Geräusche und je eine leise Hintergrundschleife für Tag und Nacht, erzeugt mit ElevenLabs. Ablauf im Browser geprüft, Klangbild und Lautstärke warten auf Rückmeldung.
- **Wünsche von Christoph (29.12., abends):** Hintergrund- und Aktionsgeräusche haben getrennte Schalter (`st.hinter`, `st.ton`). Im Einkauf legt „+10“ zehn Stück einer Sorte in den Korb, „Leeren“ räumt ihn aus.
- **Einkauf gefüllt (29.12., Wunsch von Christoph):** sechs neue Arten, Überraschungstütchen, Dünger und die gute Gartenschere sind lieferbar. Die Technikpreise sind vierstellig oder knapp darunter. Grabegabel und Kittmesser haben keine Knöpfe mehr. Geprüft mit nachgestellten Fingertipps quer (740 × 340) und hochkant (390 × 760) und mit altem Spielstand.
- **Baumodus (29.12., Wunsch von Christoph):** Der Knopf „Bauen“ zeigt den Grundriss von oben. Leere Beete lassen sich verschieben, neue kosten 50 Münzen. Laufwege müssen frei bleiben und sind dabei grün markiert. Geprüft mit nachgestellten Fingertipps quer (740 × 340) und hochkant (390 × 760), mit der Maus am PC und mit einem alten Spielstand. Noch nicht auf einem echten Gerät geprüft.
- **Menü (29.12., Wunsch von Christoph):** Ein Knopf „Menü“ ersetzt die Knöpfe für Geräusche und Neustart. Darin: Hintergrund, Aktionen, Vollbild, Neustart mit Sicherheitsfrage, fünf Speicherstände. Der Pflanzknopf ist eine Schaufel statt der Schere. Geprüft mit nachgestellten Fingertipps quer (740 × 340) und hochkant (390 × 760), auch mit einem alten Spielstand von Tag 70. Noch nicht auf einem echten Gerät geprüft.
- **Behoben (29.12.):** Quer lag beim Öffnen der Beetansicht manchmal ein Samen unter dem Finger und wurde ungefragt gewählt.
- **Züchterei (29.12., Wunsch von Christoph):** Kreuzen, eigene Samen und Samenbuch, siehe Spielregeln. Hochkant stehen die Knöpfe links in zwei Spalten, damit der vierte kein Beet verdeckt. Geprüft mit nachgestellten Fingertipps quer (740 × 340) und hochkant (390 × 760), auch mit einem alten Spielstand. Noch nicht auf einem echten Gerät geprüft.
- **Wasser und Strom (30.12., Wunsch von Christoph):** Zulauf, Tropfschlauch, Pumpe, Pflanzenlicht, Erntehelfer und PV-Anlagen sind lieferbar, siehe Spielregeln. Geschaltet wird unter „Technik“, der Knopf erscheint mit dem ersten Gerät. Geprüft mit nachgestellten Fingertipps quer (740 × 340) und hochkant (390 × 760). Noch nicht auf einem echten Gerät geprüft.
- **Paket-Hinweis (30.12., Wunsch von Christoph):** Ein geliefertes Paket meldet sich mit einem goldenen Knopf „Paket ist da“, auch in der Beetansicht. Ein Tipp führt die Figur hin und packt aus. Über dem Paket hüpft ein Pfeil.
- **Behoben (30.12.):** Beim Start sprang die Kamera auf langsamen Geräten kurz in die Ansicht des Baumodus.
- **Spielregeln (30.12., Wunsch von Christoph):** Im Menü öffnet „Spielregeln“ dreizehn Kapitel zum Aufklappen, darunter Züchten und eine Vergleichstabelle aller Pflanzen. Die Texte stehen in `js/anleitung.js`, Zahlen und Preise kommen aus den Regeldateien. **Ändert sich eine Spielregel, dort den Text mit ändern.**
- **App-Prüfer (30.12.):** Hauptweg, Züchten, Technik, Paket, Speicherstände und Störversuche mit nachgestellten Fingertipps, Ansichten in sieben Größen. Behoben: Auf kleinen Handys quer ragte der Kompoststand über seinen Rahmen und der Erntekorb an den Bildrand. Der Text zur ersten Lampe ist verständlicher. Noch nicht auf einem echten Gerät geprüft.
- **Züchten sichtbar (30.12., Rückmeldung von Christoph):** Die beiden Knöpfe erschienen erst, wenn im Beet etwas reif war. Jetzt sind sie immer da, siehe Züchterei. Geprüft mit nachgestellten Fingertipps quer (800 × 360) und hochkant (390 × 760). Noch nicht auf einem echten Gerät geprüft.
- **Review behoben (30.12., Wunsch von Christoph):** zwei Tabs überschreiben sich nicht mehr, Warnung bei gescheitertem Speichern, Erholung nach Grafikausfall, Erinnerung an volle Erntekörbe, ein Tipp erntet nur eine Pflanze, der Morgentext nennt reife und welke Pflanzen immer, vor dem Schlafen wird Begonnenes erledigt, die Zurück-Taste schließt erst offene Fenster, auf Handys quer sind die Knöpfe links kleiner. Geprüft mit nachgestellten Fingertipps und simuliertem Grafikausfall. Noch nicht auf einem echten Gerät geprüft.
- **Eigene Adresse (30.12., Wunsch von Christoph):** https://das-alte-gewaechshaus.vercel.app, siehe „Veröffentlichen“. Unter der alten Adresse bietet das Spiel bei jedem Start an, mit allen Spielständen umzuziehen. Geprüft in Chromium mit nachgestellten Adressen, noch nicht auf einem echten Gerät.
- **Kamera, Erntehelfer, PV-Anlage (30.12., Wunsch von Christoph):** Senkrecht wischen oder Pfeil hoch und runter hebt und senkt die Kamera (`neige`, Grenzen in `NEIGUNG`). Von weit oben ist das Dach ausgeblendet. In der Beetansicht legt ein Schalter fest, ob der Erntehelfer dort erntet, dieselbe Einstellung wie unter „Technik“ (`helferDarf`). Die Solarplatte heißt PV-Anlage.
- **Einkauf überarbeitet (30.12., Wunsch von Christoph):** Er fand zu viele Samen, zu wenig Technik und Werkzeug und die Gefäße sinnlos. Aus drei Entwürfen der Varianten-Arena hat er „A mit Teilen aus B und C“ gewählt, siehe „Versandhandel“. Dazu fünf neue Beeren. Geprüft mit nachgestellten Fingertipps quer (844 × 390) und hochkant (390 × 760) und mit einem alten Spielstand von Tag 70, am PC (1280 × 800) der Shop und der Aufbau im Haus. Noch nicht auf einem echten Gerät geprüft.
- **Behoben (30.12.):** Hochkant waren breite Warenbilder an den Seiten abgeschnitten.
- **Renovieren (30.12., Wunsch von Christoph):** Glas putzen, rostige Streben streichen, alte Tür reparieren und im Menü „Vorher und nachher“, siehe „Renovieren“. Behoben: Eine gesprungene Türscheibe ließ sich nie ersetzen, weil die Tür den Tipp abfing. Damit fehlte auch die Belohnung für heiles Glas. Geprüft in Chromium mit altem und neuem Spielstand, quer, hochkant und am PC. Noch nicht auf einem echten Gerät geprüft.
- **Intro (30.12., Wunsch von Christoph):** Video von 27,5 Sekunden. Beim allerersten Öffnen in einem frischen Browser erscheint ein Startbildschirm mit „Spielen“ und „Intro ansehen“, von selbst spielt es nie. Danach geht es immer direkt ins Spiel, das Intro steht im Menü. Geprüft in Chromium quer (740 × 340) und hochkant (390 × 760), auch mit altem Spielstand. Noch nicht auf einem echten Gerät geprüft.
- **Gießen verbessert (30.12., Review auf Wunsch von Christoph):** Mehrere Beete lassen sich hintereinander antippen, der Erntehelfer gießt mit, der Knopf „Schlafen“ zeigt die Zahl durstiger Pflanzen, Beete am Schlauch gelten nicht mehr als durstig, „Gießen“ in der Beetansicht gießt sofort, der Tropfschlauch reicht für drei Beete. Geprüft mit nachgestellten Fingertipps quer (740 × 340) und hochkant (390 × 760). Noch nicht auf einem echten Gerät geprüft. Idee, nicht entschieden: Pflanzen mit verschieden großem Durst.
- **Testkind und auswirkungen (30.12., Wunsch von Christoph):** Ein neues Spiel bis Tag 11 und ein nachgebauter Garten ab Tag 74. Behoben: Die Lücke neben „Technik“ schluckte Tipps, der Warenkorb schob sich hochkant über die Ware, die Samenliste im Beet war bei vielen Sorten zu lang, ein zweiter Gang zur Kiste ging in der Reihe verloren. Dazu sieben Kleinigkeiten an Einkauf und Texten. Geprüft mit nachgestellten Fingertipps auf 390 × 760, 360 × 640 und 844 × 390. Noch nicht auf einem echten Gerät geprüft.
- **Passendes in der Hand (30.12., Wunsch von Christoph):** Früher hielt die Figur die Grabegabel bei jeder Arbeit, auch beim Fensterputzen. Jetzt siehe „In der Hand“. Geprüft in Chromium am PC, noch nicht auf einem echten Gerät.
- **Ranunkeln (30.12., Wunsch von Christoph):** neue Blume, zwei Grundsorten (rosa und orange) stehen immer im Einkauf. Geprüft in Chromium hochkant (390 × 760), noch nicht auf einem echten Gerät.
- **Auberginen und Gurken (30.12., Wunsch von Christoph):** zwei neue Gemüse, stehen immer im Einkauf. Geprüft in Chromium hochkant (390 × 760), noch nicht auf einem echten Gerät.
- **Samenroboter (30.12., Wunsch von Christoph):** zieht in gewählten Beeten dauerhaft Samen einer Sorte, siehe „Wasser und Strom“. Eigener Knopf links, dazu ein Knopf in der Beetansicht. Geprüft mit nachgestellten Fingertipps hochkant (390 × 760) und quer (740 × 340), am PC (1280 × 800) und mit einem nachgebauten Garten an Tag 74. Noch nicht auf einem echten Gerät geprüft.
- **Erntehelfer fährt morgens (30.12., Wunsch von Christoph):** Man sieht ihn nach dem Aufwachen jedes reife Beet abfahren, ernten, in die Holzkiste abladen und daneben parken, siehe „Morgenfahrt“. Geprüft in Chromium hochkant (390 × 760) und quer (740 × 340) mit einem nachgebauten Garten an Tag 74. Noch nicht auf einem echten Gerät geprüft.
- **Raritätenhändler (30.12., Wunsch von Christoph):** kommt mit einem Karren vor die Doppeltür und verkauft drei Raritäten aus verschiedenen Bereichen, siehe „Raritätenhändler“. Geprüft mit nachgestellten Klicks auf 390 × 760, 360 × 640, 740 × 340, 568 × 320 und am PC (1280 × 800), auch mit einem nachgebauten Garten an Tag 74 ohne das neue Feld. Noch nicht auf einem echten Gerät geprüft.
- **Beete drehen (30.12., Wunsch von Christoph):** Im Baumodus dreht der Knopf „Drehen“ ein leeres oder neues Beet um 90°, siehe „Baumodus“. Geprüft in Chromium mit nachgestellten Fingertipps hochkant (390 × 760 und 360 × 640), am PC (1000 × 600) mit Maus und Taste R, samt Pflanzen, Neuladen und Erntehelfer am gedrehten Beet. Noch nicht auf einem echten Gerät geprüft.
- **Orangerie (30.12., Wunsch von Christoph):** Zweiter Glasraum hinter der alten Tür mit vier Tropenpflanzen, elektrischer Wärmepumpe und Platz für weitere PV-Anlagen, siehe „Orangerie“. Geprüft in Chromium mit nachgestellten Fingertipps hochkant (390 × 760) und quer (740 × 340), am PC (1000 × 640 und 1280 × 800) und mit einem Spielstand ohne das neue Feld. Noch nicht auf einem echten Gerät geprüft.
- **Vorgarten (30.12., Wunsch von Christoph):** Die Figur läuft durch die Doppeltür nach draußen. Neu unter „Gemütliches“: Nistkasten, Vogelfutterhäuschen, Fahnenmast, Grillplatz, Fischteich, Pizzaofen. Neu beim Werkzeug: Bienenstöcke. Der Raritätenhändler steht etwas weiter vorn, damit man an ihm vorbeikommt. Siehe „Vorgarten“. Geprüft in Chromium hochkant (390 × 760), quer (740 × 340) und am PC, noch nicht auf einem echten Gerät.
- **App-Prüfer über die Neuerungen (30.12., Wunsch von Christoph):** Drehen, Orangerie, Händler, Vorgarten und Roboter mit einem nachgebauten Garten ab Tag 74, ein Testkind bis Tag 82 und 18.000 durchgerechnete Spieltage. Keine Blockade, kein Verlust. Behoben: „Beet füllen“ schob sich unter den Finger, ein zweiter Tipp auf „Schlafen“ übersprang den neuen Tag, im Baumodus sprangen die Knöpfe, hochkant verdeckten die Knöpfe links die alte Tür, die fertige Orangerie ging im Morgentext unter, der Gießhinweis kam trotz Tropfschlauch, ein eben geladener alter Speicherstand galt als ungesichert. Geprüft in Chromium mit nachgestellten Fingertipps auf 390 × 760, 360 × 640 und 740 × 340 und am PC. Noch nicht auf einem echten Gerät geprüft.
- **Orangerie nachgebessert (31.12., Rückmeldung von Christoph):** Der Strom der Wärmepumpe zählt immer zum Gesamtstrom, neu sind Beregnungsanlage und zwei Kaffeearten, das Anzuchtregal steht nicht mehr in den Blumentöpfen. Behoben: Seit den drehbaren Beeten blieb das Bild stehen, sobald Tropfen oder Blätter flogen, weil eine Zahl in `bild` so hieß wie die Funktion `dreh`. Ein Test sucht jetzt nach solchen Namen. Geprüft in Chromium hochkant (390 × 760) und am PC (1000 × 640), noch nicht auf einem echten Gerät.
- **Sammlung (31.12., Wünsche von Christoph, von ihm zur Veröffentlichung freigegeben):** Die alte Tür ist zu und öffnet sich nur beim Durchgehen, Honig bringt zehnmal so viel, nach 365 Tagen gibt es Rückblick, Bilanz, einen Brunnen und eine Woche Geburtstagsschmuck (geprüft auf 390 × 760, 844 × 390 und 1100 × 640, mit altem und neuem Spielstand). Geprüft in Chromium quer (640 × 420): hinein, hinaus, Erntehelfer, vor dem Bau, während des Baus und die Honigabrechnung am Morgen. Noch nicht auf einem echten Gerät geprüft.
- **Zweite Sammlung (01.01.2027, von Christoph zur Veröffentlichung freigegeben):** Katze läuft tagsüber herum und hat 100 Sprüche, dazu 21 Gäste mit Gästebuch. **Handy hochkant** (Wunsch von Christoph: „nicht zu viel Schaltflächen dauerhaft“): Stehen bleiben Samenbeutel, Werkzeuge, Mond und Schlafen. Einkauf, Bauen, Samenbuch, Technik, Samenroboter und Menü klappen über „Mehr“ auf (`#mehr`, `schmal` in `spiel.js`, bis 560 px Breite). Neue Knöpfe gehören dort in die Klappe. Quer und am iPad ist alles wie vorher. Geprüft in Chromium mit Fingertipps auf 390 × 760, 360 × 640 und 320 × 568, gedreht und auf 1180 × 820.
- **Vierte Sammlung (02.01.2027, von Christoph zur Veröffentlichung freigegeben):** Auf der Schaukel der Streuobstwiese kann die Figur schaukeln. Geprüft in Chromium mit 1000 × 640 und 390 × 760. Noch nicht auf einem echten Gerät geprüft.
- **Dritte Sammlung (01.01.2027, von Christoph zur Veröffentlichung freigegeben):** Streuobstwiese, Wandansichten und Dorf kommen zusammen heraus (PR 69). Gemeinsam geprüft in Chromium mit 390 × 760, 740 × 340 und 1000 × 640, auch mit einem Spielstand ohne die neuen Felder. Spätere Änderungen werden wieder gesammelt, bis er sie freigibt.
- **Streuobstwiese (01.01.2027, Wunsch von Christoph, von ihm zur Veröffentlichung freigegeben):** Großprojekt fürs späte Spiel links vom Haus, siehe „Streuobstwiese“. Geprüft in Chromium mit 390 × 760, 360 × 640, 740 × 340 und 1000 × 640, mit altem Spielstand ohne `wiese`, allen Bauetappen und Vollausbau. Noch nicht auf einem echten Gerät geprüft.
- **Wandansichten (01.01.2027, Wunsch von Christoph, von ihm zur Veröffentlichung freigegeben):** Der Hausknopf neben dem Mond wechselt zwischen automatisch, allen Wänden samt Dach und gar keinen Wänden, siehe „Entscheidungen“, Zeile Ansicht. Am Handy hochkant steht er unter „Mehr“. Geprüft in Chromium mit nachgebautem Garten an Tag 74 auf 1000 × 640, 390 × 760 und 740 × 340. Noch nicht auf einem echten Gerät geprüft.
- **Dorf (01.01.2027, Wunsch von Christoph, von ihm zur Veröffentlichung freigegeben):** Hinter dem Zaun liegt ein Dorf, dem man Münzen spendet, siehe „Dorf“. Geprüft in Chromium mit Software-Grafik auf 390 × 760, 360 × 640, 740 × 340 und 900 × 560: Brett und Dorf antippen, spenden, über Nacht bauen, neu laden, Zurück-Taste, Nacht, Stand ohne das neue Feld. Noch nicht auf einem echten Gerät geprüft.
- **Windrad im Dorf (02.01.2027, Wunsch von Christoph, von ihm zur Veröffentlichung freigegeben):** sechstes Vorhaben mit Stromspeicher, siehe „Dorf“. Geprüft in Chromium mit Software-Grafik auf 900 × 560, 740 × 340 und 360 × 640: Ankündigung in einem älteren Garten, spenden, drei Nächte Bau, neu laden, Technik, Nacht. Noch nicht auf einem echten Gerät geprüft.
- **Beete leeren (02.01.2027, Wunsch von Christoph, von ihm zur Veröffentlichung freigegeben):** Knopf „Leeren“ in der Beetansicht, mit Rückfrage, siehe „Gärtnern“. Geprüft in Chromium mit nachgestellten Fingertipps auf 390 × 760 und 740 × 340 mit einem nachgebauten Garten an Tag 180, auch nach dem Neuladen. Noch nicht auf einem echten Gerät geprüft.
- **Oberfläche aufgeräumt (02.01.2027, Wunsch von Christoph, von ihm zur Veröffentlichung freigegeben):** Nach einer Prüfung aller Fenster hat er „Alles einbauen“ gewählt. „Mehr“ hat drei Gruppen und gilt jetzt auch quer und am iPad, der Samenroboter steckt in „Technik“, Samenbeutel nach Arten, „Schon gekauft“ im Einkauf, Bücher mit Reitern, Spielstände auf eigener Seite, Übersicht im Dorf. Regeln dazu unter „Oberfläche“. Geprüft in Chromium mit nachgestellten Tipps auf 390 × 760, 360 × 640, 740 × 340 und 1180 × 820 mit einem nachgebauten Garten an Tag 180, dazu ein neues Spiel und ein Garten ohne Wiese, Dorf und Roboter.Noch nicht auf einem echten Gerät geprüft.
- **Als Nächstes:** Rückmeldung abwarten. Wunschpostkarten sind gestrichen (Christoph, 29.12.: „keine Post“).

## Größe

Christoph, 01.01.2027: „Es soll in seiner Speichergröße nicht explodieren.“ Gemessen am selben Tag: Der Start überträgt rund 0,5 MB (gepackt gerechnet), davon 280 KB Grafikbibliothek und 48 KB `spiel.js`. Klänge zusammen 0,5 MB. Das Introvideo (5,3 oder 6,3 MB) lädt nur, wer es startet. Spielstand am Tag 80 rund 3 KB, mit 1.000 Sorten und 18 vollen Beeten rund 110 KB. Neues deshalb möglichst aus Formen im Code bauen. Bilder, Klänge und Videos sind das, was schwer wird.

## Das Spiel

Du hast eine alte Villa gekauft und erweckst ihr überwuchertes Gewächshaus zu neuem Leben. Aufbauspiel ohne Spielziel, für Erwachsene, familientauglich, nur privat genutzt.

- **Alles spielt im Gewächshaus.** „Open World“ heißt hier: kein vorgegebenes Ziel. Villa und Garten sind Kulisse.
- **Jeder Spielstand wird ein eigener Garten**, zum Beispiel Kräutergarten, Blumenzucht oder Gemüselabor.
- **Schleife:** freilegen → finden → reparieren → pflanzen → verkaufen oder kreuzen → ausbauen → nächster Flügel.
- **Kernmoment:** Der letzte Efeu geht von der Scheibe, Licht fällt herein, und dahinter liegt etwas Vergessenes.
- **Gemütlich:** kein Zeitdruck, kein Scheitern, kein Spielende. Pflanzen welken, sterben aber nicht. Bei geschlossenem Spiel steht die Zeit still.

## Entscheidungen

| Thema | Entschieden |
| --- | --- |
| Geräte | iPad quer, Smartphone quer, PC. Smartphone hochkant spielt sich sehr gut (Rückmeldung von Christoph, 30.12.), deshalb ohne Hinweis zum Drehen |
| Ansicht | 3D, schräg von oben, mit Figur. Tippen zum Laufen und Handeln. 360° drehbar, die Wand oder Dachfläche im Weg verschwindet ganz. Auf Wunsch stehen alle Wände da oder keine (`st.sicht`: fehlt, `alle` oder `keine`, `zeigSicht` in `spiel.js`). Der Ziegelsockel bleibt immer. Bei `alle` rückt die Kamera ab, und Tipps gehen durch die vorderen Wände hindurch. Beetansicht und Baumodus zeigen nie Wände |
| Gewächshaus | Hauptschiff mit steilem Satteldach, Quergiebel mit Doppeltür, Ziegelsockel, Kamin, First mit Zierspitzen, gepflasterter Vorplatz mit Buchskugeln. Vorbild: zwei Fotos klassischer Glashäuser |
| Stil | „Bilderbuch“ bei Tag, „Verwunschen“ bei Nacht. Der Spieler schaltet frei um, unabhängig von den Spieltagen |
| Sortenvielfalt | Sorten unterscheiden sich durch Farbe, Größe und Form von Frucht oder Blüte. Sie sind Daten, keine Dateien |
| Größe | Der Ordner soll klein bleiben, siehe Größenbudget |
| Sprache | Keine Sprachausgabe |
| Klang | Geräusche und Hintergrund als Dateien von ElevenLabs. Schritte und die kleinen Melodien bei Fund und Lichteinfall erzeugt der Code. Entschieden am 29.12.2026 |
| Bibliotheken | three.js und tree.js, lokal gepackt. Keine fremden Server |

## Saatgut und Sorten

Eine Sorte ist eine Kennung aus fünf Zeichen: `to210` = Tomate, orange, mittel, rund. Aufbau: Art (2 Buchstaben), Farbe, Größe, Form.

- `js/sorten.js` enthält alle Arten und Merkmale. **Listen nur hinten ergänzen, nie umsortieren**, sonst zeigen alte Spielstände andere Sorten.
- `js/pflanze.js` baut daraus jede Pflanze aus fünf gemeinsamen Grundformen. Elf Bauformen genügen bisher: Stab, Knolle, Rosette, Busch, Horst, Ähre, Blume, Beere, Strauch, Baum und Orchidee.
- Alle Pflanzen einer Fläche teilen sich fünf Netze, damit das Smartphone wenig zeichnen muss.
- Neue Art mit vorhandener Bauform: eine Zeile in `ARTEN`. Neue Bauform: eine Funktion in `pflanze.js`.

| Gruppe | Arten |
| --- | --- |
| Gemüse | Tomate (63), Paprika (30), Radieschen (24), Salat (24), Chili (24), Möhre (24), Aubergine (30), Gurke (24) |
| Kräuter | Basilikum (18), Schnittlauch (18), Lavendel (24), Petersilie (18), Salbei (18) |
| Blumen | Ringelblume (24), Dahlie (63), Kosmee (24), Sonnenblume (24), Mohn (30), Margerite (18), Ranunkel (36) |
| Beeren | Erdbeere (18), Himbeere (24), Johannisbeere (24), Heidelbeere (18), Stachelbeere (18), Brombeere (18) |
| Tropen, nur in der Orangerie | Zitrone (24), Orange (18), Kakao (24), Orchidee (30), Kaffee Arabica (24), Kaffee Robusta (18) |

**Im Shop:** zwei Grundsorten je Art (`HANDEL` in `sorten.js`). Alle übrigen Sorten stecken im Überraschungstütchen (`selten`), sind Sorte des Tages oder entstehen durch Kreuzen. Tropensorten gibt es nur im Shop und durch Kreuzen. Von Christoph bestätigt am 29.12.2026.

## Größenbudget

Ziel: ganzer Ordner ohne `film/` unter 3 MB, erstes Laden unter 600 KB. `film/` darf bis 15 MB haben. `tests/garten.test.js` prüft beide Größen.

| Teil | Größe |
| --- | --- |
| `lib/grafik.js` (three.js und tree.js) | 1.056 KB, gepackt übertragen 307 KB |
| `lib/textures` (Blatt- und Rindenbilder) | rund 70 KB |
| `schrift/` | 47 KB |
| `film/` (Intro hochkant und quer in 720p, zwei Startbilder) | 12,2 MB, Videos laden erst beim Ansehen, ein Startbild (bis 70 KB) nur beim allerersten Öffnen |
| `ton/` (12 Geräusche, 2 Schleifen) | rund 0,5 MB, lädt erst nach dem ersten Tippen |
| Spielcode mit allen Sorten | siehe `js/`, zusammen rund 270 KB, ungepackt |

- Keine Fotos, keine 3D-Modelldateien, solange der Code dasselbe leisten kann.
- Vor jeder neuen Datei über 50 KB: Nutzen und Größe hier eintragen.

## Bauschritte

| Schritt | Ergebnis | Stand |
| --- | --- | --- |
| 1 | Eine zugewachsene Ecke: laufen, Efeu, Grabegabel, Licht | Fertig, positiv bewertet |
| 2 | Ganzer Raum mit Giersch, Kittmesser und Scheibentausch | Fertig, wartet auf Rückmeldung |
| 3 | Pflanzen, gießen, ernten, verkaufen, Saatgut im Versandhandel bestellen | Spielbar, wartet auf Rückmeldung |
| 4 | Fünf Spielstände mit Name und Leitidee, Sichern als Datei | Fünf Speicherstände fertig, Name, Leitidee und Datei offen |
| 5 | Bauansicht mit 10 Deko-Teilen, Rückgängig über 20 Schritte | Beete verschieben und neu bauen fertig, Deko und Rückgängig offen |
| 6 | Regentonne, Tropfschlauch, Strom und Automatik | Fertig, wartet auf Rückmeldung |
| 7 | Kreuzen und Samenbuch | Fertig, wartet auf Rückmeldung |
| 8 | Klang, Feinschliff, Test auf allen Geräten | Klang eingebaut, Rest offen |

Version 1 ist gelungen, wenn drei Spielstände nach einer Stunde sichtbar verschieden aussehen.

## Spielregeln (Startwerte, noch zu erproben)

**Zeit:** Ein Spieltag soll 5 Minuten dauern, Schlafen springt zum nächsten Morgen. Bisher vergeht der Tag nur durch Schlafen.

**Raum:** Hauptschiff 14 × 8 Bodenplatten, Quergiebel 5 × 3. Sechs Beete für je 10 Pflanzen (5 × 2), weitere bis höchstens zwölf im Baumodus. Startgeld 40 Münzen.

**Baumodus:** `bauAn` schaltet ihn, `bau` ist das gewählte Beet samt Probeplatz, `bauk` der Weg der Kamera. Die Regeln stehen in `js/bau.js`:

- Verschieben ist kostenlos und geht nur, wenn dieses eine Beet unbepflanzt ist. Andere Beete dürfen bepflanzt sein. Beete mit Ackerwinde bleiben stehen, bis die Wurzel heraus ist.
- **Laufwege bleiben frei (Vorgabe von Christoph, 29.12.):** Vom Eingang aus muss man jedes Beet, Kiste, Paket und alte Tür erreichen, und kein größeres Stück Boden darf abgeschnitten werden. Beete dürfen aneinanderstoßen.
- **Knöpfe bleiben an ihrem Platz:** gleiche Knöpfe mit und ohne Auswahl, feste Breiten. Ein Tipp neben das Haus hebt die Auswahl auf.
- **Drehen** (`bauDrehen`, am PC auch Taste R) ist ebenso kostenlos und gilt nur für leere Beete. Passt das gedrehte Beet nicht an seinen Platz, bleibt es rot stehen, bis man es an einen freien Platz zieht, zurückdreht oder abbricht. Gespeichert wird es erst, wenn es passt.
- Kein Beet auf Wildwuchs oder auf Boden, den der Giersch noch zurückholen kann.
- Plätze liegen auf einem Raster von 30 cm. Der Spielstand merkt sie in `garten.orte`, parallel zu `garten.beete`: `[x,z]`, gedreht `[x,z,1]`. Maße und Pflanzplätze eines Beets deshalb immer über `auf`, `rand` und `lokal` in `bau.js` rechnen, Netze mit `stell` hinstellen. Die Beetansicht zeigt gedrehte Beete von ihrer Längsseite. Neue Beete nur hinten anhängen.

**Beetansicht:** `nah` ist das gezeigte Beet oder `null`, `nahk` der Weg der Kamera (0–1), `nahw` die Drehung ums Beet. Wände, Dach, Figur und Ranken sind so lange ausgeblendet, ebenso Pflanzen in den Nachbarbeeten derselben Seite. Tipps landen in `nahTipp`, die Regeln bleiben in `beetTipp`. Mit Gießkanne oder Erntekorb in der Hand wirkt ein Tipp in der Übersicht weiter direkt aufs ganze Beet, ohne die Ansicht zu öffnen. Gepflanzt wird nur in der Beetansicht.

Ab neun Sorten im Beutel (`VIELE`) stehen über den Samen die Pflanzenarten, darunter nur die Sorten der gewählten Art.

**Aufbau der Ansicht:** Jede Wand und Dachfläche ist ein eigenes Stück in `STUECKE` mit einer Richtung nach außen. Zeigt sie zur Kamera, verschwindet sie ganz, samt Scheiben und Efeu, und man kann dort nichts antippen. Nur der niedrige Ziegelsockel bleibt stehen. Durchsichtige Reste sind ausdrücklich nicht gewünscht. Villa und Bäume verschwinden, wenn sie im Weg stehen (`kulisse`). Neues an einer Wand immer an `STUECKE[…].voll` hängen, nicht an die Szene. Herausgezoomt sieht man das ganze Haus, nah dran folgt die Kamera der Figur. Am PC drehen auch die Pfeiltasten.

**Wildkräuter**

| Pflanze | Eigenart | Lösung |
| --- | --- | --- |
| Efeu | Hält Scheiben fest. Grün abgerissen springt das Glas, vorher warnt ein Knirschen | Unten kappen, eine Nacht trocknen lassen, abziehen |
| Ackerwinde | Kommt nach dem Abreißen in 2 Tagen wieder | Mit der Grabegabel ausheben |
| Giersch | Drei Flecken. Jeder erobert alle 2 Tage ein freies Nachbarfeld zurück, nie über seine Anfangsfläche hinaus. Ganz geräumt bleibt er weg | Grabegabel: ein Stich nimmt bis zu 3 Felder, je Feld 1 Kompost |

Jedes Entfernen bringt 1 Kompost. Wildwuchs dringt nie in bepflanzte Beete ein. Wilde Ecken dürfen bleiben.

**Kompost:** Zutat für Dünger. Weil Wildwuchs irgendwann aufgebraucht ist, ergeben auch je vier abgeerntete Pflanzen (nach ihrer letzten Ernte) 1 Kompost (`kompostieren`).

**Werkzeuge:** Gartenschere, Schaufel und Gießkanne von Anfang an. Der Knopf der Schere verschwindet, sobald kein grüner Efeu mehr da ist (`werkzeuge`). Die Grabegabel liegt unter Efeu, das Kittmesser unter Giersch. Jedes Werkzeug liegt unter Bewuchs, den man schon entfernen kann. **Gabel und Messer haben keinen Knopf** (entschieden am 29.12.2026): Einmal gefunden, wirken sie von selbst. Ist nichts in der Hand, zählt ein Tipp knapp daneben für das nächste Gierschfeld oder die nächste kaputte Scheibe (`gierschUnter`, `scheibeUnter`), solange kein anderes Ziel gemeint ist. Die gute Gartenschere kappt den nächsten grünen Efeustamm gleich mit.

**Scheiben:** Sind Kittmesser und Fensterglas da, leuchten kaputte, frei liegende Scheiben golden. Ein Tipp setzt eine Scheibe aus dem Vorrat ein (`garten.material.glas`). `st.ganz` merkt sich die Nummern in `scheiben`, deshalb deren Reihenfolge nie ändern. Kaputte Scheiben sind trüber. Ist alles frei und heil (`garten.heil`), bringt jede verkaufte Ernte 1 Münze mehr. Die Zahl ist eine erste Setzung.

**In der Hand:** Auf dem Weg zu einer Arbeit und währenddessen hält die Figur nur das dafür passende Ding, sonst nichts. Danach ist das gewählte Werkzeug wieder da. Neue Arbeit: den Gegenstand als `mit` an `geh` oder `anstellen` übergeben, ohne Angabe bleibt die Hand leer (`zeigTeil`).

| Arbeit | In der Hand |
|---|---|
| Glas putzen | Lappen, links ein Eimer |
| Streben streichen | Pinsel, links die Lackdose |
| Scheibe ersetzen | Kittmesser |
| Türscharniere einsetzen | Schraubendreher |
| Grünen Efeu kappen | Gartenschere |
| Giersch und Ackerwinde ausgraben | Grabegabel, falls gefunden |
| Gießen, ernten, Ernte zur Holzkiste bringen | Gießkanne, Erntekorb |
| Efeu abziehen, aufheben, Paket auspacken, Tür öffnen, ansehen | leer |

**Renovieren** (`js/haus.js`, Spielstand `st.haus`)

- **Sieben Wände** (`WAENDE`), jede mit dem Dach darüber. Rück- und linke Seitenwand sind je Efeuplatz in Felder geteilt, die übrigen Wände sind ein Feld. Kennungen nie ändern.
- **Putzen** kostet nichts und geht, sobald der Efeu vor dem Feld weg ist. Schmutziges Glas lässt nur die halbe Lichtbahn durch.
- **Streichen:** eine Dose Rostschutzlack je Wand, erst wenn der Efeu dort ganz weg ist. Mit Lack im Vorrat schimmern die Wände golden.
- **Alte Tür:** Der Tipp ersetzt erst die Scheibe, putzt dann, setzt dann die Scharniere ein. Fehlt etwas, nennt der Text es. Einmalig gibt es drei seltene Samen. Danach ist sie zu (Wunsch von Christoph, 31.12.2026): Ein Tipp öffnet sie, und sie fällt zu, sobald niemand mehr davorsteht (`tuerAuf`, `inTuer`, nicht gespeichert). Führt ein Weg in die fertige Orangerie oder heraus, bleiben Figur und Erntehelfer kurz davor stehen, bis sie offen ist (`vorTuer`). Dahinter liegen Reste des alten Flügels, dort entsteht die Orangerie.
- **Alte Spielstände** beginnen mit Rost und Schmutz, auch wenn schon alles frei ist.
- **Vorher und nachher** (`js/vergleich.js`, `fotos` und `buehne` in `spiel.js`): zwei Standbilder aus demselben Blickwinkel, dazwischen ein Schieber. Das alte Bild ist immer ein frisches Spiel (`frisch()`), braucht also keinen gespeicherten Anfang. **Was sich im Haus sichtbar ändert, muss `buehne` auch kennen.**

**Wurzelsperre gestrichen (29.12.):** überflüssig, weil ein ganz geräumter Fleck wegbleibt.

**Gärtnern**

- **Werkzeuge oben rechts sind Knöpfe:** antippen nimmt sie in die Hand, noch einmal legt sie weg. Mit der Gießkanne wird immer gegossen, durstige Pflanzen sind blau markiert. Mit dem **Erntekorb** wird alles Reife im Beet geerntet, reife Pflanzen sind golden markiert. Mit der Schere genügt ein Tipp irgendwo auf den Efeu. Mit der **Schaufel** sind alle freien Pflanzplätze markiert, ein Tipp aufs Beet öffnet die Beetansicht mit den Samen. Samen und Werkzeug schließen sich aus.
- **Reihe (`arbeit`, `anstellen`):** Beete, die man mit Kanne oder Korb antippt, und danach die Kiste werden nacheinander erledigt. Jeder andere Weg verwirft die Reihe, Schlafen erledigt sie sofort.
- In der Beetansicht gießt der Knopf „Gießen“ das gezeigte Beet direkt.
- **Grund:** Auf dem Handy liegen die Pflanzplätze nur rund 10 Pixel auseinander. Alles Wichtige muss deshalb auch ohne genaues Zielen gehen. Mit Kanne, Korb oder Samen in der Hand zählt nur das gemeinte Beet (`beetUnter`), auch wenn Tisch oder Ranken davor liegen. Auf flachen Bildschirmen rückt das Bild nach oben, damit die Knopfleiste kein Beet verdeckt.
- Ohne Werkzeug in der Hand tut ein Tipp aufs Beet, was gerade passt: pflanzen (Samen in der Hand), eine reife Pflanze ernten oder gießen. Geerntet wird dabei nur die angetippte, damit andere zum Kreuzen stehen bleiben. Der Erntekorb nimmt das ganze Beet.
- Nur gegossene Pflanzen wachsen über Nacht. Trockene welken, sterben aber nie. Reife Pflanzen brauchen kein Wasser und bleiben stehen, bis man sie erntet. Blumen dürfen also einfach blühen.
- Die kleine Kanne reicht je Tipp für 6 Pflanzen, die große für das ganze Beet.
- **Dünger** (5 Münzen und 3 Kompost) gibt man in der Beetansicht. Das ganze Beet wächst in der nächsten Nacht zwei Tage statt einem, wenn es gegossen ist. Ohne Wasser wartet der Dünger (`garten.geduengt`).
- **Beet leeren** (Christoph, 02.01.2027: „mit Sicherheitsabfrage. Es gibt keine Münzen zurück und auch keine ernte oder Samen“): `leeren` in `regeln.js` nimmt alle Pflanzen heraus, auch Kompost gibt es nicht. Dünger bleibt in der Erde, der Samenroboter bleibt eingestellt und sät neu. Die Rückfrage (`leerFrage`) nennt die Zahl der Pflanzen und wie viele davon reif sind.
- Die Ernte liegt zuerst im Erntekorb. Der Spieler bringt sie zur Kiste an der Doppeltür, am nächsten Morgen ist sie bezahlt. Bleibt sie über Nacht im Korb, erinnert der Morgentext zuerst daran.

| Art | Saatgut | Erste Ernte | Weitere Ernten | Erlös je Ernte |
| --- | --- | --- | --- | --- |
| Tomate | 10 | Tag 5 | 3, alle 2 Tage | 8 |
| Paprika | 8 | Tag 4 | 3, alle 2 Tage | 7 |
| Radieschen | 3 | Tag 2 | – | 7 |
| Salat | 4 | Tag 3 | – | 10 |
| Basilikum | 4 | Tag 2 | 3, täglich | 3 |
| Schnittlauch | 6 | Tag 3 | 5, alle 2 Tage | 5 |
| Lavendel | 9 | Tag 4 | 3, alle 3 Tage | 9 |
| Ringelblume | 5 | Tag 3 | – | 11 |
| Dahlie | 12 | Tag 5 | – | 24 |
| Kosmee | 6 | Tag 4 | – | 15 |
| Sonnenblume | 7 | Tag 5 | – | 18 |
| Mohn | 5 | Tag 3 | – | 11 |
| Erdbeere | 8 | Tag 4 | 4, alle 2 Tage | 6 |
| Chili | 9 | Tag 5 | 4, alle 2 Tage | 7 |
| Möhre | 3 | Tag 3 | – | 9 |
| Petersilie | 4 | Tag 3 | 3, alle 2 Tage | 5 |
| Salbei | 7 | Tag 4 | 4, alle 3 Tage | 8 |
| Margerite | 4 | Tag 3 | – | 10 |
| Ranunkel | 8 | Tag 4 | – | 16 |
| Aubergine | 11 | Tag 6 | 2, alle 2 Tage | 11 |
| Gurke | 9 | Tag 4 | 4, alle 2 Tage | 7 |
| Himbeere | 12 | Tag 6 | 6, alle 2 Tage | 7 |
| Johannisbeere | 14 | Tag 6 | 5, alle 3 Tage | 10 |
| Heidelbeere | 18 | Tag 7 | 5, alle 3 Tage | 11 |
| Stachelbeere | 10 | Tag 5 | 4, alle 3 Tage | 9 |
| Brombeere | 13 | Tag 6 | 7, alle 2 Tage | 7 |
| Zitrone | 60 | Tag 10 | 6, alle 4 Tage | 24 |
| Orange | 75 | Tag 12 | 6, alle 4 Tage | 28 |
| Kakao | 110 | Tag 14 | 5, alle 5 Tage | 42 |
| Orchidee | 90 | Tag 16 | – | 145 |
| Kaffee Arabica | 130 | Tag 15 | 5, alle 5 Tage | 45 |
| Kaffee Robusta | 70 | Tag 11 | 7, alle 4 Tage | 24 |

Der Gewinn je Feld und Tag liegt überall bei 1,6 bis 2,4 Münzen, damit keine Leitidee die bessere ist. Tropenpflanzen bringen vor dem Heizen 3 bis 3,8. Ein Test prüft beides. Farbe, Größe und Form ändern den Preis noch nicht.

**Kosten:** Scheibe mit Kitt 8, Rostschutzlack 40 (sieben Dosen fürs ganze Haus), Türscharniere 60, neues Beet 50, gute Gartenschere 45, Überraschungstütchen 8, Sorte des Tages 15, Dünger 5 und 3 Kompost, Pflanzholz 60, Komposter 120, Bollerwagen 180, Samensieb 220, feine Pinsel 400, Zulauf für die Regentonne 800, Tropfschlauch 1400, Pumpe 1200, Pflanzenlicht 600, Erntehelfer 1800, Samenroboter 1600, PV-Anlage 700 (vier zusammen 2800), Düngemischer 1000, Anzuchtregal 900, Sortiermaschine 1200, Beregnungsanlage 2200, Orangerie 10.000 und 40 am Tag, Streuobstwiese 25.000 in vier Etappen, Obstbäume 800–1650, Dinge für die Wiese 240–4100, Bienenstock 240, Gemütliches 40–480. Maßstab für die Technik: Christoph hatte nach 69 Tagen rund 1500 Münzen verdient, vierstellige Preise sind ausdrücklich gewünscht (29.12.2026). Wer weder Geld noch Samen hat, findet morgens zwei Samentütchen vor der Tür.

**Startsaatgut, bis es Leitideen gibt:** 4 Radieschen, 2 Basilikum, je 1 Tomate, Schnittlauch, Ringelblume und Dahlie.

**Leitideen (Schritt 4):** Sie bestimmen nur das Startsaatgut, gesperrt wird nichts. Kräutergarten 4 Basilikum und 2 Schnittlauch, Blumenzucht 4 Ringelblumen und 1 Dahlie, Gemüselabor 4 Radieschen und 2 Tomaten, Frei je 1 Samen der sechs Arten oben.

**Züchterei:** Die Regeln stehen in `js/zucht.js`, das Ausreifen in `js/regeln.js`. „Kreuzen“ und „Samen ziehen“ stehen in der Beetansicht immer da. Geht es gerade nicht, sind sie blass und erklären beim Antippen, was fehlt (`zuchtFehlt`). Rosa markiert ist nur, was einen Partner hat (`partner`, `paare`).

- **Samen ziehen** (`ausreifen`, `p.reift`): Eine reife Pflanze bleibt zwei Nächte stehen, gibt zwei Samen ihrer Sorte (mit dem Samensieb drei) und macht dann Platz. Erntekorb und Ernte lassen sie stehen. Sie ist violett markiert, ein zweiter Tipp bricht ab.
- **Kreuzen** (`g.kreuz`): zwei reife Pflanzen verschiedener Sorten derselben Art, auch aus verschiedenen Beeten. Höchstens drei Kreuzungen am Tag, mit den feinen Pinseln fünf, sonst wären 20 Münzen je neuer Sorte die beste Einnahme. Am Morgen liegt je ein Samen im Beutel.
- **Vererbung:** Jedes Merkmal kommt von einem Elternteil. Manche Farbpaare ergeben zu 40 % eine dritte Farbe (`MISCH`, von Hand festgelegt), klein und groß zu 40 % mittel. Mit 20 % ändert sich ein Merkmal zufällig.
- **Glücksschutz** (`g.leer`): Nach drei Kreuzungen ohne neue Sorte bringt die nächste sicher eine, die den Eltern ähnelt. Alle 63 Tomaten brauchen im Mittel rund 200 Kreuzungen.
- **Samenbuch** (`g.buch`, `js/buch.js`): Was man besitzt, steht darin, auch aus alten Spielständen. 20 Münzen gibt es nur für gekreuzte Sorten, sonst wären Überraschungstütchen ein Geschäft. Eigene Namen gibt es für alles, was der Einkauf nicht führt.

## Oberfläche

Ordnung nach der Prüfung vom 02.01.2027, Auswahl von Christoph: „Alles einbauen“. Seine Vorgabe vom 01.01.: „dass nicht zu viel Schaltfläche ln dauerhaft da sind“.

- **Dauerhaft sichtbar:** Samenbeutel, „Mehr“, Werkzeuge, Mond, Schlafen, dazu Paket und Händler, solange sie da sind. Mehr nicht, auch nicht quer oder am iPad.
- **„Mehr“ (`#mehr`):** drei Gruppen. Drinnen: Einkauf, Bauen, Technik, Bücher. Draußen: Obstwiese (ab `st.fertig`) und Dorf (ab `dorfDa`). Spiel: Wände und Menü. Neue Orte und Fenster kommen in eine dieser Gruppen. Die kleinen Zeilen darunter füllt `zeigMehr`. Hochkant hängt `umhaengen` nur „Mehr“ und den Beutel um.
- **Technik:** Unter „Geräte“ steht die Erklärung direkt am Gerät, unter „Beete“ alles, was sich je Beet einstellen lässt. Ein neues Gerät bekommt dort eine Zeile oder eine Spalte (`jeBeet`), kein eigenes Fenster. Der Samenroboter ist eine Unterseite davon. In der Beetansicht führt der Knopf „Geräte“ zum gezeigten Beet.
- **Bücher:** Samenbuch, Gäste und Rückblick sind drei Fenster mit demselben Kopf (`buchkopf`), ein Tipp wechselt.
- **Samenbeutel:** ab neun Sorten je Pflanzenart eine Zeile zum Aufklappen, immer nur eine offen. Bilder malt er nur für die offene.
- **Fenster:** Titel und Schließen-Knopf bleiben beim Rollen stehen. Große Zahlen immer mit Punkt (`zahl` und `muenzen` in `laden.js`).

## Versandhandel

Entschieden am 29.12.2026. Samen kauft man in einer Art Onlineshop, der zum Look des Spiels passt. **Was man heute bestellt, kommt am nächsten Tag als Paket an.**

- **Aufmachung, entschieden am 29.12.2026:** Onlineshop auf einem alten Tablet mit Suche, Rubriken, Karten und Warenkorb. Er heißt im Spiel **„Einkauf“** (Entwurfsname war „Grünpost“). Verworfen: Gartenkatalog und Samenschrank.
- **Aufbau, von Christoph gewählt am 30.12.2026:** Rubriken Samen, Werkzeug, Technik und Gemütliches. Samen sind in Gemüse, Kräuter, Blumen, Beeren, Tropen (erst mit Orangerie) und Seltenes geteilt. Jede Art hat nur eine Zeile, die Farbe wählt man mit einem Punkt darin. Zeilen statt Karten, damit auf dem Handy mehr ins Bild passt. Was man schon hat, liegt am Ende zugeklappt unter „Schon gekauft“, nur die Suche zeigt es gleich. Verworfen: täglich wechselnde Auswahl und Rubriken nach Vorhaben.
- **Warenkorb:** Er bleibt beim Schließen liegen, `aufraeumen` nimmt nur heraus, was es nicht mehr gibt oder schon da ist. Hochkant ist er zugeklappt immer gleich hoch, sonst schöbe er sich über die Ware unter dem Finger. Die Zahl am Plus zeigt, wie viel schon darin liegt. Vom Lack gibt es nur so viele Dosen, wie noch Wände rosten (`bedarf`).
- **Sorte des Tages** (`g.angebot`): jede Nacht eine andere seltene Sorte, vorher zu sehen. 20 Münzen fürs Samenbuch gibt es dafür nicht.
- **Werkzeug mit Dauerwirkung** schließt die Lücke zwischen 45 und 600 Münzen: Pflanzholz (`allePflanzen`, Knopf „Beet füllen“), Komposter (`kompostieren`), Bollerwagen (leert abends den Erntekorb), Samensieb (`samenzahl`), feine Pinsel (`jeTag`).
- **Gemütliches** ist nur fürs Auge und hat feste Plätze (`festNetz` und `VORGARTEN`), die keinen Laufweg abschneiden.
- **Katze** (Wunsch von Christoph, 01.01.2027: „die Katze soll am Tag auch mal rumlaufen. Und wenn man sie anklickt, sagt sie eine kurzen Witz oder eine Weisheit des Tages“): Morgens liegt sie an einem ihrer Plätze (`KATZE`), jeden Tag woanders. Tagsüber läuft sie in Etappen zum nächsten (`js/streuner.js`), auf demselben Laufraster wie die Figur, aber nie in die Orangerie. Sie wartet im Baumodus und hinter Fenstern, nachts und bei reduzierter Bewegung bleibt sie liegen. Ihr Ort wird nicht gespeichert.
- **Sprüche der Katze:** 100 Stück in `js/katze.js`, nur als Text. `g.spruch` zählt mit, damit keiner doppelt kommt, bevor alle dran waren. Neue dürfen höchstens 120 Zeichen haben und nichts voraussetzen, was man erst kaufen muss. Der letzte der Liste kommt immer zum Schluss. Der Ton ist floskelfrei (Wunsch von Christoph, 01.01.2027): eine konkrete Szene statt Kalenderspruch, und das Muster „nicht X, sondern Y“ nur selten.
- **Gefäße gestrichen** (30.12.2026): Tontopf, Holzkübel und Hängeampel hatten keinen Nutzen und waren nie lieferbar.
- Neue Ware: ein Eintrag in `WAREN`, ein Bild in `DING` und, falls sie wirkt, die Regel dazu. Die Kapitel im Menü listen Werkzeug und Gemütliches von selbst auf, Technik nicht. Das Paket steht morgens an der Doppeltür.
- `bilder.js` malt die Warenbilder beim Öffnen mit der Grafik des Spiels. Gelingt das auf einem Gerät nicht, erscheint ein Farbtupfer als Ersatz.

## Raritätenhändler

Regeln in `js/haendler.js`, Fenster in `js/auslage.js`, Spielstand `g.haendler`.

- **Wann (Vorgabe von Christoph, 30.12.2026):** zum ersten Mal am Morgen, nachdem mehr als 1000 Münzen da waren, danach in zufälligen Abständen von 5 bis 15 Tagen. Er bleibt einen Tag. In alten Spielständen zählt auch ein gekauftes Gerät über 1000 Münzen als Beweis (`warReich`).
- **Was (Vorgabe):** drei seltene Sorten aus drei verschiedenen Bereichen (Gemüse, Kräuter, Blumen, Beeren). Zuerst kommt, was im Samenbuch fehlt.
- **Raritäten** (`RAR` in `sorten.js`): je Art eine Farbe, die es sonst nirgends gibt. Sie steht nicht in `farben`, sondern hat in der Kennung immer die Farbe 8 (`to810`). So liefern Tütchen, Sorte des Tages und Zufall sie nie. `alleSorten` lässt sie aus, `raritaeten` nennt sie. 26 Farben ergeben 162 Sorten.
- **Kreuzen:** Ist ein Elternteil eine Rarität, kann der Nachwuchs die Farbe erben. So entstehen die übrigen Größen und Formen, auch mit 20 Münzen Lohn.
- **Preis** (`rarpreis`): 100 und das Zwanzigfache des Saatguts, also 160 bis 460 Münzen für zwei Samen. Erste Setzung. Die Ernte bringt nicht mehr als andere Sorten.
- **Neue Art:** Ohne Eintrag in `RAR` hat sie keine Rarität, und der Händler bietet sie nicht an.

## Orangerie

Vorgabe von Christoph (30.12.2026): „Das bauen dauert eine ganze Woche. Und die Pflanzen kosten deutlich mehr, der Betrieb kostet Münzen. Keine riesige Pflanzenauswahl, und längere Wachstumszeiten.“ Sie gibt Münzen ab etwa 10.000 wieder einen Zweck. Alle Zahlen sind erste Setzungen.

Regeln in `js/orangerie.js`, Grundriss und Beetplätze in `js/bau.js` (`ORANGERIE`, `TROPENORTE`), Glasbau in `js/fluegel.js`.

- **Bestellen** im Baumodus für 10.000 Münzen (`PREIS`), sobald die alte Tür repariert ist. `g.orangerie` ist `null` oder `{rest}` mit den Nächten bis zur Fertigstellung.
- **Sieben Spieltage Bauzeit** (`BAUTAGE`). Jeden Morgen steht ein Stück mehr (`zeig(stufe,warm)`), der Text nennt den Fortschritt.
- **Vier gemauerte Beete** kommen am Ende hinten an `g.orte` und `g.beete`. Ob ein Beet im Warmen liegt, sagt allein `z < 0` (`imWarmen`). Sie lassen sich nicht verschieben und zählen nicht zu den zwölf Beeten im Haus (`imHaus`).
- **Acht Palmen in Kübeln** (`PALMEN` in `bau.js`, Anzahl von Christoph bestätigt am 30.12.2026) sind Schmuck: sechs an der Rückwand, je eine an den Seiten. Mehr verdecken die Beete.
- **Trennung:** Tropenpflanzen wachsen nur in der Orangerie, alle anderen nur im Gewächshaus (`passt`). Der Shop zeigt „Tropen“ ab dem Auftrag, kaufen lassen sich die Samen erst mit fertiger Orangerie.
- **Wärmepumpe** (Vorgabe von Christoph, 30.12.2026: elektrisch, dazu weitere PV-Anlagen): braucht Strom für 40 Münzen am Tag (`WAERME`), solange sie eingeschaltet ist, auch bei leeren Beeten (`heizt`). Vorher zählte sie nur mit Pflanzen, dann passte der Gesamtstrom nicht zur Angabe am Schalter (Rückmeldung von Christoph, 31.12.2026). Sie steht im `stromplan` an erster Stelle, denn ohne sie ruht die ganze Orangerie (`warm`, `kalt`). Sie steht draußen rechts neben der Orangerie (`PUMPE` in `fluegel.js`), drinnen steht eine gusseiserne Heizung an der Rückwand (Wunsch von Christoph, 30.12.2026). Schalter unter „Technik“ (`aus.waerme`). Bleibt es kalt, ruhen die Pflanzen, welken aber nicht, und Lampen dort bleiben aus.
- **Beregnungsanlage** (`beregnung`, Wunsch von Christoph, 31.12.2026): 2200 Münzen, 8 Strom am Tag, ab dem Auftrag der Orangerie im Einkauf. Sie gießt alle Beete dort, ohne Regentonne und Tropfschlauch (`plan.regen`, `beregnet`). Weil die Pumpe das ebenfalls schafft, bringt sie zusätzlich jede dritte Nacht einen Tag Wuchs mehr (`REGENTAKT`, Zähler `g.technik.regen`). Ohne Wärmepumpe bleibt sie aus. Düsen und Schauer: `DUESEN` in `fluegel.js`.
- **Weitere PV-Anlagen:** Ab dem Auftrag passen zwölf statt vier (`SOLARMEHR`, `SOLAR`, `platzFuer`) in drei Reihen rechts neben das Haus. Zwölf liefern 108 Münzen Strom. Fünf decken die Wärmepumpe und sind nach rund 80 Tagen bezahlt.
- **Ertrag:** Voll bepflanzt bleiben nach dem Heizen rund 2,2 bis 2,6 Münzen je Platz und Tag, mit genug PV-Anlagen 3 bis 3,8. Ein einzelnes Beet macht ohne Sonnenstrom Verlust.
- Gießen, Schlauch, Lampen, Dünger, Erntehelfer und Samenroboter wirken dort wie im Haus.
- **Ansicht:** Steht die Figur in der Orangerie, rückt die Kamera nach hinten (`hinten`). Vom jeweils anderen Raum bleibt nur der Sockel stehen, wenn er im Weg ist. Das Laufraster reicht dafür 6,5 Platten hinter die Rückwand (`OT`).

## Wasser und Strom

Regeln in `js/regeln.js` (`stromplan`, `amSchlauch`, `nacht`), Besitz in `g.besitz` und `g.technik`. Neue Unterfelder von `g.technik` werden in alten Spielständen nicht von selbst ergänzt.

| Gerät | Strom je Tag | Wirkung |
| --- | --- | --- |
| Zulauf für die Regentonne | 0 | Beim Gießen wird das durstigste andere Beet mitgegossen (`mitgiessen`) |
| Tropfschlauch, braucht den Zulauf | 0 | Gießt drei Beete nach Wahl (`SCHLAUCHBEETE`, `legeSchlauch`). Allein für ein Beet sparte er neben dem Zulauf keinen Handgriff |
| Pumpe, braucht den Tropfschlauch | 5 | Der Schlauch gießt alle Beete |
| Düngemischer, braucht den Tropfschlauch | 0, dafür 2 Kompost | Düngt nachts das gegossene Beet, in dem am meisten wächst (`mischen`) |
| Anzuchtregal | 4, nur mit frischer Saat | Gegossene Saat wächst in der ersten Nacht einen Tag mehr |
| Sortiermaschine | 0 | Jedes verkaufte Stück bringt 1 Münze mehr. Bewusst ohne Strom, sonst wäre sie bei kleiner Ernte ein Verlust |
| Pflanzenlicht, je Beet eines | 6 | Doppelter Wuchs. Ohne wachsende Pflanzen kein Verbrauch |
| Erntehelfer | 6 | Erntet morgens alles Reife, gießt, was davon weiterträgt, und bringt es zur Kiste (`fahrtziele`, `helferErnte`). Leert abends den Erntekorb. Samenpflanzen und ausgenommene Beete bleiben stehen |
| Samenroboter (`saatrobo`) | 6, nur mit Beet | Zieht in seinen Beeten immer weiter Samen einer Sorte (`roboArbeit`) |
| Wärmepumpe der Orangerie | 40 | Heizt die Orangerie |
| Beregnungsanlage (`beregnung`), braucht die Orangerie | 8 | Gießt die Orangerie, jede dritte Nacht ein Tag mehr Wuchs |
| PV-Anlage (`solar`), höchstens 4, mit Orangerie 12 | – | Liefert Strom für 9 Münzen |
| Stromspeicher im Dorf, siehe „Dorf“ | – | Liefert Strom für 30 Münzen |

- **Ablauf der Nacht:** Rest der Morgenfahrt erledigen, Strom prüfen, Erntekorb leeren, Schlauch gießt, Pflanzen wachsen, Erlös und Stromkosten werden verrechnet, Schlauch gießt für den neuen Tag, der Helfer fährt los.
- **Morgenfahrt** (`fahrt`, `naechstes`, `fahre` in `spiel.js`): `g.technik.fahrt` heißt, dass er noch unterwegs ist. Jedes Beet wird erst geerntet, wenn er davorsteht. Nach dem Neuladen fährt er weiter, Schlafen erledigt den Rest sofort (`fahrtEnde`). Die Ernte zählt gleich zur Kiste, voll sieht sie erst nach dem Abladen aus. Die Kamera begleitet ihn, bis man ins Bild tippt. Solange ein Fenster offen ist, wartet er. Bezahlt wird wie früher am Morgen danach. Zum Kreuzen muss man ein Beet vorher ausnehmen, denn reife Pflanzen stehen nicht mehr einen Tag lang bereit.
- **Samenroboter:** `g.technik.saat` merkt je Beet die Sorte. In alten Spielständen fehlt das Feld, deshalb nur über `roboSorte`, `roboBeete` und `stelleRobo` lesen und ändern. Er arbeitet abends und morgens: Alles Reife setzt Samen an, freie Plätze werden neu gesät, alles wird gegossen. Fremde Sorten im Beet reifen ebenso aus, damit keine verloren geht. Er sät nur eigene Samen aus dem Beutel und kauft nichts nach. Der Erntehelfer lässt seine Beete aus. Die Figur des Roboters sitzt täglich auf einem anderen seiner Beete, ein Schild markiert jedes.
- **Durst** immer mit `ohneWasser` oder `durstZahl` abfragen, nicht mit `durstig`: Was der Schlauch über Nacht gießt, zählt nicht. Fehlt der Pumpe der Strom, zählt es wieder.
- **`g.technik.schlauch`** ist eine Liste, in alten Spielständen eine Nummer. Deshalb nur über `schlaeuche(g)` lesen.
- **Keine Schulden:** Reicht das Geld nicht, stehen die letzten Geräte still (Reihenfolge: Wärmepumpe, Pumpe, Helfer, Samenroboter, Lampen, Anzuchtregal).
- **Vollausbau:** Pumpe, Helfer und vier Lampen brauchen 35, vier PV-Anlagen liefern 36 und sind nach rund 80 Tagen bezahlt. Der Samenroboter kommt mit 6 dazu.
- Pflanzen, Kreuzen und Gestalten bleiben Handarbeit.
- **Später möglich:** Lüftungsklappen, Akku, Klimaanlage, Jäteroboter.

## Vorgarten

Der Boden vor der Doppeltür bis `HAUS.ZV`, dazu die Wiese links und rechts vom Quergiebel.

- **Terrasse (Wunsch von Christoph, 30.12.):** „Die gemütlichen Dinge draußen müssen einen schönen Terrassenbereich ergeben und nicht einfach so rumstehen.“ Links Außenküche und Essplatz, rechts Bank, Teich und Vogelbad, dahinter die Bienen. Pflaster, Ziegelkante und Blumenkästen (`TERRASSE`, `KAESTEN`) sind immer da. Tisch und Lichterkette kommen mit Grill oder Pizzaofen, die Arbeitsplatte steht, sobald beide da sind. Neue Dinge ordnen sich einer Seite zu und bekommen keinen Einzelplatz auf der Wiese.
- **Blickrichtung:** Die Kamera steht anfangs vorn rechts. Hohe Dinge gehören deshalb nach links oder nach hinten, sonst verdecken sie die Terrasse. Der Fahnenmast steht darum hinten links.

- **Plätze und Hindernisse** stehen in `VORGARTEN` in `js/bau.js`. Ein Ding versperrt den Weg nur, wenn es da ist (`hatDing`). Nach jeder Änderung daran `dicht=laufraster()` rechnen, sonst läuft die Figur hindurch. Der Baumodus rechnet ohne Vorgarten.
- **Neues Ding für draußen:** Eintrag in `WAREN`, Form in `DING`, Platz in `VORGARTEN`, Name in der Liste in `js/hof.js`, Tippziel bei `hin(…)` in `spiel.js`. Ein Test prüft, dass alles erreichbar bleibt.
- **Beim Antippen** geht die Figur hin, dann passiert etwas: Fische kommen, Meisen zeigen sich, Grill und Pizzaofen gehen an und aus. Feuer wird nicht gespeichert, über Nacht geht es aus.
- **Bienenstöcke** (`g.technik.bienen`, höchstens drei, je 240 Münzen): Jeder bringt nachts 20 Münzen, dazu 10 je reifer Blume, die abends noch im Gewächshaus steht, höchstens 80 je Stock (`HONIG`, `honig`). Zehnmal so viel wie anfangs (Wunsch von Christoph, 31.12.2026). In alten Spielständen fehlt das Feld, deshalb nur über `stoecke(g)` lesen.
- Schaut die Kamera von hinten auf die Figur im Vorgarten, verschwinden die Wände des Gewächshauses.

## Streuobstwiese

Christoph, 01.01.2027: „Eine Streuobstwiesen könnte ein Großprojekt sein. Bäume aus Baumschulen sind teuer. Passende Sitzmöglichkeiten und Dekorationen könnten das ergänzen.“ Am selben Tag: Gesamtkosten „eher im Bereich 50000“, weil mit der Orangerie „Tageseinnahmen von über 1000 regelmäßig machbar“ sind. Die Aufteilung in Etappen, die Einzelpreise und die Mostpresse sind Setzungen und dürfen sich ändern.

Regeln, Plätze und Laufwege in `js/wiese.js`, Formen in `js/wiesenbild.js`, Fenster in `js/wiesenfenster.js`.

- **Beauftragen:** ab `st.fertig` (Gewächshaus ganz freigelegt), mit einem Tipp auf das Gestrüpp links vom Haus oder unter „Mehr“ über „Obstwiese“. Einen eigenen Dauerknopf gibt es mit Absicht nicht.
- **Etappen** (`ETAPPEN`), immer eine zur Zeit: Wiese freilegen 4000 und 3 Nächte, Wege und Blumen 5000 und 4, Trockenmauer 7000 und 4, Laube mit Mostpresse 9000 und 5. Jede Nacht ändert sich das Bild, und der Morgentext sagt, was neu ist. Nach einer fertigen Etappe zeigt die Kamera die ganze Wiese, bis man ins Bild tippt (`schau`).
- **Bäume** (`SORTEN`): 8 Sorten für 800 bis 1650, je Etappe der ersten drei vier Plätze, zusammen 12. Wuchs 14 Nächte ohne Gießen, danach alle 5 bis 9 Nächte eine Ernte für 40 bis 125 Münzen. Ein Baum hat sich nach 90 bis 150 Tagen bezahlt, der Test hält das fest. Obst verdirbt nicht. Der alte Apfelbaum trägt ab der ersten Etappe.
- **Ernten:** Baum antippen oder „Alle reifen Bäume ernten“ im Fenster. Der Erlös liegt in `korb`, wird über Nacht bezahlt und zählt in `bilanz.obst`. Der Erntehelfer fährt nicht auf die Wiese.
- **Sitzplätze und Schmuck** (`DINGE`): 12 Stück für 240 bis 4100, zusammen 12.390, jedes mit festem Platz.
- **Schaukel** (Christoph, 02.01.2027: „eine Schaukel geben, die die Figur auch nutzen kann“): Antippen setzt die Figur aufs Brett, jeder weitere Tipp gibt bis zur dritten Höhe (`SCHWUNG`) mehr Schwung, jeder andere Weg lässt sie absteigen. Zustand `sitzt` in `spiel.js`, er wird nicht gespeichert. Solange er gesetzt ist, steht `fig.position` auf dem Brett, also mitten in gesperrtem Boden: Wege beginnen deshalb bei `sitzt.vor`, und wer das Laufraster neu rechnet oder die Figur versetzt, ruft vorher `absteigen(true)`. Die Kamera schwingt nicht mit. Zu kaufen ist die Schaukel wie die anderen Dinge ab der ersten Etappe.
- **Summe:** rund 50.000: 25.000 für die Etappen, rund 12.600 für zwölf Bäume, 12.390 für die Dinge. Der Test hält die Summe fest.
- **Spielstand:** `g.wiese`, `null` bis zum ersten Auftrag. Die Nummern der Plätze und die Kennungen nie ändern.
- **Laufwege:** Das Raster reicht 16 Platten nach links (`OW` in `bau.js`). `gelaende()` sagt, was begehbar ist. Der Test prüft in jeder Ausbaustufe, dass alles erreichbar bleibt und nichts ineinander steht.
- **Grafik:** Die Bäume sind eigene Formen mit 5.000 bis 6.500 Dreiecken, tree.js bräuchte je Apfelbaum rund 35.000. Gebaut wird ein Teil erst, wenn es gebraucht wird.
- **Ansicht:** Steht die Figur auf der Wiese, wandern Kamera (`seite`) und Schattenfeld (`schattenfeld`) mit. Schaut man von links auf das Haus, verschwindet Hohes auf der Wiese.

## Gäste

Auswahl von Christoph (01.01.2027) nach der Ideen-Sprechstunde, dazu: „Aber mehr als 3 falterarten. Auch welche die bei normalen Pflanzen kommen, seltene bei seltenen kreuzungen“. Regeln in `js/gaeste.js`, Gestalt und Bewegung in `js/gaestebild.js`, Fenster in `js/gaestebuch.js`.

- **21 Gäste:** 8 Falter an Sorten aus dem Einkauf, 6 seltene Falter, 7 andere Tiere (Hummel, Marienkäfer, Stieglitz, Libelle, Eichhörnchen, Igel, Fledermaus).
- **Schwelle** (Christoph, 01.01.2027, „Ja“ zum Vorschlag): Gäste kommen erst, wenn das Gewächshaus ganz freigelegt ist (`st.fertig`), etwa ab Tag 8 und damit vor dem Raritätenhändler.
- **Locken:** Es zählt, was am Abend schon reif war und am Morgen noch steht. Stehen lassen statt ernten ist die Entscheidung, um die es geht. Tropenpflanzen in der Orangerie locken niemanden.
- **Seltene Falter** sitzen nur an selbst gekreuzten Sorten (`buch[k].e`): aprikosenfarbene Himbeere, weinrote Kosmee, weiße Brombeere, violetter Mohn, rosa Aubergine, dazu jede mit einer Rarität gekreuzte Sorte. Diese Farben gibt es nie im Einkauf, ein Test prüft das. Spätestens nach drei Nächten ist der Falter da.
- **Tempo:** Die häufigen kommen einzeln, mit 3 bis 5 Tagen Abstand. Steht alles im Garten, sind es nach 20 Tagen 4 bis 7. Wer nicht angetippt wurde, kommt wieder. Höchstens 4 Tag- und 2 Nachtgäste zugleich.
- **Einziehen:** Nach 3 Besuchen kommt ein Gast auch ohne seine Pflanze.
- **Bewusst nicht:** kein Schaden, kein Füttern, keine Münzen, nichts zu verpassen.
- **Antippen** geht ohne Werkzeug und ohne Samen in der Hand. Um Unbekannte läuft ein goldener Ring, auch vor Balken sichtbar, weil ein Lichtschein am hellen Tag nicht auffiel. In der Beetansicht sitzt der Gast tiefer, sonst wäre er quer oben aus dem Bild.
- **Größe:** keine Bilder, keine neuen Klänge. Die drei Dateien haben zusammen 25 KB, gepackt 11 KB. Figuren entstehen erst, wenn der Gast zum ersten Mal da ist.

## Rückblick nach 365 Tagen

Wunsch von Christoph (31.12.2026): „ein Rückblick, was alles geschafft wurde sowie eine Bilanz wie viele Münzen erwirtschaftet wurden und ein Geschenk in form eines kleinen Brunnens für die Terrasse“. Regeln in `js/rueckblick.js`, Fenster in `js/jahr.js`.

- **Wann:** am Morgen von Tag 366 (`faellig`), bei älteren Gärten beim nächsten Laden. Liegt ein anderes Fenster darüber, danach. Später ist „Rückblick“ eines der drei Bücher, mit laufenden Zahlen.
- **Brunnen:** `g.besitz.brunnen`, kein Eintrag in `WAREN`, also nicht zu kaufen. Er merkt zugleich, dass das Geschenk schon da ist.
- **Geburtstagswoche** (Wunsch von Christoph, 31.12.2026: „Partydekoration für eine Woche für den Geburtstag“): `g.fest` merkt den ersten Tag, `festRest` zählt sieben Spieltage herunter. Wimpelketten, Luftballons, Schild, Torte und Partyhüte für Figur und Katze baut `js/fest.js`. Ein Tipp auf die Torte wirft Konfetti. Am Morgen danach ist alles weg, der Brunnen bleibt. Einmalig, nicht jedes Jahr.
- **Zählwerk** `g.bilanz`: zählt Erlös, Honig, Lohn, Strom und Ernte je Art. Kommt eine neue Einnahme dazu, dort mitzählen. Ein Test vergleicht die Summe mit dem Geld.
- **Alte Gärten** (`nachtrag`, beim ersten Laden): Die Münzen vorher werden aus Geld und vorhandenen Anschaffungen zurückgerechnet und als „mindestens“ und „geschätzt“ gezeigt. Samen, Dünger, Tütchen, Käufe beim Händler und Strom fehlen darin, die Ernte zählt erst ab diesem Tag. Sorten, Gießen, Scheiben, Wände und Beete stimmen von Anfang an.

## Dorf

Christoph, 01.01.2027: „Aber auch die Spenden ans dorf ist gut.“ Es gibt späten Münzen einen Zweck, wenn im Einkauf nichts mehr fehlt. Regeln in `js/dorf.js`, Gestalt in `js/dorfbild.js`, Fenster in `js/dorffenster.js`. Den Ablauf und die Verteilung auf die Stufen hat Claude entworfen.

- **Sechs Vorhaben mit je drei Stufen** (`PROJEKTE`). Die ersten fünf kosten zusammen 50.000 Münzen (Vorgabe von Christoph, 01.01.2027: „eher im Bereich 50000 Gesamtkosten“): Bienenwiese 4.500, Bunte Häuser 9.000, Schulgarten 7.500, Dorfplatz 12.000, Alte Mühle 17.000. Das Windrad kommt mit 12.000 dazu. Schon veröffentlichte Preise nicht ändern, sonst verschieben sich bezahlte Stufen. Reihenfolge frei, Teilbeträge bleiben liegen. Mehr als der Rest der laufenden Stufe lässt sich auf einmal nicht spenden.
- **Ab wann:** Am Morgen, nachdem der Garten zum ersten Mal über 1.000 Münzen hatte, steht ein Anschlagbrett am Weg (`BRETT`). Vorher ist das Dorf schon zu sehen, aber grau.
- **Gebaut wird über Nacht** (`dorfNacht`), je Vorhaben höchstens eine Stufe. Der Morgentext nennt es.
- **Dank:** Ein fertiges Vorhaben bringt einmalig 2 seltene Samen, alle zusammen bringen Wimpel über dem Platz. Wer sie vor dem Windrad schon hatte, behält sie. Keine Münzen zurück, kein Verfall, keine Frist.
- **Hinein** über das Brett, das Dorf selbst oder „Mehr“, „Dorf“. Ohne bestimmtes Ziel beginnt es mit der Übersicht aller Vorhaben, gibt es Neues, mit diesem. Der Name im Kopf führt zurück zur Übersicht. Kein eigener Dauerknopf, wegen der Vorgabe zum Handy hochkant.
- **Ansicht:** `dorf` ist das gezeigte Vorhaben oder `null`, `dorfk` der Weg der Kamera (0–1), Blickpunkte in `SICHT`. Was zwischen Kamera und Dorf steht (Dach, Palmen), schneidet die vordere Grenze der Kamera weg (`dorfKamera`). Das Dorf liegt hinter z −11 und ist reine Kulisse, das Laufraster in `bau.js` kennt es nicht.
- **Windrad und Stromspeicher** (Christoph, 02.01.2027: „ein Windrad könnte als weitere Stromerzeugung für das dorf dazu kommen Sowie ein Stromspeicher“): Vorhaben `wind` mit Turm, Rotor und Speicher. Ab dem Rotor brennt abends in jedem Haus Licht. Der fertige Speicher gibt dem Garten jeden Tag Strom für 30 Münzen ab (`DORFSTROM`, `dorfstrom`, in `stromplan` neben der Sonne). Dass auch der Garten etwas davon hat, ist ein Vorschlag von Claude. Gärten, die das Dorf schon kannten, erfahren einmal am Morgen davon (`g.dorf.wind`).
- **Spielstand** `g.dorf`: `offen`, `geld`, `gebaut`, `neu`, `fest`, `wind`. Kennungen nie ändern.

**Nicht in Version 1:** weitere Flügel außer der Orangerie, weiteres Außengelände, Jahreszeiten, Schädlinge, Kundenwünsche.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `index.html`, `js/spiel.js` | Das Spiel: Welt, Bewuchs, Figur, Licht, Regeln, Eingabe |
| `sorten.html`, `js/schau.js` | Saatgutschau zum Ansehen und Prüfen |
| `js/sorten.js` | Arten und Merkmale als Daten |
| `js/pflanze.js` | Baut Pflanzen aus einer Kennung |
| `js/regeln.js` | Regeln fürs Gärtnern und Bestellen, ohne Grafik, mit Tests |
| `js/haus.js` | Regeln fürs Putzen, Streichen und die alte Tür, ohne Grafik, mit Tests |
| `js/vergleich.js` | Vorher und nachher mit Schieber |
| `js/zucht.js` | Regeln fürs Kreuzen und Samenbuch, ohne Grafik, mit Tests |
| `js/haendler.js` | Regeln des Raritätenhändlers, ohne Grafik, mit Tests |
| `js/auslage.js` | Fenster des Raritätenhändlers |
| `js/rueckblick.js` | Rückblick und Bilanz nach 365 Tagen, Nachtrag für alte Gärten, ohne Grafik, mit Tests |
| `js/katze.js` | Die 100 Sprüche der Katze, ohne Grafik, mit Tests |
| `js/streuner.js` | Die Katze unterwegs: Gestalt im Gehen, Wege, Pausen |
| `js/gaeste.js` | Die 21 Gäste und ihre Regeln, ohne Grafik, mit Tests |
| `js/gaestebild.js` | Gestalt und Bewegung der Gäste, Bilder fürs Gästebuch |
| `js/gaestebuch.js` | Gästebuch, eines der drei Bücher |
| `js/fest.js` | Schmuck der Geburtstagswoche |
| `js/jahr.js` | Rückblick, eines der drei Bücher |
| `js/dorf.js` | Vorhaben im Dorf und ihre Regeln, ohne Grafik, mit Tests |
| `js/dorfbild.js` | Gestalt von Dorf, Anschlagbrett und allen Ausbaustufen |
| `js/dorffenster.js` | Übersicht der Vorhaben und Spenden |
| `js/buch.js` | Samenbuch, Anzeige neuer Sorten und der gemeinsame Kopf der Bücher (`buchkopf`) |
| `js/technik.js` | Fenster „Technik“ mit den Reitern „Geräte“ und „Beete“ |
| `js/robo.js` | Seite in „Technik“: Sorte für den Samenroboter wählen |
| `js/bau.js` | Regeln für den Baumodus, Laufwege und Plätze im Vorgarten, ohne Grafik, mit Tests |
| `js/hof.js` | Der Vorgarten als Bild: Teich, Feuer, Fahne, Vögel, Bienen |
| `js/orangerie.js` | Regeln der Orangerie, ohne Grafik, mit Tests |
| `js/fluegel.js` | Glasbau der Orangerie in sieben Baustufen |
| `js/wiese.js` | Regeln der Streuobstwiese: Etappen, Bäume, Dinge, Laufwege, mit Tests |
| `js/wiesenbild.js` | Alles, was auf der Streuobstwiese steht und sich bewegt |
| `js/wiesenfenster.js` | Fenster der Streuobstwiese |
| `js/laden.js` | Einkauf und Samenbeutel |
| `js/anleitung.js` | Texte der Spielregeln im Menü, mit Tests |
| `js/menue.js` | Menü: Ton und Bild, Ansehen, eigene Seiten für Spielregeln und Spielstände |
| `js/staende.js` | Speicherstände lesen und schreiben, ohne Grafik, mit Tests |
| `js/film.js`, `film/` | Startbildschirm und Introvideo |
| `js/umzug.js` | Umzug der Spielstände auf die eigene Adresse, mit Tests |
| `vercel.json` | Einstellungen der eigenen Adresse |
| `js/bilder.js` | Malt Warenbilder zur Laufzeit |
| `js/zeichnen.js` | Gemeinsamer Look: Tonstufen, Pinsel, Tuschelinien, Formen |
| `js/ton.js` | Geräusche, Hintergrundschleifen und erzeugte Ersatzklänge |
| `ton/` | Klangdateien, Herkunft und Regeln in `ton/LIESMICH.md` |
| `js/start.js` | Meldung, falls das Spiel nicht startet |
| `lib/` | Gepackte Bibliotheken. Nicht von Hand ändern |
| `werkzeug/` | Packt `lib/` neu: `npm install`, dann `npm run bau` |

## Technische Regeln

- **Kein Build für den Spielcode.** Nur wenn `lib/grafik.js` einen neuen Namen aus three.js oder tree.js braucht: in `werkzeug/grafik.js` ergänzen und neu packen.
- **Sicherheitsregeln aus `vercel.json`** (im Hauptordner für die alte Adresse, in `garten/` für die eigene)**:** nur eigene Dateien, keine Skripte im HTML, keine fremden Server. Bilder nur als eigene Datei oder `data:`.
- **`<base href="/garten/">`** in jeder HTML-Datei, sonst brechen die Pfade ohne Schrägstrich am Ende.
- **tree.js 1.1.0 lädt Blatt- und Rindenbilder nach.** Fehlt eines, werden Blätter zu eckigen Flächen, ohne Absturz. Bei neuen tree.js-Pflanzen auf 404 achten und das Bild in `werkzeug/bau.mjs` ergänzen.
- **Grafik:** `WebGPURenderer` mit Rückfall auf WebGL2. Ruckelt es, senkt `schonen()` erst die Schattenrate, dann die Auflösung.
- **Spielstand:** `localStorage`, Schlüssel `gewaechshaus_2`, der alte `gewaechshaus_ecke_1` wird übernommen. Neue Felder in `frisch()` ergänzen. Efeu- und Beetplätze (`PLATZ`, `ORTE` in `bau.js`) nur hinten anhängen, sonst passen alte Spielstände nicht mehr.
- **Speicherstände:** Das laufende Spiel sichert sich weiter selbst in `gewaechshaus_2`. Die fünf Stände (`gewaechshaus_stand_1` bis `_5`) sind Kopien davon, die nur auf Knopfdruck entstehen. Laden und Neustart gehen immer über `wechsle()`: ablegen, dann Seite neu laden. So laufen auch alte Stände durch das Auffüllen neuer Felder. Eine Frage kommt nur, wenn etwas verloren ginge.
- **Umzug** (`js/umzug.js`): Browser trennen Spielstände nach Adresse. Die alte Seite packt alle Stände in den Teil des Links hinter `#`, die neue legt sie ab, bevor `spiel.js` den Spielstand liest. Liegt dort schon ein anderer Garten, fragt sie erst. Neue Fächer in `FAECHER` ergänzen. Die alte Adresse löscht nie etwas.
- **Startbildschirm** (`js/film.js`): erscheint nur, wenn kein Fach mit `gewaechshaus` im Browser liegt. Er merkt sich das in `gewaechshaus_intro`. Neue Fächer deshalb immer mit `gewaechshaus` beginnen lassen. Während des Intros ruhen Grafik und Ton des Spiels.
- **Zwei Tabs:** Vor jedem Sichern prüft `laufendes()`, ob dort noch liegt, was diese Seite zuletzt kannte. Wenn nicht, schreibt sie nichts mehr und bietet an, den neueren Stand zu laden.
- **Speichern schlägt fehl:** einmal eine Meldung, danach steht „Nicht gespeichert“ im Stand oben, bis es wieder klappt.
- **Grafik weg** (`ren.onDeviceLost`): Die Seite lädt sich neu, sobald sie sichtbar ist. Passiert es binnen 30 Sekunden noch einmal, fragt eine Meldung.
- **Zurück-Taste:** `istOffen()` und `schliesse()` in `spiel.js` kennen alles, was sich öffnen lässt. Neue Fenster dort ergänzen, außer sie sind ein `<dialog>`.
- **Vollbild** endet beim Laden und beim Neustart, weil die Seite neu lädt. Auf dem iPhone gibt es für Webseiten kein Vollbild, der Knopf ist dort abgeschaltet.
- **Fertige Modelle:** Derzeit keine. Geprüfte freie Quellen (CC0), falls nötig: Quaternius, Kenney, KayKit. Das gekaufte „Garden Essentials Pack“ dürfte nicht in ein öffentliches Repo.

## Veröffentlichen

Live ist, was auf `main` liegt: **https://das-alte-gewaechshaus.vercel.app**. Dahinter steht das Vercel-Projekt `gewaechshaus` mit dem Stammordner `garten/`. `gewaechshaus.vercel.app` war vergeben. `garten/vercel.json` leitet dort die Pfade aus `<base href="/garten/">` um, beides gehört zusammen.

Die alte Adresse `appdev-pi.vercel.app/garten` bleibt erreichbar, weil dort Spielstände liegen. Nicht umleiten und nicht abschalten, sonst kommt niemand mehr an sie heran.

Größere Umbauten auf einem Branch bauen, Vercel erzeugt dazu eine Vorschau. Geprüfte Zwischenstände von `garten/` dürfen direkt auf `main` (von Christoph erlaubt am 29.12.2026). Vorher `npm test` und einen Spieltest im Browser ausführen. Für andere Ordner gilt das nicht.

Spieltest ohne Zeichnen: `spiel.ren.render` durch `(s,c)=>{c.updateMatrixWorld()}` ersetzen, dann läuft das Spiel auch ohne Grafikkarte in voller Geschwindigkeit.
