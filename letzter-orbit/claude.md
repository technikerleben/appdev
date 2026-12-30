# Kepler 03 – Arbeitsplan für Claude und Codex

Diese Datei ist der gemeinsame Arbeitsplan für `appdev/letzter-orbit`. Lies vor dem Einstieg die Übergabe und gleiche sie mit dem aktuellen Branch ab. Halte jeden neuen Workflow-Plan hier fest. Aktualisiere die Übergabe, wenn sich der Plan ändert oder du die Arbeit abgibst. Übernimm zwischenzeitliche Änderungen des anderen Systems.

## Übergabe · 30.12.2026 · Phase 5b · Hangar als 3D-Studie

**Stand** – Separater Versuch zur MÖWE im Stil der 3D-Landestelle. Die spielbare Phase 5, ihre beiden Verladewege und ihre Spielstände bleiben unverändert. Die eigenständige Vorschau und die Arbeitsdatei liegen im ChatGPT-Projekt Kepler 03 als `Kepler-03-Hangar.html`, `Kepler-03-Hangar.jpg` und `Kepler-03-Hangar.blend`. Für die Weiterarbeit außerhalb des Projekts die Blender-Datei mitnehmen.

**Arbeitsplan und Ergebnis**

1. Zuerst die freie Spur für Enna festlegen. Scherenbühne 2,94 × 3,20 m. Der Hub um 1,46 m bringt das Deck auf Höhe der Kabine. Erst dann schließt die Schiebeplatte den Spalt von 18 cm. Enna rollt mit dem Kopf voran 3,43 m geradeaus. Die Gruppe braucht 2,44 m der 2,62 m breiten Seitenluke.
2. Fähre und Hangar um diese Spur bauen. Die Triebwerke sitzen hinter der Luke. Verbogene Träger, abgerissene Kabel, aufgeschlitzte Verkleidung und Schutt zeigen die Absturzrichtung. Durch die offene Wand sieht man den Ringplaneten. Die Pilze wachsen zwischen den Trümmern.
3. In Blender den Hub, das Ausfahren und das Einrollen getrennt animieren. In der Browserstudie lassen sich Totale, Luke, Seite und Hub beim Abspielen wechseln. Die Studie beginnt mit Enna auf der Trage und zeigt Weg A (Lift). Beide Helfer haben die Hände an den seitlichen Griffen.
4. Freiraum am exportierten Modell prüfen. In der erneut geöffneten Blender-Datei an sechs Zeitpunkten Höhe, Scherenwinkel und Reihenfolge abgeglichen. In Chromium mit simulierter Touchbedienung bei 390 × 844 und 844 × 390 sowie am Desktop Kamerawechsel, Pause, Zeitregler und die Ankunft in der Kabine geprüft. Die Kamera senkt sich beim Einrollen, damit der Türsturz die Helme freigibt.

**Offen** – Vor einer Übernahme die Szene auf einem echten Smartphone ansehen, den Handkontakt vor dem Hub sowie die Befestigung am Heck ausarbeiten. Für Weg B (Klammer) müssen die Schienen die Lücke überbrücken und Jona ans Fußende wechseln. Die Entscheidung über eine Integration steht aus. Der Spieltest aus Phase 6 bleibt offen.

## Vorherige Übergabe · 30.12.2026 · Phase 5

**Phase 5 ist spielbar bis zum Fangrahmen.** „Ein Flug reicht“ öffnet sich über das Startbild, das Bordmenü oder `?flug=1`. Ohne den Parameter startet weiterhin die bisherige Kampagne. Ihr Spielstand und die separate Wracksteg-Arbeit bleiben erhalten. Es gab keinen eigenen Deployment-Auftrag.

- **Speichern** – Neuer Schlüssel `letzter-orbit.einflug.1` mit eigener Sicherung und Konfliktprüfung. Nur die bisherige Fassung übernimmt gegebenenfalls einen alten Kapitel-IV-Stand. Ton und Tipps gelten für beide. Der HTML-Export startet in 03 ohne Film und verwendet `kepler03.offline.einflug.1`.
- **Boden** – [Spielablauf](flug.js) und [Instrumente](flugbild.js) ergänzen die bisherigen Räume. In der neuen Fassung bedeutet `done` dichter Anzug mit Generator und `plotted` Zugang zum Hangar. Für die Navigation zählt allein `course`. Die Luftplanung sichert 42 Prozentpunkte vom Hangar bis 03. An 07 sind direkt 64 und mit Umweg 76 nötig. Die Leitung in der Schleuse bleibt nach dem Öffnen verfügbar. Die kleine Flasche und der Griff sind mechanisch erreichbar.
- **Crew und Schaden** – Spur und Nahsignal führen zum selben Kontrollpunkt. Technikgespräche unterscheiden die fünf Wissensstände. Druckkurve und Bewegung sind unabhängig. `c1` bis `c4` stehen hier für Markierung, angehobene Kufe, Manschette und Standprobe. `yoke` hält die Kufe. Erst dann darf die Winde an die Strebe. `clear` wird vor der Belastungsprobe geprüft. Jona kann das Joch vor dem Transport oder am Ladehebel bewegen.
- **Enna** – Erst nach Untersuchung, Liege und Luftprüfung beginnt das Umsetzen. Die Kamera geht von der Sitzschale zu Ennas Hand und zurück zum gestützten Bein. Unterbrechen vor dem Rollen lässt die Crew in der Schleuse. [Ladebucht](laden.js) und [Figuren](ladebild.js) nutzen weiter eine einzige Kartusche. Die Zuordnung bleibt bis zur Freigabe umkehrbar. Der Hub speichert Weg und Ankunft zusammen. Der Ladehebel öffnet danach die Nachprobe.
- **Flug** – Der Ausstieg öffnet beide Riegel. Ein Fehler im Aufstieg setzt die Flugplanung zurück und erhält Befunde, Weg, Kamerawahl und verbrauchten Hub. `voyage` speichert die Abschnitte ab Start. Beim Laden an einem Entscheidungspunkt auf die Frontscheibe tippen. Linke und rechte Backe schließen eine Sekunde versetzt. Der Endstand bleibt nach dem Laden erhalten.
- **Automatisch geprüft** – [Drei neue Durchläufe](tests/einflug.cjs) mit direktem Weg, Ventil samt Umkehr und spätem Rückweg nach 03, beiden Zugängen und Befestigungen, mit und ohne Tipps, beiden Aufnahmen und ohne Aufnahme, Unterbrechungen, Fehlversuchen und erneutem Laden. Alle Luftwerte von 0 bis 100 geprüft. Auch die sieben bisherigen Testaufrufe und die drei Planprüfungen bestanden. Für die Medienliste wurde `art/intro.mp4` nur im Git-Baum geprüft.
- **Chromium mit simulierter Touchbedienung** – Wechsel zwischen beiden Fassungen ohne Änderung am alten Spielstand. Ab der vorbereiteten Schleuse Umsetzen, Klammer und Fangrahmen bei 390 × 844 und 1200 × 740 geprüft. In der Offline-Datei Einstieg, Laden, Peilglas und Luftplanung sowie ab vorbereitetem Hangar Lift, Überspringen und Fangrahmen geprüft. Keine Skriptfehler. Auf dem kleinen Bildschirm den Schalter für die Fassung umgebrochen und das Seil aus Ennas Bildausschnitt genommen.
- **Nächster Schritt ist Phase 6** – Erstspiel ohne Lösungswissen und mit ausgeschalteten Tipps. Beobachten, ob Peilglas, Riss, Spiegel, Joch und der Rückweg nach 03 auffallen. Auf echten Smartphones Hoch- und Querformat, Gerätewechsel der Ausrichtung, Browserstimmen, Intro und Unterbrechungen testen. Die Instrumente und der Fangrahmen sind schematisch gezeichnet. Verständlichkeit und Übergang zur Ladebucht mit neuen Spielenden prüfen. Offene Punkte aus dem [Review](review.md#noch-manuell-zu-prüfen) getrennt erfassen.

## Phase 5 · Ein Flug reicht · umgesetzt

1. Einen separaten Speicherplatz mit Wechsel zur bisherigen Kampagne einrichten. Die Sauerstoffreserve bis 03 sichern.
2. Crewzugang über Spur oder Nahsignal, Messkurve und Spiegel in freier Reihenfolge anbieten. Die Gespräche an die Befunde anpassen.
3. Die Kufe entlasten, die Leitung abdichten und die Winde für die Strebe freigeben. Enna aus der Nische auf die Liege bringen und beide Verladungen anschließen.
4. Zwei Peilungen und die gespeicherte Bahn abgleichen. Im Cockpit Lastgrenze, Gurt und Luke prüfen. Die Befestigung beim Aufstieg und die Sichtungen am Fangrahmen wieder aufgreifen.
5. Alte und neue Speicherstände und beide Bergungen mit Rückwegen, Fehlversuchen und Unterbrechungen prüfen.

## Phase 5 · Erster spielbarer Abschnitt · erledigt

1. Schienen in 03 und Kartusche in 07 als Bergungsteile außerhalb des Inventars anbieten. Rückweg für alte Spielstände erhalten.
2. Am Ladehebel die undichte Leitung bei Bewegung zeigen. Beide Teile frei anlegen, prüfen und umlegen.
3. Ennas Einwilligung einholen. Die Bestätigung speichert die einmalige Auslösung und die sichere Ankunft zusammen.
4. Beide Verladungen mit Bewegung oder als Standbilder zeigen. Danach die Liege verriegeln, den Anschluss prüfen und Jona das Joch bewegen lassen.
5. Die Befestigung beim Aufstieg wieder aufgreifen. Bestehende Spielstände ab Sitzplan ohne nachträgliche Wegwahl fortsetzen.
6. Beide Wege, Unterbrechungen, Rückwege und die bestehende Kampagne prüfen.

## Gesamtplan für Kepler 03

| Phase | Ergebnis | Stand |
| --- | --- | --- |
| 1. Bestandsaufnahme | Spielbare Inhalte, Medien, Technik, Prüfstand und Entwürfe voneinander abgrenzen | Abgeschlossen |
| 2. Rätsellogik und Abhängigkeiten | Pflichtwege, Alternativen, Ressourcen, Rückwege und Sackgassen prüfen | Abgeschlossen |
| 3. Dramaturgie und Dialoge | Figurenwissen, Hinweise, Entscheidungen und Schluss auf den gewählten Rätselweg abstimmen | Abgeschlossen |
| 4. Grafiken und Animationen | Bestehende und fehlende Ansichten, Zustandsbilder, Bewegung und Ton je Szene zuordnen | Abgeschlossen |
| 5. Technische Umsetzung | Abgestimmte Änderungen in spielbaren Abschnitten umsetzen, Spielstände berücksichtigen | Spielbar bis zum Fangrahmen |
| 6. Spielbarkeit testen | Alternative Reihenfolgen, Geräte, Speichern und Erstspiel ohne Lösungswissen prüfen | Offen |
| 7. Kritisches Review | Befunde nach Auswirkung und Belegen ordnen | Offen |
| 8. Überarbeiten und veröffentlichen | Befunde bearbeiten, erneut testen und Veröffentlichung nach Auftrag durchführen | Offen |

Die Phasen beziehen sich auf die laufende Überarbeitung. Die folgenden Arbeitsschritte gelten jeweils für eine einzelne Änderung.

## So planen wir eine Änderung

| Schritt | Ergebnis |
| --- | --- |
| 1. Bestand prüfen | Betroffene Szene selbst aufrufen. Aktuellen Stand, Dateien und bereits begonnene Arbeiten festhalten. |
| 2. Ziel festlegen | Beschreiben, was sich für Spielende ändert und woran wir erkennen, dass es funktioniert. |
| 3. Rätselweg prüfen | Voraussetzungen, Inventar, Verbrauch und Folgen bis zur nächsten Szene verfolgen. Alternative Reihenfolgen, Rückwege und mögliche Sackgassen einbeziehen. |
| 4. Dialoge und Hinweise planen | Festlegen, was die Figur beobachten kann, was ARI erklärt und was Spielende selbst erschließen. Mit und ohne Tipps müssen dieselben Entscheidungen möglich bleiben. |
| 5. Bild und Ton planen | Benötigte Ansichten, anklickbare Bereiche, Animationen und Geräusche festlegen. Vorhandenes Material zuerst prüfen. |
| 6. Umsetzen | Eine zusammenhängende Änderung spielbar machen. Auswirkungen auf bestehende Spielstände und Kapitelübergänge prüfen. |
| 7. Testen und bewerten | Den geänderten Weg, einen Fehlversuch und das Fortsetzen nach Neuladen prüfen. Beobachtungen mit dem Ziel aus Schritt 2 vergleichen. |
| 8. Übergeben | Ergebnis, Entscheidungen mit Begründung, Testbelege, offene Punkte und den nächsten konkreten Schritt oben aktualisieren. Veröffentlichung nur nach Auftrag. |

Bei kleinen Änderungen reichen die betroffenen Schritte. Die [README](README.md) beschreibt das Spiel und seine Bedienung. Das [Review](review.md) enthält die ausführlichen Befunde und Prüfaufgaben.

## Tests passend zur Änderung

Alle Befehle im Ordner `letzter-orbit` ausführen.

| Bereich | Befehl |
| --- | --- |
| Rätselentwurf, unabhängig vom Spiel | `node planung/phase-2-pruefen.cjs` |
| Drehbuch, unabhängig vom Spiel | `node planung/phase-3-leseprobe.cjs` |
| Szenenplan und Dateien im vollständigen Checkout | `node planung/phase-4-pruefen.cjs` |
| Ein Flug reicht | `node tests/einflug.cjs` |
| Spielablauf und Speichern | `node tests/spiel.cjs` und `node tests/durchlauf.cjs` |
| Rätselwege und Inventar in Kapitel III | `node kapitel-3/pruefen.cjs` |
| Übergang zu Kapitel IV und Heimreise | `node kapitel-4/pruefen.cjs` |
| Intro, Tonregler und Raumklang | `node tests/intro.cjs`, `node tests/ton.cjs` und `node tests/klang.cjs` |

Vermerke für jeden ausgeführten Test das Ergebnis. Halte getrennt fest, was im Browser, auf einem echten Gerät oder mit neuen Spielenden geprüft wurde. Die Simulationen können etwa die Lesbarkeit im Hochformat und die Verständlichkeit der Sprachausgabe nicht beurteilen.

## Frühere Einzelprüfung · Wracksteg

<details>
<summary>Separater Arbeitsbranch und Ergebnisse der Touchsimulationen</summary>

- **Auftrag** – Beide Wege am Wracksteg mit und ohne Tipps prüfen. Die Rückkehr muss auch bei knapper Luft gelingen. Nach Umkehr und Neuladen muss die Leitung offen bleiben.
- **Stand** – Ausgangspunkt war `8ad19ae`. Die Korrekturen und der zusätzliche Test liegen im [Arbeitsbranch kepler-03-wracksteg-8ad19ae](https://github.com/technikerleben/appdev/tree/kepler-03-wracksteg-8ad19ae/letzter-orbit). Bei der Übergabe enthält `main` nur die aktualisierte Planung für diesen Schritt.
- **Befund** – Bei 390 × 844 Pixeln war die Reserve des Ventilwegs erst nach Scrollen zu sehen. Der Dialog kündigte den gesamten Luftabzug am anderen Ufer an. Tatsächlich kostet das Ventil sofort 32 %, jede abgeschlossene Überquerung weitere 22 %.
- **Änderung** – `game.css` zeigt beide Wege kompakter. `oxygen.js` und `README.md` erklären den Zeitpunkt der Kosten. Die Verbrauchswerte bleiben unverändert. `tests/spiel.cjs` prüft zusätzlich den erneuten Aufbruch nach Öffnen, Umkehren und Neuladen.
- **Automatisiert bestanden** – `node tests/spiel.cjs` einschließlich Verben und neuem Rückwegtest sowie `node tests/durchlauf.cjs` mit drei vollständigen Durchläufen.
- **Browser** – 12 erfolgreiche Fälle in Chromium mit simulierter Touchbedienung und separaten Spielständen. Beide Wege mit und ohne Tipps bei 390 × 844 und 844 × 390, Sperren bei 43 % und 75 %, zwei weitere Durchläufe bei 320 × 568 und 568 × 320. In acht Fenstergrößen waren bei 43 %, 76 % und 80 % alle Optionen ohne Scrollen sichtbar.
- **Ergebnis** – Für Hin- und Rückweg reichen direkt 44 %, über das Ventil 76 %. Bei beiden Grenzwerten bleiben am Hangar 22 % und bei Kapsel 07 genau 0 %. Auffüllen auf 100 % gelingt. Die offene Leitung bleibt nach dem Neuladen erhalten. Der zweite Anlauf kostet keine weiteren 32 %.
- **Offen** – Prüfung auf einem echten Smartphone und ein erster Durchlauf ohne Lösungswissen. Erst danach über höhere Luftkosten entscheiden.
</details>

## Vorlage für den nächsten Auftrag

Ersetze die Übergabe oben durch den aktuellen Stand. Übernimm offene Punkte, die weiterhin gelten.

- **Datum, System und Branch** –
- **Ziel und Abnahmekriterium** –
- **Geplante Schritte in Reihenfolge** –
- **Erledigt und betroffene Dateien** –
- **Entscheidungen und Gründe** –
- **Geprüft und Ergebnis** –
- **Offen und nächster Schritt** –
