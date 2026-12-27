// Malt alle Pixelbilder nach inseln/bilder/, zwei Bildpixel je Szenenpixel.
// Aufruf: node inseln/werkzeug/male.mjs            alles
//         node inseln/werkzeug/male.mjs karte      nur ein Teil: gebaeude, schiffe, inseln, karte, waren
// Wer ein Bild von Hand weitermalt, nimmt es im jeweiligen Teil aus der Liste „alle“, sonst wird es überschrieben.
const TEILE = ['gebaeude', 'schiffe', 'inseln', 'karte', 'waren'], wahl = process.argv.slice(2);
for (const t of wahl.length ? wahl : TEILE) { if (!TEILE.includes(t)) throw new Error(`${t} gibt es nicht. Zur Wahl: ${TEILE.join(', ')}`); (await import(`./${t}.mjs`)).alle.forEach((male) => male()); }
