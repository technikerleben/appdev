// ---------------------------------------------------------------------------
// Hier kommen später echte Bilder hinein. Solange ein Eintrag fehlt, zeichnet
// gebaeude.js das Haus aus Code. Ein Eintrag genügt, sonst muss nichts geändert
// werden. Die Bilder liegen in inseln/bilder/, PNG mit Transparenz.
//
//   fischerei: { datei: 'bilder/fischerei.png', breite: 34 },
//
// breite = Breite in Szenenpixeln (ein Bauplatz ist 34 breit). Das Bild steht
// mittig auf dem Boden. Schlüssel: kontor, haus1, haus2, fischerei, holzfaeller,
// steinbruch, schaeferei, kornfeld, baeckerei, lager, leuchtturm, schiff.
// ---------------------------------------------------------------------------
export const BILDER = {};

const geladen = {};
for (const [k, b] of Object.entries(BILDER)) {
  const img = new Image();
  img.onload = () => { geladen[k] = img; };
  img.src = b.datei;
}
export function bild(ctx, k, x, y) {
  const img = geladen[k];
  if (!img) return false;
  const w = BILDER[k].breite, h = (img.height / img.width) * w;
  ctx.drawImage(img, Math.round(x - w / 2), Math.round(y - h), w, Math.round(h));
  return true;
}
