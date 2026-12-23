// Bildkoordinaten, Ausgänge und interaktive Objekte auf der Bühne.
import { options } from './options.js';
import { S, SCHILDER } from './state.js';
export function createScenes(pultWidgets) {
  return {
    bauwagen: {
      bg: 'bg_pult',
      rects: [
        ['tuer', 0, 30, 165, 760],
        ['uhr', 218, 91, 168, 185],
        ['metall', 621, 106, 208, 106],
        ['regal', 831, 94, 226, 122],
        ['deckenlampe', 740, 0, 175, 63],
        ['steuerpult', 348, 341, 866, 470],
        ['fenster', 1208, 4, 464, 522],
        ['fensterbank', 1235, 526, 437, 142],
        ['heizung', 178, 556, 174, 245],
        ['polaroid_hs', 200, 486, 126, 82, () => !S.f.polaroid],
        ['haken', 229, 303, 125, 65],
      ],
      exits: [{ go: 'lager', label: 'Nach draußen', dir: '◀' }],
      sprites: () => [
        !S.f.lampe && { hs: 'lampe_hs', img: 'item_taschenlampe', x: 1335, y: 546, w: 125, emoji: '🔦' },
        !S.f.fernglas && { hs: 'fernglas_hs', img: 'item_fernglas', x: 1445, y: 556, w: 112, emoji: '🔭' },
        !S.f.zettel && {
          hs: 'zettel_hs',
          img: 'zettel',
          x: 268,
          y: 392,
          w: 110,
          emoji: '📜',
          top: true,
          cls: 'tilt paper',
        },
        !S.f.korken && { hs: 'korken_hs', img: 'item_korken', x: 1095, y: 198, w: 59, cls: 'cork', emoji: '🍾' },
        !S.f.kalender && {
          hs: 'kalender_hs',
          img: 'item_kalender',
          x: 96,
          y: 612,
          w: 96,
          emoji: '📅',
          top: true,
          cls: 'tuerwinkel',
        }, // hängt an der Tür
        !S.f.polaroid && {
          hs: 'polaroid_hs',
          img: 'polaroid',
          x: 268,
          y: 597,
          w: 78,
          emoji: '📸',
          cls: 'tilt3 tucktop',
        }, // klemmt hinter dem Heizofen, nur die Ecke guckt oben raus
      ],
    },
    pult: {
      bg: 'bg_pult_nah',
      back: 'bauwagen',
      rects: [
        ['fach', 209, 356, 368, 168],
        ['schloss', 1157, 373, 94, 125],
        ['knopf', 1304, 540, 184, 197],
        ['pultfenster', 1490, 0, 182, 380],
      ],
      sprites: () => [
        S.f.ok_sicherung && { hs: 'fach', img: 'sicherung_eingesetzt', x: 403, y: 478, w: 262, emoji: '🔌' }, // waagerecht zwischen den Klemmen
        S.f.ok_schluessel && {
          hs: 'schloss',
          img: 'schluessel_steckt',
          x: 1203,
          y: 386,
          w: 48,
          emoji: '🗝️',
          top: true,
        }, // steckt im Schloss, der Stern hängt herunter
      ],
      widgets: pultWidgets,
    },
    fernglas: {
      bg: 'bg_feld_fernglas',
      back: 'bauwagen',
      bgAlt: () => (S.f.pkGesehen ? null : 'bg_feld_fernglas_muetze'), // mit Wichtelmütze, bis der Wichtel weggerannt ist
      rects: [
        ['himmel', 300, 20, 1100, 200],
        ['blume', 255, 257, 239, 478],
        ['mond', 567, 257, 203, 478],
        ['herz', 871, 257, 220, 478],
        ['stern', 1174, 257, 221, 478],
        ['muetze', 1425, 400, 105, 150, () => !S.f.pkGesehen],
      ],
      sprites: () => [],
      widgets: () =>
        SCHILDER.map((l, i) => {
          const d = document.createElement('div');
          d.className = 'schild';
          d.textContent = l;
          d.style.left = [368, 676, 982, 1289][i] + 'px';
          d.style.top = '671px';
          return d;
        }),
    },
    schuppen: {
      bg: 'bg_schuppen',
      bgAlt: () => (S.f.licht ? 'bg_schuppen_hell' : null),
      rects: [
        ['werkzeug', 75, 146, 243, 292],
        ['regal_s', 318, 37, 426, 435],
        ['kabel', 819, 129, 318, 268],
        ['fenster_s', 1162, 62, 351, 368],
        ['gartengeraet', 1262, 204, 385, 550],
        ['werkbank', 0, 489, 644, 320],
        ['kiste', 711, 452, 451, 304],
      ],
      exits: [{ go: 'lager', label: 'Zum Wald', dir: '▶' }],
      sprites: () => [
        !S.f.luftschlange && { hs: 'luftschlange_hs', img: 'item_luftschlange', x: 340, y: 539, w: 156, emoji: '🎏' },
        !S.f.zange && { hs: 'zange_hs', img: 'item_zange', x: 1214, y: 436, w: 64, emoji: '🥢', top: true }, // hängt an der Wand neben der Kiste
        !S.f.wachs && { hs: 'wachs_hs', img: 'item_wachsgiessen', x: 140, y: 537, w: 106, emoji: '🕯️' },
        S.f.katzeRennt && { hs: 'kater', img: 'brummel_erschrocken', x: 937, y: 470, w: 268, emoji: '🐈', cls: 'run' },
        !S.f.katzeWeg &&
          !S.f.katzeRennt && {
            hs: 'kater',
            id: 'kater',
            img: 'brummel_schlafend',
            x: 937,
            y: 474,
            w: 268,
            cls: 'sleep',
            emoji: '🐈',
          },
        S.f.katzeWeg &&
          !S.f.sicherung && {
            hs: 'sicherung_hs',
            id: 'sicherung_hs',
            img: 'sicherung_eingesetzt',
            x: 937,
            y: 478,
            w: 170,
            emoji: '🔌',
          }, // liegt flach auf der Kiste
      ],
    },
    lager: {
      bg: 'bg_lager',
      snow: true,
      dim: true, // Figuren und Sachen etwas abdunkeln, passend zur Nacht
      rects: [
        ['tanne', 0, 0, 940, 250],
        ['lichter', 470, 40, 820, 280],
        ['dorf', 1200, 270, 440, 230],
        ['berge', 752, 350, 440, 80],
        ['hoehle', 267, 254, 430, 440],
        ['stumpf', 930, 537, 360, 210],
      ],
      exits: [
        { go: 'schuppen', label: 'Zum Schuppen', dir: '◀' },
        { go: 'bauwagen', label: 'Zum Bauwagen', dir: '▶' },
      ],
      sprites: () => [
        options.extras && { hs: 'nascher', img: 'wichtelin_keks', x: 147, y: 596, w: 173, emoji: '🍪' },
        !S.f.hut && { hs: 'hut_hs', img: 'item_partyhut', x: 1040, y: 580, w: 68, emoji: '🥳' },
        !S.f.konfetti && { hs: 'konfetti_hs', img: 'item_konfetti', x: 1160, y: 580, w: 105, emoji: '🎊' }, // Tüte liegt mittig, die Konfetti bleiben auf dem Stumpf
        S.f.hoehleHell &&
          !S.f.wimmelbild && {
            hs: 'wimmel_hs',
            id: 'wimmel_hs',
            img: 'wimmelbild',
            x: 477,
            y: 617,
            w: 142,
            emoji: '🍀',
            cls: 'tilt',
          },
        S.f.pkGesehen &&
          !S.f.pkSchluessel && {
            hs: 'pk',
            id: 'pk',
            img: ['pumpernickel_' + (S.pkFace || 'neutral'), 'pumpernickel_neutral'],
            x: 735,
            y: 772,
            h: 250,
            emoji: '🧝',
          },
      ],
    },
  };
}
