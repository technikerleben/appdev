// Warenzeichen als kleine Pixelbilder
import { leinwand } from './stift.js';
import { hat } from './bilder.js';
const F = { k: '#2a1c14', b: '#7a4a26', h: '#b9793f', l: '#e0b070', s: '#8f959b', w: '#f4efe2', g: '#e3b23c', d: '#b07d1e', f: '#5b8fa8', a: '#9cc4d2', r: '#c4532f', t: '#d8d3c6' };
const Z = {
  fisch: ['............', '............', '....kkkk....', '..kkaaafk.kk', '.kaaaaaffkfk', 'kakaaaaffffk', 'kaaaaaaffffk', '.kwwaaaffkfk', '..kkwwafk.kk', '....kkkk....', '............', '............'],
  holz: ['............', '............', '...kkkk.....', '..kllhbkkkk.', '..klhlbbbbbk', '..kllhbbbbbk', '.kkkkkkkkkkk', 'kllhbkllhbbk', 'klhlbklhlbbk', 'kllhbkllhbbk', '.kkkk.kkkkk.', '............'],
  stein: ['............', '............', '....kkkkk...', '...kwwwtsk..', '..kwwwttssk.', '..kwtttsssk.', '.kkkkkkkkkkk', 'kwwtskwwttsk', 'kwttskwtttsk', 'kttsskttsssk', '.kkkk.kkkkk.', '............'],
  korn: ['............', '..kk..kk....', '.kggkkggkkk.', '.kgdkkgdkggk', '..kggkggkgdk', '..kgdkgdggk.', '...kgkgkgk..', '...kkgggkk..', '...krrrrrk..', '....kgdgk...', '...kgkgkdk..', '....k.k.k...'],
  brot: ['............', '............', '...kkkkkk...', '.kkhlhhlhkk.', 'khhllhllhhhk', 'khhhlhhlhhbk', 'khhhhhhhhhbk', 'kbhhhhhhhbbk', '.kbbbbbbbbk.', '..kkkkkkkk..', '............', '............'],
  wolle: ['............', '....kkkk....', '..kkwwwwkk..', '.kwwtwwtwwk.', '.kwtwwtwwtk.', 'kwwwtwwtwwtk', 'kwtwwtwwtwtk', 'kwwtwwtwwttk', '.kwwtwwtwtk.', '.kttwwtwttk.', '..kkttttkk..', '....kkkk....'],
  schuessel: ['............', '............', '............', '............', '.kkkkkkkkkk.', 'kttttttttttk', 'kbkkkkkkkkbk', '.khbbbbbbbk.', '.khhbbbbbbk.', '..khhbbbbk..', '...kkkkkk...', '............'],
  froh: ['............', '...kkkkkk...', '..kggggggk..', '.kggggggggk.', '.kgkggggkgk.', '.kggggggggk.', '.kgkggggkgk.', '.kggkkkkggk.', '..kggggggk..', '...kkkkkk...', '............', '............'],
  maessig: ['............', '...kkkkkk...', '..kllllllk..', '.kllllllllk.', '.klkllllklk.', '.kllllllllk.', '.kllllllllk.', '.kllkkkkllk.', '..kllllllk..', '...kkkkkk...', '............', '............'],
  traurig: ['............', '...kkkkkk...', '..kaaaaaak..', '.kaaaaaaaak.', '.kakaaaakak.', '.kaaaaaaaak.', '.kaakkkkaak.', '.kakaaaakak.', '..kaaaaaak..', '...kkkkkk...', '............', '............'],
  still: ['............', '.kkkkkkkkkk.', '.krrrrrrrrk.', '.krrrrrrrrk.', '.krwwrrwwrk.', '.krwwrrwwrk.', '.krwwrrwwrk.', '.krwwrrwwrk.', '.krrrrrrrrk.', '.krrrrrrrrk.', '.kkkkkkkkkk.', '............'],
  leute: ['............', '....kkkk....', '...kllllk...', '...klklkk...', '...kllllk...', '....kkkk....', '..kkffffkk..', '.kffffffffk.', '.kffffffffk.', '.kffkffkffk.', '.kkkkkkkkkk.', '............'],
};
export const URL_VON = {}, BILD_VON = {};
for (const [k, zeilen] of Object.entries(Z)) {
  const c = leinwand(12, 12), x = c.getContext('2d');
  zeilen.forEach((z, j) => [...z].forEach((p, i) => { if (F[p]) { x.fillStyle = F[p]; x.fillRect(i, j, 1, 1); } }));
  URL_VON[k] = c.toDataURL(); BILD_VON[k] = c;
}
export function uebernehme() { // gemalte Warenzeichen aus bilder.js (Schlüssel ware-…) ersetzen die eingebauten
  for (const k of Object.keys(Z)) { const B = hat('ware-' + k); if (B) { BILD_VON[k] = B.jz[1]; URL_VON[k] = B.jz[1].toDataURL(); } }
}
export const zeichen = (k, gr = 24) => `<img class="z" src="${URL_VON[k]}" alt="" width="${gr}" height="${gr}">`;
