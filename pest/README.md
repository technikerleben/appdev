# Pest! · Anno 1348

Halbkooperatives Gesellschaftsspiel für zwei bis fünf Handelshäuser. Ihr spielt reihum an einem Gerät. Für eine Solopartie wählt ein Mensch ein Haus, der Computer übernimmt die übrigen. Ohne Konto, externe Schriftserver oder Backend.

## Spielen

Im Stammverzeichnis des Repositorys `python3 -m http.server 8000` ausführen und [die Hafenstadt öffnen](http://localhost:8000/pest/). Der Ordner muss wegen der Basis-URL `pest` heißen. Der aktuelle Spielstand bleibt im lokalen Browser. Eine neue Partie ersetzt ihn. Über das Menü lässt sich die letzte eigene Aktion im laufenden Zug zurücknehmen, ausgenommen bestätigte Tauschgeschäfte. Nach Neuladen und Zugwechsel entfällt diese Möglichkeit.

Kaufe zuerst einen Karren. Verschicke vier Nahrung, um zwei Runden später acht Gold zu erhalten. Über das Kontor teilst du Arbeiter ein und siehst im Fuhrpark offene Reisen. Beteilige dich früh am Stadtbau. Nur ausgebildete Helfer können später den Siechstand senken. Für die einzelnen Regeln gibt es das Handbuch im Spiel. Die Lupe vergrößert auf kleinen Geräten das Spielfeld.

## Regelentscheidungen

Grundlage ist Teil A der gelieferten Datei „Pest! Regeln und Bildkonzept für die digitale Fassung“. Die digitale Umsetzung präzisiert einige offene Stellen.

- Kapazität gilt je Reiserichtung. In der letzten Handelsrunde ist jeder freie Händler und jedes freie Fahrzeug für einen sofortigen Import einsetzbar. Nur Waren können dann getauscht werden.
- Nach den Aufbauzügen wählen betroffene Häuser die überschüssigen Waren aus. In der Pestphase gibt es gemäß A6 keine weitere Verderbsprüfung.
- Die Startposition wandert auch beim Phasenwechsel. Leere Häuser setzen aus.
- Bei Überfällen zählt die gesamte Wache gegen jedes angreifende Haus. Beute stammt zuerst aus der größten Warengruppe, beim Gleichstand aus Nahrung vor Medizin vor Waffen. Bei Flucht gehen zuerst freie Arbeiter und dann Arbeiter der am stärksten besetzten Produktionsart.
- Die vierzehn Grundstücke sind keine Obergrenze. Mehr Wohnhäuser zählen weiter. Ein vollständiger Gleichstand teilt den Sieg.
- Computerhäuser handeln mit denselben Ressourcen und Preisen. Sie spielen kooperativ, greifen nicht an und nehmen Tauschgeschäfte ab gleichem Warenwert an. Die Balance der Pestphase ist besonders für kooperative Gruppen noch mit Menschen zu prüfen. Es gelten unverändert vier Tote pro Haus und Runde.

## Aufbau und Bildplan

1. **Spielkern** in `engine.js` mit Aufbaurunden, Ausbruch, letzter Handelsrunde, Pestphase, Reihenfolge der Würfe und Wertung. `bots.js` führt reguläre Aktionen für Computerhäuser aus.
2. **Oberfläche** in `app.js`, `index.html` und `style.css` mit Brett, Kontor, Spielhilfe, Übergaben, Chronik und lokaler Speicherung. Die Positionen sind in `board()` und `track()` hinterlegt.
3. **Grafik** unter `assets/`. Historische, düstere Ölmalerei für Erwachsene. Kaltes Tageslicht, Teerschwarz, verwittertes Holz und gedämpftes Rot. Nachts setzen Feuer und Laternen Akzente. Titel, beide Brettfassungen und freigestellte Spielobjekte sind integriert. Alle Texte, Beiträge, Zahlen, Würfel und die umlaufende Skala entstehen im Code.
4. **Weiterer Ausbau** nach Testpartien. Das Kontor nutzt vorerst ein gestaltetes Tableau mit Reitern. Eigene Tischhintergründe, großformatige Hochkantkarten, separate Nachtvarianten der Gebäude und Ereignisillustrationen sind weitere Bildschritte. Nachtgebäude werden derzeit per CSS beleuchtet.

Die Tests mit `node --test pest/engine.test.cjs` vom Stammverzeichnis aus ausführen. Für die App selbst ist kein Build nötig. Die lokalen Schriften Cormorant Garamond und DM Sans unterliegen der SIL Open Font License, siehe die beiden Lizenztexte in `assets/`.
