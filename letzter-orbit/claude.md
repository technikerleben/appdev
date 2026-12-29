# Kepler 03 – Arbeitsplan für Claude und Codex

Diese Datei ist der gemeinsame Arbeitsplan für `appdev/letzter-orbit`. Lies vor dem Einstieg die Übergabe und gleiche sie mit dem aktuellen Branch ab. Halte jeden neuen Workflow-Plan hier fest. Aktualisiere die Übergabe, wenn sich der Plan ändert oder du die Arbeit abgibst. Übernimm zwischenzeitliche Änderungen des anderen Systems.

## Übergabe · 29.12.2026 · Codex

**Phase 3 von 8 abgeschlossen.** Das [Drehbuch „Ein Flug reicht“](dramaturgie.md) baut auf der [Bestandsaufnahme](bestandsaufnahme.md) und dem [Rätselentwurf](raetsellogik.md) auf. Ausgangspunkt war `main` bei `01b05cd`. Spiel, Medien und Spielstände blieben unverändert. Der Wracksteg-Branch bleibt separat.

- **Dialoge** – 51 Szenen vom Absturz bis zum Fangrahmen. Fünf Fassungen des ersten Technikgesprächs berücksichtigen, was der Sanitäter schon gesehen hat. Der Durchgang mit `floskelfrei` kürzt Erklärungen und erhält Ennas „Gut“, Jonas Rückfragen und den Beamer aus dem Grundkurs.
- **Regieentscheidungen im Entwurf** – Enna bemerkt die Berührung am kleinen Zeh. Im Aufstieg beobachtet Jona bei Weg A die Striche im Heckspiegel, Enna bei Weg B den Druck. Die Außenkamera bleibt frei wählbar. Das Sternenpaar aus dem Peilglas hilft beim Anflug. Die zwei Riegel der Luke lassen sich einzeln ablesen.
- **Geprüft** – Die [Leseprobe](planung/phase-3-leseprobe.cjs) prüft 2.000 Szenenfolgen aus fünf Wissensständen, zwei Reparaturen, fünf Kameravarianten, zwei Zugängen, fünf Kursständen und je zwei Reihenfolgen für Gespräche und Abschlusskontrollen. Alle 51 Szenen sind vertreten. Die 28 [Hinweispaare](dramaturgie.md#ari-auf-nachfrage) verweisen auf vorhandene Szenen. Zwei Beispielfolgen stehen im [Leseschlüssel](dramaturgie.md#eine-folge-am-stück-lesen). Die Prüfung erfasst die Reihenfolge und ausgewählte Textbedingungen. Sie simuliert weder freie Unterbrechungen noch das Spiel.
- **Weiter gültig** – Das [Prüfmodell](planung/phase-2-pruefen.cjs) lief erneut durch. [Ergebnisse und Grenzen](raetsellogik.md#prüfergebnisse) gelten weiter. Vor der Umsetzung die Rückwegreserve bis 03, die Luftkosten von 64 % direkt oder 76 % mit Ventil bei 12 % Ventilkosten, die drei Bergungsteile und die Ablösung der alten Mast-, Verteiler- und Tankaufgabe klären.
- **Nächster Schritt** – Phase 4 mit den [Bildaufgaben je Szene](dramaturgie.md#offene-bildaufgaben-für-phase-4) beginnen. Erst vorhandene Ansichten und Tonquellen zuordnen. Dann festhalten, wo ein Ausschnitt oder eine bewegliche Ebene reicht und welche Motive neu entstehen müssen. Beim Tor, der Untersuchung und beiden Warnzeichen zuerst die Lesbarkeit auf dem Smartphone prüfen.
- **Später im Spiel prüfen** – Speichern und Wiederaufnahme mitten im Gespräch, beide Tippmodi, Originalintro, Sprachausgabe, echte Geräte und Erstspiel ohne Lösungswissen. Siehe [manuelle Prüfliste](review.md#noch-manuell-zu-prüfen).

## Gesamtplan für Kepler 03

| Phase | Ergebnis | Stand |
| --- | --- | --- |
| 1. Bestandsaufnahme | Spielbare Inhalte, Medien, Technik, Prüfstand und Entwürfe voneinander abgrenzen | Abgeschlossen |
| 2. Rätsellogik und Abhängigkeiten | Pflichtwege, Alternativen, Ressourcen, Rückwege und Sackgassen prüfen | Abgeschlossen |
| 3. Dramaturgie und Dialoge | Figurenwissen, Hinweise, Entscheidungen und Schluss auf den gewählten Rätselweg abstimmen | Abgeschlossen |
| 4. Grafiken und Animationen | Bestehende und fehlende Ansichten, Zustandsbilder, Bewegung und Ton je Szene zuordnen | Als Nächstes |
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
| Rätselentwurf, unabhängig vom Spiel | `node planung/phase-2-pruefen.cjs` |
| Drehbuch, unabhängig vom Spiel | `node planung/phase-3-leseprobe.cjs` |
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
