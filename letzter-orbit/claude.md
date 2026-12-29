# Kepler 03 – Arbeitsplan für Claude und Codex

Diese Datei ist der gemeinsame Arbeitsplan für `appdev/letzter-orbit`. Lies vor dem Einstieg die Übergabe und gleiche sie mit dem aktuellen Branch ab. Halte jeden neuen Workflow-Plan hier fest. Aktualisiere die Übergabe, wenn sich der Plan ändert oder du die Arbeit abgibst. Übernimm zwischenzeitliche Änderungen des anderen Systems.

## Übergabe · 29.12.2026 · Codex

- **Abgeschlossen** – Gemeinsamen Workflow für Kapitel I bis IV dokumentiert. Das Spiel blieb unverändert.
- **Stand** – Laut [Umsetzungsstand im Review](review.md#stand-der-umsetzung) sind alle fünf priorisierten Befunde umgesetzt. Die früheren Bewertungen im Review beziehen sich auf die Fassung davor.
- **Geprüft** – Dokumentation und Testpfade mit dem Repository abgeglichen. In dieser Runde gab es keinen neuen Spieldurchlauf.
- **Offen** – Tests auf echten Geräten und ein erster Durchlauf ohne Lösungswissen. Ob der Sauerstoffverbrauch steigen soll, bleibt bis zum Spieltest offen.
- **Nächster Vorschlag** – Am Wracksteg mit einem separaten Testspielstand beide Wege mit und ohne Tipps ausprobieren. Nach dem Öffnen des Ventils umkehren und neu laden. Prüfen, ob die Leitung offen bleibt, die Reserve lesbar ist und die Rückkehr gelingt. Siehe [manuelle Prüfungen](review.md#noch-manuell-zu-prüfen).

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

## Vorlage für den nächsten Auftrag

Ersetze die Übergabe oben durch den aktuellen Stand. Übernimm offene Punkte, die weiterhin gelten.

- **Datum, System und Branch** –
- **Ziel und Abnahmekriterium** –
- **Geplante Schritte in Reihenfolge** –
- **Erledigt und betroffene Dateien** –
- **Entscheidungen und Gründe** –
- **Geprüft und Ergebnis** –
- **Offen und nächster Schritt** –
