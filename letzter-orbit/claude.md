# Kepler 03 – Arbeitsplan für Claude und Codex

Diese Datei ist der gemeinsame Arbeitsplan für `appdev/letzter-orbit`. Lies vor dem Einstieg die Übergabe und gleiche sie mit dem aktuellen Branch ab. Halte jeden neuen Workflow-Plan hier fest. Aktualisiere die Übergabe, wenn sich der Plan ändert oder du die Arbeit abgibst. Übernimm zwischenzeitliche Änderungen des anderen Systems.

## Übergabe · 29.12.2026 · Codex

**Phase 1 von 8 abgeschlossen.** Die [Bestandsaufnahme](bestandsaufnahme.md) erfasst das vollständige Spiel auf `main` bei `bb7636a`. Sie trennt den spielbaren Stand vom Entwurf „Ein Flug reicht“ und vom separaten Wracksteg-Branch.

- **Ergebnis** – Vier Kapitel, Räume, Rätsel, Inventar, Figuren, Spielmechaniken, Grafiken, Animationen und Ton dokumentiert. In dieser Phase wurden nur Markdown-Dateien geändert.
- **Geprüft** – Alle sieben [Testaufrufe](bestandsaufnahme.md#prüfstand) bestanden. Drei simulierte Kampagnen erreichen die Heimkehr. Chromium konnte 29 Bilder und sechs MP3-Dateien dekodieren. Der Abruf der Intro-MP4 brach ab. Die Filmsteuerung ist simuliert geprüft.
- **Offen** – Originalfilm, reale Geräte, Sprachausgabe und Ersttest ohne Lösungswissen. Die manuelle Prüfliste bleibt für die Testphase erhalten.
- **Nächster Schritt** – Phase 2 mit der [Prüfung der Rätselabhängigkeiten](bestandsaufnahme.md#anschluss-an-phase-2) beginnen. Zuerst klären, wie die Crew vor dem berechneten Startfenster erreichbar sein könnte und welche Rückwege mit knapper Luft bestehen. Die Ergebnisse für Bestand und Entwurf getrennt festhalten.

## Gesamtplan für Kepler 03

| Phase | Ergebnis | Stand |
| --- | --- | --- |
| 1. Bestandsaufnahme | Spielbare Inhalte, Medien, Technik, Prüfstand und Entwürfe voneinander abgrenzen | Abgeschlossen |
| 2. Rätsellogik und Abhängigkeiten | Pflichtwege, Alternativen, Ressourcen, Rückwege und Sackgassen prüfen | Als Nächstes |
| 3. Dramaturgie und Dialoge | Figurenwissen, Hinweise, Entscheidungen und Schluss auf den gewählten Rätselweg abstimmen | Offen |
| 4. Grafiken und Animationen | Bestehende und fehlende Ansichten, Zustandsbilder, Bewegung und Ton je Szene zuordnen | Offen |
| 5. Technische Umsetzung | Abgestimmte Änderungen in spielbaren Abschnitten umsetzen, Spielstände berücksichtigen | Offen |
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
