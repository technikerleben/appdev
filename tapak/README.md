# Tapak – eine Sprache altert

Ein Dorf am Fluss, 43 erfundene Wörter, 2000 Jahre. Leute ziehen fort, in jeder Gegend verschieben sich die Laute nach eigenen Regeln, und am Ende verstehen sich die Nachbarn nicht mehr. Jedes Wort lässt sich bis zum ersten Dorf zurückverfolgen.

Aufruf: `/tapak/`. Kein Build, keine Bibliotheken.

| Datei | Inhalt |
|---|---|
| `js/welt.js` | Orte, Wege, Wörter, Ersatzwörter, Bedeutungen. **Hier kann man am leichtesten eingreifen.** |
| `js/laute.js` | Lautgesetze mit echtem Beispiel, Aussprechbarkeit, Abstand zwischen Wörtern |
| `js/geschichte.js` | rechnet aus einem Startwert die ganze Geschichte aus |
| `js/stimme.js` | kleiner Formantsynthesizer (Web Audio), jedes Dorf mit eigener Stimme |
| `js/karte.js` | zeichnet das Land |
| `js/app.js` | Oberfläche |

## Was simuliert wird

- **Lautgesetze** gelten in einem Dorf ausnahmslos für alle Wörter. Sie können zu Nachbarn überspringen, aber nicht jede Gegend nimmt jede Mode an.
- **Unfälle:** Fallen zwei Wörter zusammen oder bleibt kaum noch etwas übrig, bildet das Dorf ein neues Wort (Vogel = Wind-Lied) oder leiht eins beim Nachbarn. Oft bleibt es auch einfach dabei.
- **Ortsnamen** machen den Lautwandel mit, werden aber nie ersetzt. So überleben alte Wörter in ihnen.
- **Neue Dinge** (Meer, Salz, Eisen, Glocke, Schrift) bekommen an einem Ort einen Namen, der dann wandert.
- **Verstehen:** Ein Wort gilt als verstanden, wenn sein Klang nah genug am eigenen liegt.

## Was vereinfacht ist

Betont wird immer die erste Silbe, es gibt keine Grammatik und keine langen Vokale. Die erste Welt (Startwert 1001) hat sechs vorgegebene Lautgesetze (`VORGABEN`), damit aus *tapak* in den Bergen *tapach* und an der Küste *tava* und *tau* wird. Alles andere ist Zufall. Wer an Wörtern oder Gesetzen dreht, bekommt auch in der ersten Welt eine andere Geschichte.

Adresse: `#welt=1001&jahr=1200&wort=fluss` führt direkt an eine Stelle.

Tests: `npm test` im Hauptordner. Schriften: Gentium Plus und Schibsted Grotesk (beide OFL).
