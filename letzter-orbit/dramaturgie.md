# Kepler 03 · Ein Flug reicht

**Szenen und Dialoge · Phase 3 · 29. Dezember 2026**

Arbeitsfassung für den [neuen Rätselweg](raetsellogik.md). Die spielbare Fassung bleibt unverändert. Dieses Buch enthält die Auflösung.

> **Ich** Wie geht’s ihr?  
> **Jona** Sie sagt, ihr geht’s gut.  
> **Enna** Ich sitz direkt neben dir, Jona.

Beim ersten Treffen in der Schleuse fallen diese drei Sätze. Später, wenn die MÖWE längst keinen Schub mehr hat, stellt Enna dieselbe Frage. Diesmal schaut sie auf die Instrumente.

[Absturz](#i--fremder-boden) · [Hangar](#ii--hinter-der-wand) · [Rettung](#iii--der-dritte-platz) · [Aufstieg](#iv--ein-flug-reicht) · [Hinweise](#ari-auf-nachfrage) · [Übergabe](#für-die-umsetzung)

## Leseschlüssel

Die eingerückten Zeilen sind Spieltext. **Ich** ist der Sanitäter aus Kapsel 03. **Anzeige** und **Geräusch** werden lesbar eingeblendet. Kursiv gesetzte Regie bleibt im Drehbuch. Kurze Kennungen verknüpfen die Szenen mit der [Leseprobe](planung/phase-3-leseprobe.cjs).

| Figur | So spricht sie | Was sie wissen kann |
| --- | --- | --- |
| Ich | Fragt nach, lässt sich Technik übersetzen. Wenn er Angst hat, wird er höflich. | Eigene Funde, Aussagen der Crew und sichtbare Messwerte. |
| Enna | Kennt jedes Geräusch der MÖWE. Wird sehr genau, sobald jemand ihr eine konkrete Frage stellt. | Normaler Testlauf, Umbau des dritten Sitzes und was sie selbst spürt. Den aktuellen Schaden hat sie aus der Nische nie gesehen. |
| Jona | Zählt, hält fest, prüft lieber zweimal. Wenn ihm die Hände fehlen, redet er schneller. | Der Weg von 07, der Notverband und alles, was er von seinem Platz aus sehen kann. |
| ARI | Antwortet wörtlich. Ein kurzer Satz reicht oft. | Sensoren im Anzug, gelesene Aufzeichnungen und bestätigte Befunde. ARI hört keinen Fernfunk und kann Ennas Empfinden nicht messen. |

### Reihenfolge der Begegnungen

| Beim Technikgespräch ist bekannt … | Spielfolge |
| --- | --- |
| Die MÖWE liegt schief | Erstkontakt, Gespräch über den normalen Test, beide Beobachtungen, eigene Diagnose |
| Nur der Ausschlag am Display oder die Bewegung im Spiegel | Erstkontakt, Rückfrage zum bekannten Detail, fehlende Beobachtung, eigene Diagnose |
| Beide Beobachtungen, noch keine Markierung | Erstkontakt, beide Befunde nebeneinanderlegen, selbst die Stelle markieren |
| Der Halter ist als Ursache markiert | Beide Beobachtungen, eigene Diagnose, Erstkontakt, Bericht an Enna |
| Die Bahn der ALBATROS ist bereits korrigiert | Beim ersten Gespräch über den Heimweg die bekannten Daten verwenden. Jede obige Folge bleibt möglich. |

Das sind mögliche Reihenfolgen innerhalb eines Spiels. Beim Abbiegen zu einem anderen Raum bleiben Gespräch und Befund erhalten. Alle Pflichtinformationen sind in beiden Tippmodi verfügbar. Nur die [zusätzlichen Antworten von ARI](#ari-auf-nachfrage) setzen eine ausdrückliche Nachfrage mit eingeschalteten Tipps voraus.

### Eine Folge am Stück lesen

Im Projektordner gibt `node planung/phase-3-leseprobe.cjs crew A hinten` den Weg über die Crew, den Lift und die Schluchtkamera als Markdown aus. Für den anderen Hauptweg eignet sich `node planung/phase-3-leseprobe.cjs diagnose B vorn signal spaet`.

| Argument in dieser Reihenfolge | Auswahl |
| --- | --- |
| Wissen beim Gespräch | `crew`, `kurve`, `spiegel`, `beide` oder `diagnose` |
| Reparatur | `A` oder `B` |
| Kamera | `ohne`, `spaeter`, `hinten`, `vorn` oder `stumm` für die geschlossene Aufnahme bei Blick nach vorn |
| Zugang, optional | `spur` oder `signal` |
| Kurs, optional | `frueh`, `speicher`, `einmal`, `zweimal` oder `spaet` |

Die Leseprobe ordnet die Szenen und wählt die Kursantwort sowie die passende Reparatur. Im Beispiel ist die kleine Flasche schon im Gepäck. Der Sanitäter probiert die Ersatzzelle und den Lappen nicht aus. Tabellen und Regie zeigen auch mögliche Reaktionen auf andere Handlungen innerhalb derselben Szene. Ohne Argumente prüft das Skript die Szenenfolge und die Verweise der Hinweismatrix. Es startet kein Spiel.

## I · Fremder Boden

### I01 · Die Kapsel

*Die drei kurzen Zeilen aus dem Intro bleiben. Wer den Film überspringt, steht direkt vor der Kapsel. Die Zeilen laufen kein zweites Mal.*

> **ARI** Guten Morgen.  
> **Ich** Ist es das?  
> **ARI** Nein.

### I02 · Grundkurs

*Beim ersten Betreten von 03. Die Anzeige am Handschuh fällt, während der Sanitäter spricht.*

> **ARI** Druckverlust im Primärkreislauf.  
> **Ich** ARI, ich bin Sanitäter. Mein Grundkurs in Raumschifftechnik hat sechs Stunden gedauert.  
> **ARI** Acht.  
> **Ich** Zwei Stunden gingen für den Beamer drauf. Kannst du mir das übersetzen?  
> **ARI** Dir geht die Luft aus.  
> **Ich** Danke. So machen wir das ab jetzt.

*Beim Blick auf den Generator steht das gerissene Schlauchende im Bild. Beim Öffnen des Koffers benutzt er das Flickset. Die Rückmeldungen folgen der Reihenfolge der Handlungen.*

| Handlung | Kurze Rückmeldung |
| --- | --- |
| Generator ohne Schlauch starten | **Ich** Ich höre ihn laufen. Die Luft kommt hier vorne raus. |
| Roten Schlauch einsetzen | **ARI** Der Tank füllt sich. |
| Handschuh abdichten | **Ich** Ruhe. Das Pfeifen war die ganze Zeit an meiner Hand. |
| Antennenfuß betrachten | **Ich** Da, wo die Antenne saß, seh ich jetzt den Himmel. |
| ALBATROS anfunken | **ARI** Dein Anzug erreicht andere Anzüge in der Nähe. Bis in den Orbit reicht er nicht. |

### I03 · Die Rückenlehne

*Fund beim ersten Besuch oder auf dem Rückweg. Der Sitz hängt einseitig. Erst wenn die Lehne abgestützt ist, lassen sich die beiden Schienen herausziehen.*

> **Ich** Der Sitz ist hin.  
> **ARI** Du hast den Aufprall überlebt.  
> **Ich** Ja. Ich wollte mich auch gerade bedanken.

*Beim Bergen.*

> **Anzeige** Zwei gerade Führungsschienen mit gleichmäßig verteilten Bohrungen.

### N01 · Der Flugspeicher

*Die Aufzeichnung trägt einen Zeitstempel von vor dem Zerbrechen der KEPLER. Kein Funkspruch.*

> **Ich** Da ist die ALBATROS.  
> **ARI** Da war sie, als du in die Kapsel gestiegen bist.

*Wer bereits die Sichtungen hat, bekommt sofort den Vergleich N04. Andernfalls bleibt die alte Bahn als gestrichelte Linie im Logbuch.*

### N02 · Brücke der KEPLER

*Abzweig auf der Hochebene. Durch die aufgerissene Wand sieht man den Horizont. Am Peilglas läuft eine kleine Uhr. Die Blickrichtung des Glases bleibt fest.*

> **Ich** Von hier aus hab ich mal eine Sonnenfinsternis gesehen.  
> **ARI** Durch dieses Fenster?  
> **Ich** Ungefähr. Da war noch eine Wand.

*Erste Markierung setzen. Die Uhrzeit steht am Punkt. Derselbe Zeitpunkt lässt sich nicht zweimal eintragen.*

> **Anzeige** Erste Sichtung gespeichert.  
> **Ich** Wenn ich jetzt blinzle, find ich den nie wieder.

### N03 · Ein Stück weiter

*„Zeit vorspulen“ zeigt denselben Himmelsausschnitt. Der markierte Punkt hat sich gegenüber zwei dicht beieinanderliegenden Sternen verschoben. Die Sterne bleiben stehen. Das Peilglas speichert auch die erste Aufnahme.*

> **Ich** Eben stand er noch zwischen den beiden.  
> **ARI** Zweite Sichtung gespeichert.

*Ohne alte Bahn bleibt der Vermerk „Zwei Sichtungen. Vergleichsbahn fehlt.“ Beim erneuten Besuch kann man beide Bilder übereinanderlegen.*

### N04 · Die Abweichung

*Erst nach dem Abgleich von Speicher und beiden Markierungen. Festes Bildmotiv für den letzten Anflug. Der Lichtpunkt zieht aus der Lücke nach rechts unter den tieferen Stern.*

> **Ich** Wenn wir nach dem alten Plan fliegen, wo kommen wir dann raus?  
> **ARI** Hinter ihr.  
> **Ich** Wie weit?  
> **ARI** Zu weit.

*Die korrigierte Linie erscheint erst, wenn der Spieler den Versatz am Peilglas übernommen hat. Der Zeitpunkt für den Start hängt noch von der MÖWE ab.*

### I04 · Kapsel 07

*Die Haltegurte der großen Flaschen hängen leer. Vor dem Ausstieg liegt eine Kufe. Eine Spur führt in Richtung Steg. Der Nahbereichsempfänger schlägt aus. Weder Spur noch Signal verlangen eine kostenpflichtige Messung.*

> **Ich** Zwei Paar Stiefel.  
> **ARI** Wie weit reichen die Abdrücke?  
> **Ich** Bis hier. Dann wird aus einem Paar ein Strich.

| Fund oder Versuch | Reaktion |
| --- | --- |
| Große Flaschen suchen | **Ich** Beide Gurte sind durch. |
| Kleine Reserve bergen | **Ich** Die hier hat’s weich gehabt. Noch voll. |
| Kartusche lösen | **Anzeige** Notausstieg · ein Hub · unbenutzt |
| Kartusche an den Anzug halten | **Ich** Der Anschluss ist für den Türkolben. |
| Fundort erneut prüfen | Entnommene Gegenstände hinterlassen die offene Halterung. Keine zweite Fundzeile. |

### I05 · Am Steg

*Die Wegkarte zeigt den Hinweg, den Vorrat am Hangar und die Reserve bis 03. Zahlen kommen aus der Wegberechnung. Keine fest eingesprochene Prozentzahl.*

> **Ich** Früher bin ich hier mit dem Wäschewagen rüber.  
> **ARI** Wie breit war der Steg damals?  
> **Ich** Breiter.

| Zustand | Anzeige oder Sprache in beiden Modi |
| --- | --- |
| Gewählte Route reicht nicht bis 03 | **ARI** Für den Rückweg bis Kapsel drei fehlen dir noch {Fehlbetrag} Prozent. |
| Ventil geöffnet, Crew noch unbekannt | **ARI** In der Außenschleuse steigt der Druck. |
| Ventil geöffnet, Enna bereits in der Schleuse getroffen und noch dort | **Enna** Der Zeiger bewegt sich. Warst du das? |
| Ventil nach Ennas Transport geöffnet | **ARI** Die Leitung zur Schleuse ist offen. |
| Nach dem Öffnen umgekehrt | **Anzeige** Leitung offen. Verbrauch am Ventil bereits abgezogen. |

*Beim ersten Auffüllen in der Schleuse schließt sich das Anzugventil hörbar. Die kleine Reserve bleibt dort, wo der Spieler sie gelassen hat.*

#### Die drei Messungen unterwegs

*Freiwillig ab der Landung. Beim Vergleich legt das Logbuch alle drei Zeitstreifen übereinander. Die beiden Entscheidungen verändern nur die Aufzeichnung im Logbuch und den kurzen Austausch darüber. Der Nahsender bleibt auch bei leerem Scannerakku hörbar.*

| Auslöser | Reaktion |
| --- | --- |
| Schubdüse an der Absturzstelle | **Ich** Die Düse ist kalt. Was blinkt denn da noch? |
| Radar in 03 | **ARI** Das Echo kommt vom Boden. |
| Leuchtpilze auf der Hochebene | **Ich** Ich mach mal die Lampe aus. · **Geräusch** Ein Klicken. · **Ich** Die blinken weiter. |
| Alle drei Messungen vergleichen | **Ich** Schau mal auf die Lücke. Die ist immer an derselben Stelle. |
| Warnung im Nahbereich senden | **Ich** Hier ist drei. Falls euch das Blinken bis zum Wrack führt, da liegt ein Sender. |
| Stattdessen aufzeichnen | **Ich** Lass mal mitlaufen. Ich will wissen, ob die Pause so bleibt. |
| Nach einer Warnung bei Jona nachfragen | **Jona** Ich hab bloß „hier ist drei“ verstanden. Das hat mir schon gereicht. |

*Beim Senden bleibt die Antwort aus. Die Nachfrage setzt Z04 und eine vor dem Treffen gesendete Warnung voraus. Wer später misst, kann die Folge noch aufzeichnen.*

### K01 · Vier Takte

*Optional, auch ohne vorherige Messreihe. Den lokalen Sender am Wrack ausschalten. Die Lampe erlischt. Etwas tiefer am Ufer blinken die Pilze weiter. Der passive Empfänger bleibt an.*

> **Ich** ARI, ist der Sender aus?  
> **ARI** Ja.  
> **Ich** Dann bleib mal kurz still.

*Vier Takte lang schweigen beide. Ein pausierbares Protokoll stellt Schläge und Licht untereinander. Bei einem falschen Muster sieht man die eigene Folge und die Antwort. Wer drei Takte wartet und im vierten klopft, speichert die Probe.*

> **Ich** Noch mal.  
> *Dasselbe Muster. Drei Lichter, dann der einzelne Schlag.*  
> **Ich** Heb das mal auf.

*Vor dem Crewkontakt folgt nur der Logbucheintrag „Klopfprobe gespeichert“. Die Kamerafrage bleibt bis zum bestätigten Start verfügbar. Liegt die Probe erst nach der Begegnung vor, erscheint die Frage beim nächsten selbst gewählten Gespräch.*

## II · Hinter der Wand

### H01 · Der Hangar

*Erster Blick auf die MÖWE. Das Heck hängt tief. Unter der Leitung ist eine weiße Spur. Im verbogenen Tor sieht man eine Stelle, die vom Boden aus verdeckt ist.*

> **Ich** Den Vogel da vorn hat Enna gemalt.  
> **ARI** Die MÖWE ist auf der linken Kufe aufgeschlagen.  
> **Ich** Den Schnabel hat sie dreimal neu gemacht.

*Freie Wahl zwischen Tor, Testdisplay und Zugang zur Crew. Die Kamera zwingt den Blick auf keines der drei Ziele.*

### Z01 · Die Schleifspur

*Weg über die Wartungstür. Beim Antippen des Handrads klopft es dreimal von innen.*

> **Ich** Kannst du das noch mal machen?  
> **Geräusch** Drei Schläge gegen Metall.  
> **Jona** Ich drück von hier. Dreh du am Rad.  
> **Ich** Jona?  
> **Jona** Ja. Ich hab die Tür.  
> **Ich** Sicher?  
> **Jona** Frag mich gleich noch mal.

*Das Rad hat eine sichtbare Laufrichtung. In der falschen Richtung spürt man Widerstand. Die Antwort „Ja. Ich hab die Tür.“ kommt erst, wenn sich die Tür bewegt.*

### Z02 · Das Nahsignal

*Alternative am Riss. Die Anzeige des Empfängers folgt der Stärke des Signals. Die Stimme wird erst direkt am Riss verständlich.*

> **Jona** … falls das jemand hört, wir sind …  
> **Ich** Jona, ich seh deine Hand.  
> **Jona** Welche?  
> **Ich** Die, mit der du mir gerade ins Gesicht leuchtest.  
> **Jona** Oh. Warte.

*Jona dreht die Lampe weg. Durch den aufgebogenen Spalt erreicht der Sanitäter die Nische. Nach einem der beiden Zugänge sind beide Wege zur Nische offen. Der zweite Weg spielt kein neues Treffen ab.*

### Z03 · Die Nische

*Einmal, bevor die beiden einzeln angesprochen werden. Hinter Jona ist nur Ennas Stiefel zu sehen. Erst als er zur Seite rückt, sieht der Sanitäter ihr Gesicht.*

> **Ich** Wie geht’s ihr?  
> **Jona** Sie sagt, ihr geht’s gut.  
> **Enna** Ich sitz direkt neben dir, Jona.  
> **Ich** Enna. Wie geht’s dir?  
> **Enna** Gut.

*Sie wartet, bis Jona sich umdreht.*

> **Enna** Bleibst du kurz hier?

*Jona senkt die Lampe. Der Lichtkegel fällt auf den Verband. Keine automatische Antwort von ARI. Wer vor jeder technischen Untersuchung zur Crew geht, bekommt Zeit für Enna.*

### Z04 · Mit Jona sprechen

*Das Gespräch kann vor oder nach Z05 stattfinden.*

> **Jona** Bis zum Steg hab ich sie gestützt. Dann hab ich sie auf der Sitzschale hergezogen.  
> **Ich** Und der Verband?  
> **Jona** Von mir. Ich hatte noch zwei Kabelbinder.  
> **Ich** Halt mir gleich mal die Lampe.

*Beim Blick auf die Packliste, nur solange die kleine Reserve fehlt.*

> **Jona** Das Fach unter der Rampe hab ich vor dem Start selbst gepackt.

*Mit der kleinen Flasche im Gepäck stattdessen nur diese Zeile.*

> **Jona** Du hast die Kleine mitgebracht. Ich bin dreimal drübergeklettert.

### Z05 · Mit Enna sprechen

> **Enna** Jona will mich ins Cockpit tragen.  
> **Ich** Was willst du?  
> **Enna** Deine Liege. Mit den kleinen Rollen.  
> **Ich** Die passt durch die Luke?  
> **Enna** Auf den Zentimeter. Ich hab den dritten Sitz selber umgebaut.

*Beim ersten Blick auf den defekten Anschluss.*

> **Enna** Der ist mir beim Aussteigen in der Hand geblieben.  
> **Ich** Dann kriegst du eine eigene Flasche.

*Sind beide Gespräche geführt, stehen Untersuchung und Flur offen. Die Frage „Was ist mit der MÖWE?“ ist ein eigener Gesprächspunkt. Die folgende Auswahl richtet sich nach dem Wissensstand beim Fragen.*

### E01 · Crew zuerst

*Noch kein technischer Befund. Enna hat vom Aufprall nur das Geräusch mitbekommen.*

> **Enna** Hast du sie schon laufen hören?  
> **Ich** Ich hab erst mal euch gesucht.  
> **Enna** Im Cockpit liegt noch mein letzter Probeflug. Da lief sie sauber.  
> **Ich** Kannst du den hier aufmachen?  
> **Enna** Gib mir dein Display.

*Eine blasse Vergleichskurve steht beim nächsten Aufruf des Testdisplays zur Wahl. Die beschädigte Aufzeichnung lässt sich auch allein lesen.*

### E02 · Nur die Kurve ist bekannt

> **Ich** Der Druck fällt. Einen Augenblick später geht der Antrieb aus.  
> **Enna** Und die Zelle?  
> **Ich** Die liefert weiter.  
> **Enna** Ich leg dir meinen alten Lauf drunter. Zeig mir nachher, was du draußen siehst.

### E03 · Nur die Bewegung ist bekannt

> **Ich** Wenn sie kippt, hebt sich hinten ein Stück von der Leitung.  
> **Enna** Wie weit?  
> **Ich** Seh ich nur im Spiegel. Vielleicht einen Fingerbreit.  
> **Enna** Zeig mir mal, wann das passiert. Ich hab noch den letzten sauberen Lauf.

### E04 · Diagnose zuerst

*Beide Beobachtungen liegen vor. Der Spieler hat den Halter selbst markiert. Enna hört den Befund zum ersten Mal.*

> **Enna** Hast du sie schon laufen hören?  
> **Ich** Nur auf der Aufzeichnung. Der Halter am Heck ist ab. Wenn sie kippt, zieht’s die Leitung auf.  
> **Enna** Und die Zelle?  
> **Ich** Der geht’s prima.  
> **Jona** Ich hätt die Zelle getauscht.  
> **Enna** Du hast sie doch selbst eingebaut.  
> **Jona** Eben.

*Enna kann auf Wunsch ihren alten Lauf zeigen. Wenn die Ersatzzelle bereits ausprobiert wurde, ersetzt der Sanitäter die beiden letzten Zeilen durch „Hab ich. War’s nicht.“*

### E06 · Beide Beobachtungen, Ursache noch offen

> **Ich** Im Spiegel bewegt sich was. Und in der Aufzeichnung fällt der Druck.  
> **Enna** Hast du beides gleichzeitig vor dir?  
> **Ich** Jetzt ja.

*Der Spieler kann zum Vergleich wechseln. Die Stelle bleibt unmarkiert. Nach Abschluss folgt D04.*

### E05 · Der Kurs im Gespräch

*Auf Nachfrage. Es gilt die erste passende Zeile.*

> **Enna** Wo ist die ALBATROS?

| Wissen | Antwort des Sanitäters |
| --- | --- |
| Korrigierte Bahn | **Ich** Ich hab sie zweimal durchs Peilglas gekriegt. Den Versatz hab ich eingetragen. |
| Zwei Sichtungen, noch kein Abgleich | **Ich** Ich hab zwei Positionen mit Uhrzeit. Ich muss sie noch mit der alten Bahn vergleichen. |
| Eine Sichtung | **Ich** Ich hab da oben einen Punkt gefunden. Ob er sich bewegt, weiß ich noch nicht. |
| Nur Flugspeicher | **Ich** Ich weiß, wo sie vor dem Absturz war. |
| Kein Fund | **Ich** Von hier unten krieg ich sie nicht ans Funkgerät. |

*Jona hält den Nahsender hoch.*

> **Jona** Ich hab die ganze Zeit hier reingesprochen.  
> **Ich** Mich hast du erreicht.

*Den letzten Satz nur nach Z02 oder nach einem bewusst abgehörten Nahsignal verwenden. Nach Z01 ohne Empfang sagt der Sanitäter stattdessen „Das Klopfen hab ich gehört.“*

### D01 · Das Testdisplay

*Die lokale Batterie speist das Display. „Letzten Lauf ansehen“ bleibt bei ausgefallenem Antrieb verfügbar. Die Aufzeichnung kann angehalten und zurückgespult werden. Erst im Standbild sind die drei Zeitpunkte klar zu unterscheiden.*

> **Anzeige** Antrieb ausgefallen.  
> **Ich** Wann genau?

*Beim Durchgehen der Aufzeichnung bleibt die Stromkurve oben. Die Druckkurve knickt ab. Erst danach erlischt das Triebwerkssymbol.*

> **Ich** Da. Die Zelle liefert noch Strom, als der Antrieb schon steht.

*Nur mit vorhandener Vergleichskurve. Wenn der Sanitäter sie einblendet und Enna das Bild über den Nahsender zeigt, hört er ihre Stimme im Helm.*

> **Enna** Das Blasse ist mein Lauf von Dienstag.  
> **Ich** Dienstag?  
> **Enna** Gestern.  
> **Ich** Ach ja.

*Beim Versuch mit der Ersatzzelle läuft die Folge erneut. Die alte Zelle kann zurückgesetzt werden.*

> **Anzeige** Zelle voll.  
> **Ich** Wieder dieselbe Stelle.

### D02 · Das verbogene Tor

*Beim ersten Blick unter das Heck verdeckt die Kufe den Ursprung der Spur. Im Tor spiegelt sich die obere Befestigung. Ein leichter Ruck der schief stehenden Fähre lässt den Halter vom Rahmen abheben. Die Bewegung lässt sich wiederholen.*

> **Ich** Moment. Im Tor seh ich die Rückseite.

*Erst nach dem Verfolgen der Bewegung im Spiegel.*

> **Ich** Da ist plötzlich Luft zwischen dem Halter und dem Rahmen.

*Beim Abdecken des weißen Flecks fällt ein Tropfen von oben auf die Abdeckung.*

> **Ich** Jetzt ist der Lappen oben nass.

### D03 · Die Markierung

*Wer nur einen Befund hat, darf eine Stelle vormerken. Das Logbuch zeigt das andere Feld leer. Bei zwei Befunden lässt sich der Fehlerort bestätigen. Weder Enna noch ARI setzen die Markierung.*

> **Ich** Hier reißt es auf, sobald sie kippt.  
> **ARI** Und warum schaltet der Antrieb ab?  
> **Ich** Damit er uns nicht heißläuft. Das Abschalten funktioniert.

*Bei falsch markierter Zelle oder Pfütze zeigt die Wiederholung den noch anliegenden Strom oder den Tropfen. Nach bestätigter Diagnose kein zweites Erklären durch ARI.*

### D04 · Meldung nach dem frühen Gespräch

*Nur falls E01, E02, E03 oder E06 schon gespielt wurde. Beim nächsten Kontakt nach D03. Falls die Crew noch unbekannt ist, übernimmt später E04.*

> **Ich** Ich hab die Stelle. Der Halter hebt sich vom Rahmen.  
> **Enna** Kommst du da ran?  
> **Ich** Mit beiden Händen. Für die Lampe brauch ich eine dritte.  
> **Jona** Die hab ich.

## III · Der dritte Platz

### R01 · Die Untersuchung

*Nach den beiden Einzelgesprächen. Ist die leere Liege schon da, sagt Enna vorher „Lass sie einen Moment stehen.“*

> **Ich** Darf ich mir dein Bein ansehen?  
> **Enna** Ja. Sag mir vorher, wenn du mich anfasst.  
> **ARI** Puls und Atmung unauffällig.  
> **Ich** Enna, kannst du die Zehen bewegen?  
> **Enna** Bewegen kann ich sie.

*Die nächste Handlung gehört dem Spieler. Die drei Befunde können in beliebiger Reihenfolge eintreffen. Ansehen und Druckprobe belegen denselben Befund. Der Verband bleibt am Bein.*

| Handlung | Wortlaut |
| --- | --- |
| Zehen ansehen | **Ich** Die sind viel blasser als die Haut über dem Verband. |
| Druck prüfen | **Ich** Ich drück dir kurz auf den großen Zeh. · **Enna** Ja. · **Ich** Die Farbe kommt nur langsam zurück. |
| Gefühl erfragen | **Ich** Ich berühr jetzt einen Zeh. Sagst du mir, welchen? · **Enna** … Machst du schon? |
| Verband oder Bänder ansehen | **Ich** Die beiden Kabelbinder sind tief eingeschnitten. |
| Zu früh zum Multitool greifen | **Ich** Moment. Erst will ich wissen, was da los ist. |
| Unterbrechen und wiederkommen | **Ich** Darf ich weitermachen? · **Enna** Ja. Die Lampe ein bisschen tiefer, bitte. |

*Nach allen Befunden und der Handlung am Band.*

> **Ich** Ich mach die beiden Binder ab. Der Verband bleibt.  
> *Zwei leise Schnitte. Die Farbe kehrt zurück.*  
> **Enna** Der kleine.  
> **Ich** Was?  
> **Enna** Du bist gerade an meinen kleinen Zeh gekommen.

*Die Hand berührt im Bild beim Zurückziehen den kleinen Zeh. Wenn die erste Frage vor einer Unterbrechung lag, bleibt diese Antwort dieselbe. Nach dem Wiederladen keine weiteren Schnitte.*

### R02 · Im Flur

*Jona hält die schwere Flurtür auf. Die Markierung an Gepäckband und Sicherungskasten ist im Licht seiner Lampe zu sehen.*

> **Jona** Was brauchst du aus dem Flur?  
> **Ich** Licht wär ein Anfang.

| Handlung | Reaktion |
| --- | --- |
| Wartungsklappe öffnen | **Ich** Das Gepäckband hat denselben Blitz auf der Klappe. |
| Bruchstücke entnehmen | **Ich** Zwei Hälften. Die Kontakte sind noch da. |
| Kupferstück falsch drehen | **Ich** Auf der Seite sitzt es. Hier steht es ab. |
| Sicherung testen | **Geräusch** Ein Relais zieht an. Im Flur summt eine Röhre. |
| Erster Blick durch die offene Stationstür | **Ich** Mein Becher steht noch da. |

*Bei umgekehrter Fundreihenfolge beschreibt der erste Blick in die Wartungsklappe nur „Ein Blitz auf der Klappe.“ Der Vergleich folgt am Kasten. Der Flur hat nun Strom. Das Display der MÖWE zeigt weiter seinen eigenen Zustand.*

### R03 · Liege und Luft

*Die Handlungen können sich mit D01 bis D03 und R04 abwechseln. Nur die jeweils ausgelöste Zeile spielen.*

| Handlung | Reaktion |
| --- | --- |
| Griff unter dem Sitz finden | **Ich** Sogar mein rotes Klebeband ist noch dran. |
| Zu lange Schiene anprobieren | **Ich** Dann krieg ich das Fußende nicht mehr hoch. |
| Kurze Schiene und Griff montiert | **Geräusch** Die Bremse löst sich. Eine Rolle quietscht. |
| Liege vor der Untersuchung an die Tür rollen | **Enna** Die erkenn ich im Schlaf. |
| Liege nach der Untersuchung an die Tür rollen | **Enna** Du wolltest die Rolle doch ölen. · **Ich** Ich hab das Öl schon. |
| Wagen untersuchen | **Ich** Der Verteiler ist noch festgeschraubt. Der Wagen hat nur noch ein Rad. |
| Set anschließen, Prüfung fehlt | **Anzeige** Anschluss belegt. Druckprüfung ausstehend. |
| Druck stabil | **Ich** Atme mal ganz normal. · **Enna** Das sagst du so. · **Ich** Der Zeiger hält. |

*Wenn die Schleuse über das Ventil versorgt wird und Enna das Set noch fehlt, kann sie auf Nachfrage erklären „Die Leitung hier reicht bis zur Tür. Dann ist Schluss.“*

### R04 · Die Kufe

*Nach D03. Die Manschette kann bereits aus dem Hilfskühler geborgen sein. Beim Hochziehen entlastet das Joch die Kufe. Die Winde darf erst nach dem Einrasten am anderen Haken benutzt werden.*

> **Geräusch** Ein tiefer Schlag. Das Seil hängt lose.  
> **Ich** ARI?  
> **ARI** Das Joch trägt sie. Du kannst loslassen.  
> **Ich** Das hatte ich schon.

*Eine eigene kurze Prüfbewegung am eingerasteten Joch bleibt möglich. Die Winde zieht die Dachstrebe vor oder nach dem Bewegungstest aus der Bahn.*

| Handlung | Reaktion |
| --- | --- |
| Haken zu früh an die Strebe hängen | **Ich** Wenn ich den Haken jetzt löse, kommt die ganze Fähre runter. |
| Doppelrand am Hilfskühler betrachten | **Ich** Zwei Ränder. Einen davon hätte ich unter dem Dreck fast übersehen. |
| Manschette montieren und Prüfbalg drücken | **Anzeige** Druck hält im Stand. |
| Strebe aus der Bahn ziehen | **Ich** Vom Bug bis zum Tor ist jetzt Platz. |

### R05 · Noch mal

*Jona steht am Prüfhebel, der Sanitäter mit dem Balg am Heck. Auf der Anzeige bleibt die Nadel zuerst ruhig.*

> **Ich** Jona, beweg sie mal. Nur ein Stück.  
> **Jona** So?  
> **Ich** Halt.  
> *Die Nadel fällt. Jona hält inne.*  
> **Jona** Zu viel?  
> **Ich** Wie weit war das?  
> **Jona** Eine Daumenbreite.  
> **Ich** Und ich wär so mit ihr losgeflogen.

*Der Spieler kann am selben Bild prüfen, was das Joch hält und was beim Abheben zurückbleibt. Bei einer Wiederholung nur die Bewegung und „Da fällt er wieder.“*

### R06 · Am Spalt

*Liege und Anschluss geprüft, Befund vollständig, Bewegungstest fehlgeschlagen. Der Blick geht von den beiden Kufen der Liege zur abgerissenen Rampe und zum Heck. Die Markierung an beiden Kartuschenanschlüssen ist identisch.*

> **Jona** Ich hab den Lift probiert. Er rührt sich nicht.  
> **Enna** Die Klammer hinten auch nicht.  
> **Ich** Wie oft kriegen wir aus so einer Kartusche Druck?  
> **Enna** Wie oft willst du aus einer Rettungskapsel aussteigen?

*Keine automatische Platzierung. Provisorisch montierte Teile lassen sich wieder lösen.*

| Probe | Rückmeldung, solange der Hub noch frei ist |
| --- | --- |
| Beide Teile am Heck | **Jona** Und wie komm ich mit der Liege da rüber? |
| Beide Teile am Transportweg | **Enna** Was hält die Leitung, wenn wir abheben? |
| Eine Seite fehlt | **Anzeige** Offene Aufgabe je nach Zustand „Transportweg“ oder „Halterung am Heck“. |
| Kartusche oder Schienen fehlen | **Ich** Ich hol den Rest. Lasst alles so liegen. |
| Nur die leere Kartusche nach dem Hub | **Anzeige** Ausgelöst. Die gewählte Befestigung bleibt eingerastet. |

### A01 · Schienen am Heck, Kartusche am Lift

*Vor der Entscheidung folgt der Blick den Schienen bis zu den beiden weißen Kontrollstrichen. Eine gestrichelte Vorschau zeigt den Lift am Spalt. Der Hebel bleibt in Ruhe.*

> **Ich** Die Schienen bleiben hinten dran. Du fährst mit dem Lift.  
> **Enna** Kann der unterwegs stehen bleiben?  
> **Jona** Erst oben. Da rastet er ein.  
> **Enna** Dann bleib mit der Hand hier.  
> **Ich** Hier?  
> **Enna** Ja. Jetzt.

*„Lift auslösen“ oder „Noch warten“. Erst bei Bestätigung beginnt A02.*

### A02 · Oben

> **Geräusch** Luft zischt. Der Lift fährt hoch und rastet ein.  
> **Enna** Du kannst die Hand wieder wegnehmen.  
> **Ich** Wenn du meine loslässt.

*Die unterbrochene Rampe bleibt sichtbar. Im Heckspiegel stehen beide weißen Striche noch übereinander.*

### B01 · Kartusche am Heck, Schienen über dem Spalt

*Die Vorschau zeigt die geschlossene Klammer und die beiden Kufen auf den Schienen. Vor dem Auslösen bleibt das Ventil zu.*

> **Ich** Die Kartusche macht die Klammer zu. Wir schieben dich rüber.  
> **Enna** Jona, stell dich ans Fußende.  
> **Jona** Da steh ich.  
> **Enna** Gut. Dann seh ich dich die ganze Zeit.  
> **Ich** Bereit?  
> **Enna** Jetzt.

*„Klammer schließen und Liege schieben“ oder „Noch warten“. Erst bei Bestätigung beginnt B02.*

### B02 · Auf den Schienen

> **Geräusch** Die Klammer schnappt zu. Eine Rolle quietscht.  
> **Enna** Ein Stück nach links, Jona.  
> **Jona** Mein links?  
> **Enna** Ja. Genau so.

*Die Liege rollt durch die Luke. Der Lift bleibt unten. Beim nächsten Blick auf das Heck verdeckt die Klammer die Befestigung.*

### R07 · Die zweite Probe

*Nach A02 oder B02. Der Sanitäter verriegelt die Liege und prüft den Anschluss. Jona bewegt das Joch am Prüfhebel erneut.*

> **Ich** Noch mal die Daumenbreite von vorhin.  
> **Jona** Ich bin schon drüber.  
> *Die Nadel steht still.*  
> **Ich** Dann kannst du aufhören.

*Bei Weg A zeigt Jona auf die zwei Striche im Spiegel. Bei Weg B prüft Enna von der Liege aus, ob sie den Zeiger sehen kann. Die leere Kartusche bleibt sichtbar.*

### R08 · Noch einmal raus

*Nur wenn etwas fehlt. Der Sanitäter darf auch nach dem Hub aussteigen. Ein erneuter Einstieg übernimmt die Befunde und die gewählte Befestigung.*

| Offener Punkt | Spieltext |
| --- | --- |
| Flugspeicher | **ARI** Mir fehlt die letzte gespeicherte Bahn der ALBATROS. |
| Sichtungen | **ARI** Ich habe {Anzahl} von zwei Positionen mit Uhrzeit. |
| Abgleich | **ARI** Die Markierungen liegen noch neben der gespeicherten Bahn. |
| Strebe | **Ich** Wenn wir so losfliegen, nehmen wir ein Stück Dach mit. |
| Sanitäter kehrt zurück | **Jona** Alles da? · **Ich** Ich zumindest. |

*Die Rückkehrzeile einmalig nach dem ersten Ausstieg. Keine neue Kartusche, kein zweiter Transport. Nach dem Öffnen muss die Luke erneut geprüft werden.*

## IV · Ein Flug reicht

### F01 · Drei Plätze

*Erst nach der zweiten Probe. Der dritte Platz steht noch auf „Fracht“. Die drei Platzmeldungen folgen erst, wenn der Spieler „Rettungsliege“ eingestellt hat.*

> **ARI** Zwei Personen an Bord.  
> **Enna** Ich kann von hier aus lesen, was du da eingetragen hast, Jona.  
> **Jona** Das war vor dem Umbau.

*Nach dem Umschalten und der Wahl „Besatzung prüfen“.*

> **ARI** Platz eins?  
> **Jona** Hier.  
> **ARI** Platz drei?  
> **Enna** Ebenfalls hier.  
> **ARI** Platz zwei?

*Der Spieler antwortet selbst mit „Hier.“.*

> **Ich** Hier.  
> **ARI** Drei Personen an Bord.

*Bei nachträglichem Ausstieg bleibt der Eintrag „Rettungsliege“ bestehen. Nach der Rückkehr genügt die Bestätigung des wieder besetzten Platzes zwei.*

### F02 · Unter Last

*Bahn korrigiert, Weg frei, Liege und Leitung gesichert. Der Spieler markiert den letzten stabilen Wert. Enna überträgt ihn auf das Instrument. Im Probelauf lässt sich der Schub verändern. Die Kurve reagiert, ohne einen Start zu verbrauchen.*

> **Enna** Den Strich hab ich dir gesetzt. Bis dahin hält sie den Druck.  
> **Ich** Und dahinter?  
> **Enna** Geh noch einen Strich weiter. Ich zeig’s dir.

*Die Anzeige hält den Grenzwert sichtbar. Wer ihn überschreitet, sieht die Druckkurve fallen. Die Probe lässt sich zurücksetzen.*

### F03 · Der Gurt

*Gurt und Luke können in beiden Reihenfolgen geprüft werden. Der Sanitäter wendet sich an Enna, bevor Jona einen Verschluss anfasst.*

> **Ich** Wie sitzt du?  
> **Enna** Gut.  
> *Der Sanitäter wartet.*  
> **Enna** Wenn ich mich abstütze, rutscht mir die Hüfte weg.  
> **Ich** Danke.  
> **Enna** Ja, ja.  
> **Jona** Welchen soll ich nachziehen?

*„Kopfende“, „Mitte“ und „Fußende“ sehen vor der Prüfung gleich aus. Ein falscher Versuch ergibt „Der hält.“ Bei Abbruch bleibt die Prüfung offen. Nach der richtigen Wahl zieht Jona den mittleren Gurt an.*

> **Jona** Und jetzt?  
> **Enna** Jetzt kann ich loslassen.

### F04 · Die Luke

*Der Indikator hat zwei Hälften. Nach dem Schließen sitzt nur die obere Hälfte bündig. Der Spieler drückt den unteren Riegel nach. Eine zweite Öffnung setzt beide Hälften zurück.*

> **ARI** Oben verriegelt.  
> **Ich** Ich hatte gehofft, der Satz wäre länger.

*Nach dem Einrasten.*

> **ARI** Oben und unten verriegelt.  
> **Ich** Danke.

### K02 · Wohin schaut die Kamera?

*Erst nach der Klopfprobe und nach der Begegnung mit beiden. Bei einer frühen Probe wird im Logbuch ein Gespräch angeboten. Bei einer späten Probe ist dieselbe Frage im Cockpit erreichbar. „Später“ schließt das Gespräch ohne Vorentscheidung.*

> **Ich** Ich hab am Fluss auf einen Stein geklopft.  
> **Jona** Hat er geantwortet?  
> **Ich** Hör dir das an.  
> *Drei stille Takte, ein Schlag. Gleichzeitig leuchtet die Anzeige in den drei Pausen.*  
> **Enna** Ich könnte die Außenkamera beim Start nach hinten drehen.  
> **Jona** Ich würd schon gern sehen, was auf uns zukommt.

| Antwort | Reaktion |
| --- | --- |
| „Die Schlucht filmen“ | **Enna** Ich stell sie auf die Flussbiegung. |
| „Nach vorn schauen“ | **Jona** Danke. · **Enna** Lass mir die Aufnahme hier. |
| „Später“ | Die Probe bleibt gespeichert. Ohne spätere Auswahl entfällt die Zusatzszene. |

*Die Außenkamera und der fest eingebaute Heckspiegel sind getrennt. Auch mit Blick zur Schlucht bleibt Jonas Kontrolle von Weg A möglich.*

### F05 · Das Startfenster

*Der Spieler legt die beiden möglichen Aufstiege über die Belastungsgrenze. Der kürzere Bogen übersteigt sie. Der flache Bogen trifft das Schiff nur bei früherem Start. Verschiebt man den Startpunkt, verschiebt sich auch die Begegnung. Keine Uhr läuft davon.*

| Versuch | Rückmeldung |
| --- | --- |
| Zu steil | **Anzeige** Schub über der Belastungsgrenze. |
| Flach, zu spät | **ARI** Wenn du dort ankommst, ist sie schon vorbei. |
| Luke wieder offen | **ARI** Die Luke ist offen. |
| Gurtprüfung abgebrochen | **Jona** Ich bin mit dem Gurt noch nicht fertig. |
| Flugbahn, Luke und Gurt geprüft | **Anzeige** Start bereit. Treibstoff für einen Aufstieg. |

*Die Kameraentscheidung ist freiwillig. Vor dem endgültigen Start bleibt „Noch mal raus“ verfügbar. Erst „Abheben“ schließt die Bodenwege.*

> **Jona** Hast du das mit dem Start schon mal gemacht?  
> **Ich** ARI hat mir das mal gezeigt.  
> **ARI** Ich wollte es dir zeigen.  
> **Ich** Ach. Der Beamer.

*Kurze Pause. Enna legt die Hand auf die Innenwand der MÖWE.*

> **Enna** Komm, Mädchen.

### A03 · Im Heckspiegel

*Nur mit Schienen am Heck. Die Striche, die beim Test übereinanderlagen, wandern auseinander. Die Szene wartet auf eine Entscheidung. Das Außenkamerabild bleibt währenddessen klein.*

> **Jona** Ich seh jetzt zwei.  
> **Ich** Zwei was?  
> **Jona** Weiße Striche. Eben war’s einer.

*„Schub halten“ lässt den Abstand wachsen und führt zurück zur Flugplanung. „Schub zurücknehmen“ bringt die Markierungen zusammen. Nach erfolgreicher Korrektur erst den Spiegel zeigen.*

> **Jona** Wieder einer.  
> **Ich** Guck weiter hin.

### B03 · Die Nadel

*Nur mit Klammer am Heck. Der Halter ist verdeckt. Die Drucknadel sinkt unter den Wert der Probe. Enna kann die Anzeige von ihrem Platz aus ablesen.*

> **Enna** Die Nadel fällt.  
> **Ich** Wie weit?  
> **Enna** An meinem Strich vorbei. Sie fällt noch.

*„Weiter beschleunigen“ lässt den Druck weiter fallen und führt zurück zur Flugplanung. „Schub begrenzen“ fängt den Abfall auf. Nach der Korrektur bleibt der Zeiger kurz stehen.*

> **Enna** Warte.  
> *Die Nadel steigt langsam.*  
> **Enna** Da ist sie wieder.

### K03 · Blick zurück

*Nur mit gewählter Schluchtkamera. Erst nach der Schubkorrektur. Auf dem kleinen Monitor leuchtet die Flussbiegung dreimal. Im vierten Takt blitzt weit dahinter auf der Nachtseite ein Punkt auf. Zwei beschriftete Bildstreifen erlauben das Wiederholen.*

> **Enna** Jona, hast du das gesehen?  
> **Jona** Die drei am Fluss?  
> **Enna** Den vierten.

*Der vierte Lichtpunkt bleibt im Kamerabild des Planeten. Das Peilglas für die ALBATROS öffnet sich erst nach dem Schließen des Monitors. So lassen sich die beiden Beobachtungen auseinanderhalten.*

### K04 · Blick nach vorn

*Nur mit Vorwärtskamera und gespeicherter Probe. Erst nach der Schubkorrektur. Enna spielt die Tonspur auf Wunsch ab. Die sichtbare Taktleiste zeigt drei Pausen und einen Schlag.*

> **Geräusch** Ein einzelnes Klopfen.  
> **Jona** Was war das?  
> **Enna** Unser Sanitäter. Unten am Fluss.

*Sie legt den Finger noch einmal auf die Wiedergabetaste. Es gibt in dieser Fassung kein Bild der Nachtseite. Wer die Aufnahme geschlossen lässt, hört keine der drei Zeilen.*

### F06 · Der Lichtpunkt

*Die Antriebsgeräusche werden leiser. Das Sternenpaar aus dem Peilglas ist wieder da. Eine gespeicherte Folie mit den beiden früheren Positionen lässt sich über das Bild legen. Auch ohne Bewegung zeigt ein zweites Standbild den Versatz.*

> **Jona** Ich seh da oben ungefähr sechshundert Lichter.  
> **Ich** Mach mal die Lampe aus.

*Die Spiegelung von Jonas Helmlampe verschwindet. Die Spieler wählen selbst. Bei einem Stern bleiben die Markierungen deckungsgleich. Beim richtigen Punkt führt die Linie aus der Lücke rechts unter dem tieferen Stern hindurch.*

> **Ich** Ich hab sie.

*Die ALBATROS zieht langsam neben die MÖWE. Kein Funk, keine Stimme vom Schiff. Der ausgefahrene Rahmen bewegt sich auf den Bugring zu.*

### F07 · Gleiche Geschwindigkeit

*Zwei Bewegungsmarken wandern relativ zueinander. Erst wenn sie sich decken, erscheint der markierte Fangbereich. Bei ausgeschalteter Bewegung liegen die Positionen als zwei beschriftete Einzelbilder vor.*

> **ARI** Gleiche Geschwindigkeit.

*Letzte spielbare Handlung „Antrieb abschalten“. Der Spieler bekommt Zeit. Ein zu früher Versuch zeigt, wie die Markierungen auseinanderlaufen. „Zur Flugplanung“ stellt den Stand vor dem Start wieder her. Kein Verbrauch eines zweiten Hubs.*

### F08 · Fangrahmen

*Der Spieler schaltet ab. Das Triebwerksgeräusch bricht ab. Auf dem Instrument erlischt die Anzeige, die ganz am Anfang „Antrieb ausgefallen“ gemeldet hat.*

> **Geräusch** Ein schwerer Schlag links am Bug.

*Die linke Backe schließt sich. Eine Sekunde bleibt die rechte offen.*

> **Geräusch** Ein zweiter Schlag rechts.

*Beide Backen liegen um den Ring. Jona nimmt die Hand vom Haltegriff. Enna schaut auf das dunkle Instrument.*

> **Enna** Und? Wie geht’s ihr?  
> **Ich** Sie hat’s geschafft.

*Noch einen Atemzug auf der dunklen Anzeige bleiben. Schwarzblende. Abspann. ARI schweigt.*

## ARI auf Nachfrage

„Ohne Tipps“ lässt die folgenden beiden Spalten weg. Gespräche, selbst angeforderte Messwerte, Sicherheitswarnungen, Untertitel und alle Entscheidungen bleiben zugänglich. „Mit Tipps“ startet ebenfalls ohne automatische Lösung. Auf „ARI fragen“ folgt der erste Satz. Erst „Genauer“ ruft den zweiten ab. Erledigte Schritte verschwinden aus der Hilfe.

| Offene Handlung | ARI fragen | Genauer |
| --- | --- | --- |
| I02 · Anzug | Woher kommt das Pfeifen, wenn du die Hand hebst? | Im Koffer liegt das Flickset. Der rote Schlauch außen passt auf den Generator. |
| I03 · Schienen | Was hängt noch am Gewicht des Sitzes? | Stütz die Lehne ab. Die beiden geraden Schienen darunter kannst du herausziehen. |
| N01–N04 · Bahn | Weißt du, wann die Position im Speicher aufgezeichnet wurde? | Lies den Speicher in drei aus. Markiere am Peilglas zweimal denselben Lichtpunkt zu verschiedenen Zeiten. Leg beide Bilder über die alte Bahn. |
| I04 · Ausstieg | Welche Teile von sieben hat die Kufe verschont? | Sieh hinter dem seitlichen Ausstieg nach der Kartusche und unter der Rampe nach der kleinen Flasche. |
| I05 · Luft | Wo kannst du auf dem Rückweg sicher auftanken? | Rechne ab sieben noch den Aufstieg und den Weg bis drei ein. |
| K01 · Fels | Wann bleibt ein Pilz dunkel? | Lass die ersten drei Takte frei. Klopf im vierten. |
| Z01 oder Z02 · Zugang | Wo endet die Spur? Wo wird der Empfang besser? | Folge der Spur zur Wartungstür oder geh mit dem Empfänger an den Riss. |
| D01 · Test | Was passiert eine Sekunde vor dem Alarm? | Halt die Anzeige an, wenn der Druck fällt. Vergleiche dann den Strom der Zelle. |
| D02 · Heck | Von wo aus siehst du die verdeckte Seite? | Schau im verbogenen Tor auf den Abstand zwischen Halter und Rahmen. |
| D03 · Markierung | Wo beginnt die weiße Spur? | Markiere oben am Halter die Stelle, die sich beim Kippen öffnet. |
| R01 · Befund | Ich kann Puls und Atmung messen. Was kann nur Enna dir sagen? | Frag nach dem Gefühl in den Zehen. Sieh dir ihre Farbe und die beiden Bänder an. |
| R02 · Flur | Wo ist dir der Blitz noch begegnet? | Das Kupferstück am Gepäckband hat zwei Zapfen. Dreh es im Kasten, bis beide passen. |
| R03 · Liege | Was fehlt am Fußende, was am Polster? | Unter Sitz drei steckt der Griff. Die kurze Schiene liegt im Schrank der Krankenstation. |
| R03 · Luft | Wo hast du den dreieckigen Anschluss gesehen? | Verbinde den Verteiler vom Wagen mit der kleinen Flasche aus sieben. Prüfe den Druck an der Liege. |
| R04 · Kufe | Was trägt die Fähre, wenn du den Haken löst? | Lass das Joch einrasten. Dann kannst du die Winde an der Dachstrebe einhängen. |
| R04 · Manschette | Welche Kupplung hat ebenfalls zwei Ränder? | Schau am Hilfskühler im Maschinenraum nach. |
| R05 · Bewegung | Auf dem Boden hat der Zeiger gehalten. Was ändert sich beim Abheben? | Bitte Jona, das Joch am Prüfhebel zu bewegen. Beobachte dabei die Nadel. |
| R06 · Zuordnung | Welches Problem bleibt übrig, wenn du beides hier einbaust? | Mit den Schienen am Heck braucht der Lift die Kartusche. Liegen die Schienen über dem Spalt, kann die Kartusche die Klammer schließen. |
| R07 · Nachprobe | Hält die Leitung jetzt auch bei Bewegung? | Verriegle die Liege und prüfe den Anschluss. Lass Jona das Joch noch einmal bewegen. |
| F01 · Besatzung | Was steht noch auf dem Schild am dritten Platz? | Ändere „Fracht“ in „Rettungsliege“ und ruf die Besatzung auf. |
| F02 · Belastung | Wie weit kannst du gehen, bevor der Druck fällt? | Markiere den letzten stabilen Wert im Testlauf. |
| F03 · Gurt | Wo rutscht Enna weg? | Lass Jona den mittleren Verschluss prüfen. |
| F04 · Luke | Wie viele Riegel zeigt die Anzeige? | Drück den unteren Riegel nach. |
| F05 · Flugbahn | Welche Kurve bleibt unter Ennas Strich? | Nimm die flachere Bahn und verschiebe den Start nach vorn, bis sich beide Wege treffen. |
| A03 · Spiegel | Was hat sich am Abstand der Striche geändert? | Nimm Schub zurück, bis die beiden Striche wieder übereinanderliegen. |
| B03 · Druck | Wo steht die Nadel im Vergleich zur Probe? | Begrenze den Schub, bis der Druck sich erholt. |
| F06 · Sichtkontakt | Welcher Punkt wandert zwischen den Aufnahmen? | Leg die Folie über das Sternenpaar. Der Punkt zieht nach rechts unter den tieferen Stern. |
| F07 · Fangbereich | Was bewegt sich noch zwischen Bugring und Rahmen? | Wenn die Marken im Fangbereich übereinanderliegen, schalte den Antrieb ab. |

Bei Teilaufgaben nennt ARI nur noch fehlende Befunde oder Gegenstände. Für bereits untersuchte Zehen etwa „Was hält den Verband so fest?“ statt einer erneuten Aufforderung zur Untersuchung. Die beiden Antworten zu A03 und B03 schließen einander aus.

## Für die Umsetzung

### Was die Spielerinnen und Spieler selbst herausfinden

| Abschnitt | Information vor der Handlung | Was erst die Handlung bestätigt |
| --- | --- | --- |
| 03 und Peilglas | Alter Zeitstempel, zwei feste Sterne und ein beweglicher Punkt | Der alte Kurs geht am Schiff vorbei. Der Spieler korrigiert ihn selbst. |
| 07 und Steg | Leere Gurte, Abdruck, lokaler Empfang und berechnete Reserven | Die beiden Zugänge führen zur selben Crew. Der Nahsender erreicht den Orbit nicht. |
| Untersuchung | Enna kann die Zehen bewegen. Der Anzug meldet normale Werte. | Auf die Frage nach der Berührung kann sie zunächst keinen Zeh benennen. Nach dem Lösen bemerkt sie die beiläufige Berührung. |
| Diagnose | Die Anzeige meldet einen ausgefallenen Antrieb. Auf dem Boden liegt ein weißer Fleck. | Zeitfolge und Spiegelbild zusammen belegen die Ursache. Der Spieler markiert den Halter. |
| Bewegung | Die Manschette hält im Stand. | Die kleine Bewegung am Joch reicht aus, um wieder Druck zu verlieren. |
| Teilewahl | Beide Anschlüsse passen. Die Kartusche reicht für einen Hub. | Die Montage entscheidet über den Transportweg und darüber, wer beim Aufstieg den Fehler sehen kann. |
| Cockpit | Drei Menschen sitzen in der Fähre. Der Rechner meldet zwei. | Die falsche Sitzbezeichnung erklärt die Differenz. |
| Letzter Anflug | Der Lichtpunkt folgt der Bewegung am Peilglas. Der Rahmen öffnet sich. | Die letzte Handlung ist ausgerechnet das Abschalten des Antriebs, den man den ganzen Weg über retten wollte. |

### Gesprächszustände und Abbrüche

- **Erstkontakt.** Vor Z03 bleiben die Namen der Stimmen am Nahsender unbekannt, bis jemand erkannt wird. Das Motiv am Bug darf eine Erinnerung an Enna auslösen. Ihr Aufenthaltsort ist damit noch offen. Nach Z03 laufen Z04 und Z05 in beliebiger Reihenfolge.
- **Technisches Gespräch.** E01, E02, E03, E06 und E04 sind Alternativen. Das Gespräch greift die bis dahin bestätigten Befunde auf. Ein späterer Fund aktualisiert den Gesprächspunkt. Die Begrüßung entfällt. Ohne früheres Technikgespräch reicht E04 nach der Diagnose. D04 entfällt dann.
- **Unterbrechung.** Nach einer Unterbrechung stehen festgehaltene Befunde weiter im Logbuch. Bei einer erneuten Untersuchung fragt der Sanitäter wieder um Erlaubnis. Ein abgebrochener Satz gilt erst nach seiner Anzeige als gehört. Wer nach dem Laden einen Befund nachliest, löst keine weitere Handlung aus.
- **Zustimmung.** „Noch warten“ beendet die Probe ohne Verbrauch. Wird die Montage verändert, beschreibt der Sanitäter den neuen Weg und fragt erneut. Für die verkürzte Wiederholung genügt „Wir nehmen jetzt den Lift. Bereit?“ oder „Wir nehmen jetzt die Schienen. Bereit?“ Enna antwortet „Ja. Jetzt.“ Erst danach erscheint die passende Bestätigung.
- **Transport.** Beim erneuten Laden nach Auslösung gilt der sichere Zustand mit leerer Kartusche und transportierter Liege. Der nächste Satz bezieht sich auf die Prüfung. Keine erneute Aufforderung zum Hub.
- **Später Aufbruch.** Wer nach dem Transport noch einmal zu 03 geht, behält die Teilewahl. Enna bleibt an Bord. Bei der Rückkehr genügen R08 und die noch offenen Prüfungen. Nach dem Wiedereinstieg prüft der Spieler die Luke erneut.
- **Aufnahme.** Ohne K01 bleiben K02 bis K04 verborgen. Mit Probe und aufgeschobener Kamerawahl endet die Handlung ebenfalls ohne Zusatz. Beim Laden vor der ersten Wiedergabe steht nur „Aufnahme verfügbar“. Der vierte Lichtpunkt wird erst nach der Wiedergabe benannt.
- **Fehlversuch im Flug.** Die Rückkehr zur Planung behält Befestigung, Hub, Kamera und Befunde. Bei erneuter Freigabe reicht „Start bereit“. Den Beamer-Dialog und „Komm, Mädchen“ nur einmal spielen. Das richtige Warnzeichen bleibt sichtbar, auch wenn bereits gehört.
- **Barrierearme Darstellung.** Geräusche haben Untertitel. Pausierte Einzelbilder zeigen Vorher und Nachher. Die zwei Schläge am Schluss schließen je eine sichtbare Backe. Das Überspringen von Bewegung hält vor Schubentscheidung, Sichtkontakt und Abschalten an.

### Offene Bildaufgaben für Phase 4

| Stelle | Erforderliche Ansichten oder Veränderungen |
| --- | --- |
| I03, I04, Z01, Z02 | Belastete und entlastete Lehne, zwei leere Flaschengurte, geschütztes Notfach, Kufe am Ausstieg, Schleifspur und Riss im Hangar, Lichtkegel von Jonas Lampe |
| N02–N04, F06 | Dasselbe Sternenpaar aus Peilglas und Cockpit. Zeitmarken, Folie und die Spiegelung der Helmlampe getrennt schaltbar. |
| D01–D03, R04–R05 | Testlauf mit drei Zeitpunkten, optionale Vergleichskurve, loses Teil im Spiegel, Tropfen über dem Fleck, Joch mit eigenem Prüfhebel, Winde an zwei Haken |
| R01, R03 | Hand am kleinen Zeh nach dem zweiten Schnitt, Licht auf dem Verband, rotes Klebeband am Griff, quietschende Rolle, Druckprobe am eigenen Anschluss |
| A01–A03, B01–B03 | Beide Proben vor dem Hub, Transport, leere Kartusche und sichtbare Folge am Heck. Rückspiegel und Außenkamera getrennt. |
| K01–K04 | Licht und Schlag auf einer gemeinsamen Zeitleiste. Nachtseite nur für die Schluchtkamera. |
| F01–F05 | Sitzplan, Lastkurve, Ennas Grenzmarke, Hüftgurt, zwei Riegel, verschiebbare Flugbahnen und Hand an der Innenwand |
| F07–F08 | Relative Bewegung am Bug, Rahmen offen, links gefasst, vollständig gefasst, dunkles Instrument und Schwarzblende |

Die Herkunft der Szenen und die Grenzen der Prüfung stehen im [Arbeitsplan](claude.md). Die Kennungen bezeichnen Drehbuchstellen. Sie ändern keine bestehenden Spielstände.
