// Kleiner PNG-Leser und -Schreiber ohne Bibliotheken (8 Bit, RGBA oder Palette, ohne Interlace)
import { deflateSync, inflateSync } from 'node:zlib';
const TAB = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = TAB[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function stueck(art, daten) {
  const k = Buffer.concat([Buffer.from(art, 'latin1'), daten]), l = Buffer.alloc(4), c = Buffer.alloc(4);
  l.writeUInt32BE(daten.length); c.writeUInt32BE(crc(k)); return Buffer.concat([l, k, c]);
}
export function schreibe(w, h, px) { // px: Uint8Array RGBA
  const kopf = Buffer.alloc(13); kopf.writeUInt32BE(w, 0); kopf.writeUInt32BE(h, 4); kopf[8] = 8; kopf[9] = 6;
  const roh = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(px.buffer, px.byteOffset + y * w * 4, w * 4).copy(roh, y * (w * 4 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), stueck('IHDR', kopf), stueck('IDAT', deflateSync(roh, { level: 9 })), stueck('IEND', Buffer.alloc(0))]);
}
export function lies(b) {
  let p = 8, w, h, typ, palette, alpha = []; const teile = [];
  while (p < b.length) {
    const n = b.readUInt32BE(p), art = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); p += n + 12;
    if (art === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); typ = d[9]; if (d[8] !== 8 || ![2, 3, 6].includes(typ) || d[12]) throw new Error('Nur 8-Bit-PNG ohne Interlace'); }
    if (art === 'PLTE') palette = d; if (art === 'tRNS') alpha = d; if (art === 'IDAT') teile.push(d);
  }
  const n = { 2: 3, 3: 1, 6: 4 }[typ], roh = inflateSync(Buffer.concat(teile)), z = w * n, bild = new Uint8Array(z * h), px = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const f = roh[y * (z + 1)];
    for (let x = 0; x < z; x++) {
      const a = x >= n ? bild[y * z + x - n] : 0, o = y ? bild[(y - 1) * z + x] : 0, c = x >= n && y ? bild[(y - 1) * z + x - n] : 0, q = a + o - c;
      const pa = Math.abs(q - a), pb = Math.abs(q - o), pc = Math.abs(q - c);
      bild[y * z + x] = roh[y * (z + 1) + 1 + x] + [0, a, o, (a + o) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? o : c][f];
    }
  }
  for (let i = 0; i < w * h; i++) {
    if (typ === 3) { const k = bild[i]; px.set([palette[k * 3], palette[k * 3 + 1], palette[k * 3 + 2], alpha[k] ?? 255], i * 4); }
    else px.set([bild[i * n], bild[i * n + 1], bild[i * n + 2], n === 4 ? bild[i * n + 3] : 255], i * 4);
  }
  return { w, h, px };
}
