// Was passiert, wenn die Kommissarin etwas ansieht, nimmt, benutzt oder verbindet.
import { offen, hat, vollstaendig } from './logik.js';

const nur = t => ({ ansehen: (S, z) => z.ich(t) });
const mitfahren = (S, z) => z.ton('aufzug').ich('Für einen Brief reicht es. Für eine Kommissarin müsste ich mindestens zwei Wochen auf Pudding verzichten.');
const tuer = (r, zu) => ({ benutzen: (S, z) => offen(S, r) ? z.geh(r) : zu(S, z.bemerke(r)) });
const eis = (id, t) => ({ ansehen: (S, z) => z.ich(t), nehmen: (S, z) => S.f.laborprobe?.includes(id) || hat(S, id) ? z.ich('Von diesem Eis habe ich schon eine Probe.') : z.nimm(id).ich('Ein Splitter Eis für den Beweisbeutel.') });

export const GAG = {
  katze: ['Mao', 'Bakunin', 'Frau Doktor', 'Räucherstäbchen', 'Jimi', 'Der Vermieter', 'Müsli'],
};

export const AKTION = {
  // Flur
  kork: { ansehen(S, z) {
    if (S.f.kork) return z.ich('Er liegt noch genauso da. Kein Puls, und trotzdem rosige Wangen.');
    S.f.kork = true;
    z.ich('Valentin Kork, Hausmeister. Kein Puls, kein Atem. Aber auch keine Blässe. Als hätte jemand auf Pause gedrückt.')
      .sag('', 'Beule am Hinterkopf. Die Haare sind nass. In der Hand hält er seinen Hausplan.', true)
      .ich('Den Plan nehme ich. Er zeigt nur Räume, die ich schon kenne. Den Rest muss ich selbst finden.');
  } },
  pfuetze: { ansehen: (S, z) => { S.f.pfuetze = true; z.ich('Eine Pfütze ohne Glas, ohne Eimer, ohne undichtes Rohr. Darin schwimmt ein langes, drahtiges Haar.'); },
    nehmen: (S, z) => { S.f.pfuetze = true; z.ich('Beweisbeutel sind für Flüssigkeiten ungeeignet. Mein Dienstwagen riecht heute noch nach dem letzten Versuch. Ich brauche ein Glas.'); } },
  kuckuck: { ansehen: (S, z) => z.ton('kuckuck').sag('kuckuck', 'Ich komme nur zur vollen Stunde raus. Ich habe nichts gesehen. Schreiben Sie das auf.'), tipp: (S, z) => z.zeig('tipps') },
  aufzug: {
    ansehen: (S, z) => z.ton('aufzug').sag('', 'Ein alter Speiseaufzug. Der Schacht riecht nach Vanille. Auf dem Brett liegen Kaffeekrümel und ein Splitter Goldpapier.', true)
      .ich('Merkwürdig. Das Haus hat doch gar nicht so viele Stockwerke, wie dieses Seil lang ist.'),
    benutzen: mitfahren,
  },
  durchreiche: {
    ansehen(S, z) {
      const kueche = S.raum === 'kueche';
      z.ton('aufzug').sag('', kueche
        ? 'Hinter der Durchreiche führt ein Seil nach oben und unten. Auf dem Brett liegt ein winziger Schnipsel Goldpapier.'
        : 'Ein alter Speiseaufzug. Auf dem Brett liegen Kaffeekrümel. Es riecht nach Vanille.', true);
      const neu = !S.f['durchreiche_' + S.raum];
      S.f['durchreiche_' + S.raum] = true;
      if (neu && S.f.durchreiche_kueche && S.f.durchreiche_herren)
        z.sag('jetzt', 'Derselbe Kupfergriff, dieselbe Kerbe. Der Aufzug fährt von 1893 nach 1958. Und zurück.', true);
    },
    benutzen: mitfahren,
  },
  standuhr: { ansehen(S, z) {
    S.f.standuhr = true;
    if (vollstaendig(S)) return z.zeig('abschluss');
    if (S.f.uhr) return z.ich('Sie tickt, aber sie schlägt noch nicht. In meinem Notizbuch sind noch Fragen offen.');
    const fehlt = [!S.f.u_zeiger && 'der Zeiger', !S.f.u_pendel && 'das Pendel', !S.f.u_schluessel && 'der Aufziehschlüssel'].filter(Boolean);
    z.ich(`Eine Standuhr mit dreizehn Ziffern. Es ${fehlt.length > 1 ? 'fehlen' : 'fehlt'} ${fehlt.slice(0, -1).join(', ')}${fehlt.length > 1 ? ' und ' : ''}${fehlt.at(-1)}.`);
  } },
  t_kueche: tuer('kueche'), t_herren: tuer('herren'), t_wohn: tuer('wohn'),
  t_musik: tuer('musik', (S, z) => { S.f.klingel = true; z.ich('Eingraviert ist eine kleine Spieluhr. Daneben hängen fünf Klingelzüge.').zeig('klingel'); }),
  t_kind: tuer('kind', (S, z) => { S.f.parole = true; z.sag('nils', 'Parole? Ohne Parole kommt hier keiner rein! Der Hinweis liegt unter der Tür.').zeig('parole'); }),
  tapete: { benutzen(S, z) {
    if (offen(S, 'draussen')) return z.geh('draussen');
    if (S.f.tapete) return z.ich('Eine Tür mit Eisblumen. Ohne Klinke kommt hier niemand hinein. Oder heraus.');
    if (S.f.bauplan) return z.zeig('tapete');
    S.f.zug = true;
    z.ich('Hier zieht es eiskalt aus der Wand. Aber ich klopfe doch nicht auf Verdacht das ganze Haus ab. Es müsste einen Plan geben.');
  } },
  ahnen: { benutzen(S, z) {
    S.f.ahnen = true; z.bemerke('labor');
    if (offen(S, 'labor')) return z.ich('Leopold, Charlotte, Horst mit Gerda, Uwe, Nils. Und ein leerer Rahmen für jemanden, der noch nicht geboren ist.');
    if (!S.fotos.length) return z.ich('Sechs leere Bilderrahmen in einer Reihe. Am ersten klebt ein Schildchen: „Anfang“.');
    z.zeig('ahnen');
  } },
  t_labor: tuer('labor', (S, z) => { S.f.ahnen = true; z.sag('', 'Kein Griff, kein Schloss. Eine Anzeige blinkt: „FAMILIE UNVOLLSTÄNDIG“. Daneben hängen sechs leere Rahmen.'); }),
  t_kammer: tuer('kammer', (S, z) => { S.f.kammer = true; z.zeig('kammer'); }),

  // Küche 1958
  gerda: { ansehen: (S, z) => z.ich('Frisur wie betoniert, Lächeln auch.').sag('', 'Gerda trägt eine Goldmark von 1893 um den Hals. Sie sieht aus wie frisch geprägt.', true), reden: (S, z) => z.zeig('gespraech', 'gerda') },
  herd: { ansehen: (S, z) => z.sag('', 'Kartoffeln in kochendem Wasser. Sie sind roh. Laut Küchenuhr kochen sie seit fünf Stunden.', true),
    nehmen: (S, z) => hat(S, 'kartoffel') ? z.ich('Eine rohe Kartoffel genügt mir.') : z.nimm('kartoffel').sag('gerda', 'Nur zu! Es sind gleich wieder so viele drin wie vorher. Komisch, nicht?') },
  haken: { ansehen: (S, z) => S.f.handschuh ? z.ich('Jetzt hängen wieder zwei da. Einer davon tropft.') : z.sag('', 'Zwei Haken für Topfhandschuhe. An einem hängt ein roter. Der andere ist leer.', true) },
  muehle: { ansehen: (S, z) => z.ich('Eine Kaffeemühle mit einer verschnörkelten Kurbel. Die Kurbel ist nur aufgesteckt.'),
    nehmen: (S, z) => S.f.kurbel ? z.ich('Die Mühle ohne Kurbel nützt mir nichts.') : (S.f.kurbel = true, z.nimm('kurbel').sag('gerda', 'Nehmen Sie die Kurbel ruhig mit. Gemahlen wird erst morgen wieder.')) },
  pudding: { ansehen: (S, z) => z.ich('Vanillepudding. Auf der Packung: „Mit Detektivscheibe für schlaue Kinder!“'),
    nehmen: (S, z) => hat(S, 'scheibe') || offen(S, 'kind') ? z.ich('Die Scheibe habe ich. Den Pudding lasse ich hier.') : z.nimm('scheibe').ich('Eine Drehscheibe mit zwei Alphabeten. Genau meine Altersklasse.') },
  glas: { ansehen: (S, z) => z.ich('Ein ausgespültes Puddingglas. Blitzblank.'),
    nehmen: (S, z) => S.f.glas ? z.ich('Eins reicht.') : (S.f.glas = true, z.nimm('glas').ich('Das hält dicht, anders als meine Beweisbeutel.')) },
  kuehl: eis('eis_k', 'Ein sehr kleiner Kühlschrank. Für eine Sonntagstorte wäre hier kein Platz.'),
  kalender: { ansehen: (S, z) => z.sag('', 'Abreißkalender: Sonntag, 14. September 1958. Das Blatt darunter lässt sich nicht umblättern.', true) },
  zettel: { ansehen: (S, z) => { S.f.zettel = true; z.sag('', 'Gerdas Einkaufszettel: „Milch, Mehl, Mut“. Das große M sieht aus wie ein Kleiderbügel.', true); } },
  hochzeit: { ansehen: (S, z) => z.sag('', 'Hochzeitsfoto, 1950. „Horst & Gerda“. Auf der Rückseite: „Horstchen, dass ich das noch erlebe! Deine Mutter Charlotte.“', true),
    nehmen: (S, z) => S.fotos.includes('horst') ? z.ich('Habe ich schon fotografiert.') : z.foto('horst').sag('gerda', 'Machen Sie sich ruhig einen Abzug. Mein Horst kommt ja gleich.') },

  // Herrenzimmer 1893
  leopold: { ansehen: (S, z) => z.ich('Backenbart, Monokel, Bauch. Er trägt nichts, was nicht ins Jahr 1893 passt.'), reden: (S, z) => z.zeig('gespraech', 'leopold') },
  spieluhr: { ansehen: (S, z) => { S.f.spieluhr = true; S.f.kurbel_drin ? z.ich('Die Kurbel sitzt. Dann hören wir uns das an.').zeig('spieluhr') : z.ich('Eine Spieluhr mit fünf Metallstiften. Wo die Kurbel hingehört, ist nur ein Loch.'); } },
  bauplan: { ansehen: (S, z) => { S.f.bauplan = true; z.zeig('bauplan'); } },
  kamin: { ansehen: (S, z) => { S.f.kaminziffern = true; if (offen(S, 'kammer') || hat(S, 'skizze_u')) return z.ich('Die untere Hälfte habe ich abgezeichnet. Der Rest steckt hinter dem Sims.'); z.nimm('skizze_u').ich('Im Kamin steckt ein uralter Findling. Unter dem Sims schauen die unteren Hälften von eingeritzten Zeichen hervor. Ich zeichne sie ab.'); } },
  eisschrank: eis('eis_h', 'Ein Eisschrank mit einem echten Block darin. Der Eismann muss gerade erst da gewesen sein.'),
  post: { ansehen: (S, z) => z.ich('Ein Stapel Briefe und ein auffällig langer Brieföffner. Er sieht aus wie ein Uhrzeiger.'),
    nehmen: (S, z) => S.f.zeiger ? z.ich('Den Brieföffner habe ich schon.') : (S.f.zeiger = true, z.nimm('zeiger').sag('leopold', 'Mein Brieföffner! Nun gut. Den hat mir ohnehin dieser Uhrmacher Kork aufgeschwatzt.')) },
  visite: { ansehen: (S, z) => z.sag('', 'Leopolds Visitenkarte mit Fotografie. „Fabrikant. Erfinder. Junggeselle.“ Das letzte Wort ist durchgestrichen: „Verlobt!“', true),
    nehmen: (S, z) => S.fotos.includes('leopold') ? z.ich('Eine Karte genügt.') : z.foto('leopold').ich('Eingesteckt.') },

  // Wohnzimmer 1977
  uwe: { ansehen: (S, z) => z.ich('Bart bis zum Brustbein, nasser Zottelmantel. Und Socken mit messerscharfer Bügelfalte.'), reden: (S, z) => z.zeig('gespraech', 'uwe') },
  halter: { ansehen: (S, z) => S.f.klinke ? z.ich('Jetzt steckt das Räucherstäbchen in der Kartoffel. Es riecht nach Patschuli und Mittagessen.') : z.ich('Ein Räucherstäbchen steckt in einer alten Türklinke. An der Klinke sind Eisblumen.'),
    nehmen: (S, z) => S.f.klinke ? z.ich('Die Kartoffel bleibt.') : z.sag('uwe', 'Hey, das ist mein Räucherhalter. Den geb ich nur für was Ehrlicheres her. Was aus der Erde, verstehst du?') },
  muesli: { ansehen: (S, z) => z.ich('Kommunenmüsli. Hafer, und das Grüne ist tatsächlich Heu.'),
    nehmen: (S, z) => hat(S, 'muesli') || S.f.mammut ? z.ich('Eine Portion reicht mir.') : z.nimm('muesli').sag('uwe', 'Nimm, nimm. Eigentum ist eh vorbei.') },
  plattenspieler: { ansehen: (S, z) => S.f.platte_auf && !S.f.lola_alibi ? z.zeig('platte') : z.ich('Ein Plattenspieler mit drei Geschwindigkeiten: 33, 45 und 78. ' + (S.f.platte_auf ? 'Lolas Platte liegt auf.' : 'Es liegt keine Platte auf.')) },
  pass: { ansehen: (S, z) => z.sag('', 'Uwes Ausweis. Geboren 1952. Eltern: Horst und Gerda.', true),
    nehmen: (S, z) => S.fotos.includes('uwe') ? z.ich('Ein Ausweisfoto reicht.') : z.foto('uwe').sag('uwe', 'Kannst du behalten. Ausweise sind was für Spießer.') },
  kleiderleine: { ansehen: (S, z) => z.sag('', 'Sieben Paar Socken, alle gebügelt. In der ganzen Kommune gibt es kein Bügeleisen.', true) },

  // Musikzimmer 1926
  lola: { ansehen: (S, z) => z.ich('Pailletten, Federboa, Zylinder. Eine knallpinke Plastikspange im Haar. Wo hat sie die bloß her?'), reden: (S, z) => z.zeig('gespraech', 'lola') },
  koffer: { ansehen: (S, z) => { S.f.koffer_da = true; S.f.koffer ? z.ich('Gold, ein Reisekleid, eine Kinderzeichnung. Fertig gepackt und nie abgereist.') : z.sag('', 'Ein schlichter Koffer zwischen lauter Zauberkisten. Drei Zahlenräder. Auf dem Anhänger steht „Montag“.', true).zeig('koffer'); } },
  triangel: { ansehen: (S, z) => z.ich('Ein Triangel samt Schlagstab.'), nehmen: (S, z) => S.f.stab ? z.ich('Den Stab habe ich. Das Dreieck darf hängen bleiben.') : (S.f.stab = true, z.nimm('stab').sag('lola', 'Nehmen Sie, Schätzchen. Der Triangelspieler ist in der Pause in mein Verschwindekabinett gestiegen. Seitdem spielen wir ohne.')) },
  fackel: { ansehen: (S, z) => z.ich('Eine Bühnenfackel. „Brennt auf Fingerschnippen“.'), nehmen: (S, z) => S.f.fackel ? z.ich('Eine Fackel ist genug.') : (S.f.fackel = true, z.nimm('fackel').ich('Offenes Feuer in der Manteltasche. Das lasse ich im Bericht weg.')) },
  grammophon: { ansehen: (S, z) => z.sag('', 'Ein Grammophon ohne Nadel. Auf dem Teller liegt eine Probeplatte: „Lola, heute, kurz vor eins“. Am Rand steht: 78 Umdrehungen.', true),
    nehmen: (S, z) => S.f.platte ? z.ich('Die Platte habe ich.') : (S.f.platte = true, z.nimm('platte').ich('Ich brauche nur jemanden, der sie abspielen kann.')) },
  autogramm: { ansehen: (S, z) => z.sag('', 'Autogrammkarte: Lola mit einem kleinen Jungen. „Charlotte, genannt Lola, mit Horstchen. Papa Leopold darf das nie erfahren.“', true),
    nehmen: (S, z) => S.fotos.includes('lola') ? z.ich('Habe ich.') : z.foto('lola').sag('lola', 'Mit Widmung? Für wen? Jetzt? Sofort? Ach so, Sie heißen so.') },
  zauberkasten: nur('Ein Verschwindekabinett. Ich halte vorsichtshalber Abstand.'),

  // Kinderzimmer 1989
  nils: { ansehen: (S, z) => z.ich('Zehn Jahre, Zahnlücke, Hausarrest. Letzteres steht auf einem Schild an der Tür. Von innen.'), reden: (S, z) => z.zeig('gespraech', 'nils') },
  lexikon: { ansehen: (S, z) => { S.f.lexikon = true; z.zeig('lexikon'); } },
  flieger: { ansehen: (S, z) => z.ich('Auf dem Schrank liegt ein Papierflieger. Das Papier ist voller Zahlen.'), nehmen: (S, z) => S.f.fliegerda ? z.ich('Da oben liegt jetzt nur noch Staub.') : (S.f.fliegerda = true, z.nimm('flieger').sag('nils', 'Den hat der Hausmeister verloren. Fliegt super. Man liest bloß nix, sind nur Zahlen.')) },
  klassenfoto: { ansehen: (S, z) => z.sag('', 'Klassenfoto 1989. Nils steht hinten links. Darunter: „Abholung durch: Papa (Uwe)“.', true), nehmen: (S, z) => S.fotos.includes('nils') ? z.ich('Habe ich.') : z.foto('nils').sag('nils', 'Nehmen Sie. Ich hab da eh die Augen zu.') },
  sofortbild: { ansehen: (S, z) => S.f.ilvy_alibi ? z.ich('Nils und Dr. Ilvy beim Bruchrechnen, um ein Uhr. Damit haben beide ein Alibi.') : z.zeig('spiegel') },
  computer: nur('Ein Heimcomputer. Er lädt seit 1987.'),

  // Draußen
  mammut: { ansehen: (S, z) => S.f.mammut ? z.ich('Es kaut. Es wird noch lange kauen.') : z.ich('Ein Mammut. Am Hals trägt es ein Pappschild in Korks Handschrift: „Herbert“. Es sitzt auf einem Ball.'), reden: (S, z) => z.sag('mammut', 'Mmmmpf.').ich('Ich stelle mich vor und zeige meinen Dienstausweis. Er riecht daran.') },
  ball: { ansehen: (S, z) => z.ich('Ein Fußball mit der Aufschrift „NILS“.'), nehmen: (S, z) => S.f.mammut ? (S.f.ball = true, z.nimm('ball').ich('Ziemlich platt. Nils wird ihn aufpumpen müssen.')) : z.ich('Ich nehme niemandem etwas weg, der vier Tonnen wiegt. Herbert müsste freiwillig aufstehen.') },
  findling: { ansehen: (S, z) => { S.f.steinziffern = true; if (offen(S, 'kammer') || hat(S, 'skizze_o')) return z.ich('Die obere Hälfte habe ich abgezeichnet. Der Rest steckt im Boden.'); z.nimm('skizze_o').ich('In den Findling hat Kork vier Zeichen geritzt. Die untere Hälfte steckt im gefrorenen Boden. Ich zeichne ab, was ich sehe.').ich('So ein Stein überdauert alles. Vielleicht hat ihn später jemand verbaut.'); } },
  loch: { ansehen(S, z) { S.f.loch = true; z.sag('', 'Eine Tortenform im Schnee, gut gekühlt. Daneben fehlt ein Block Eis, sauber herausgebrochen.' + (S.f.handschuh_da ? '' : ' Im Loch ist das Wasser wieder überfroren. Unter dem weißen Eis steckt etwas mit einem Daumen.'), true); },
    nehmen: (S, z) => { S.f.loch = true; S.f.handschuh_da ? z.ich('Hier ist nichts mehr zu holen.') : z.ich('Es sitzt bombenfest. Ich bräuchte Feuer.'); } },
  eiswand: eis('eis_d', 'Blankes, blaues Eis. Das liegt hier schon sehr lange.'),
  stuhl: nur('Ein Klappstuhl und eine Thermoskanne. Hier hat Kork Pause gemacht. In der Eiszeit klingelt wenigstens kein Telefon.'),
  kraftfeld: nur('Ich stoße mit der Nase gegen nichts. Das Nichts ist hart. Schneeflocken rutschen daran herunter.'),
  t_flur: { benutzen: (S, z) => z.geh('flur') },

  // Labor 2061
  ilvy: { ansehen: (S, z) => z.ich('Laborkittel mit Leuchtsaum. Am Handgelenk ein geknüpftes Freundschaftsband, wie Kinder sie um 1989 gemacht haben.'), reden: (S, z) => z.zeig('gespraech', 'ilvy') },
  geraet: { ansehen(S, z) {
    S.f.geraet = true;
    if (S.f.wasser) return z.ich('Sechzehntausend Jahre altes Wasser. Dafür gibt es in meinem Formular kein Feld.');
    if (!S.f.laborprobe?.length) return z.sag('ilvy', 'Das vergleicht Wasser. Stellen Sie Proben hinein, dann zeigt es für jede ein Muster.');
    z.zeig('probe');
  } },
  bohrkerne: nur('Eisbohrkerne, ordentlich beschriftet. „Quelle: zweite Tür rechts“. Diese Frau kommt herum.'),
  fenster: nur('Im Jahr 2061 stehen draußen Palmen. In Westfalen.'),
  leerbild: { ansehen: (S, z) => z.sag('', 'Auf Ilvys Schreibtisch steht ein Foto von einem alten Mann mit Zahnlücke. „Papa Nils, 1979 bis 2059“.', true) },

  // Kammer
  tagebuch: { ansehen: (S, z) => { S.f.tagebuch = true; z.zeig('tagebuch'); } },
  glocke: { ansehen: (S, z) => z.ich('Korks Dienstglocke. Auf dem Griff: „Hört man in jedem Zimmer“. Der Klöppel fehlt.'), nehmen: (S, z) => S.f.glocke ? z.ich('Habe ich.') : (S.f.glocke = true, z.nimm('glocke').ich('Ohne Klöppel gibt sie keinen Ton. Mitnehmen kann ich sie trotzdem.')) },
  schluesselbrett: { ansehen: (S, z) => z.ich('Ein einzelner Schlüssel mit Schildchen: „Standuhr. NICHT AUFZIEHEN. Wirklich nicht.“'), nehmen: (S, z) => S.f.schluessel ? z.ich('Das Brett ist leer.') : (S.f.schluessel = true, z.nimm('schluessel').ich('Wer „Wirklich nicht“ dazuschreibt, hat es selbst schon versucht.')) },
  mantel: { ansehen: (S, z) => z.sag('', 'In Korks Manteltasche stecken ein Zahnrad und Bonbons aus Lolas Varieté. Auf dem Papier steht 1926.', true) },
};

const probe = id => (S, z) => {
  z.weg(id); (S.f.laborprobe ||= []).push(id); S.f.geraet = true;
  z.ton('labor').sag('ilvy', id === 'probe' ? 'Wasser aus einem Flur? Meinetwegen. Jetzt brauchen wir etwas zum Vergleichen.' : 'Notiert. Das Gerät zeichnet das Muster auf.').zeig('probe');
};
const uhr = (id, flag) => (S, z) => {
  z.weg(id); S.f[flag] = true; z.ton('klick');
  if (S.f.u_zeiger && S.f.u_pendel && S.f.u_schluessel) { S.f.uhr = true; z.ton('tick').ich('Sie tickt wieder. Und Korks kleiner Finger hat gerade gezuckt.');
    if (!vollstaendig(S)) z.ich('Schlagen will sie erst, wenn ich alle Rätsel gelöst habe.'); }
  else z.ich('Passt. Im Uhrkasten knackt es. Es fehlt noch etwas.');
};

export const GIB = {
  kurbel: { spieluhr: (S, z) => { z.weg('kurbel'); S.f.spieluhr = S.f.kurbel_drin = true; z.ton('klick').ich('Passt. Dabei ist die Kurbel fünfundsechzig Jahre jünger.').zeig('spieluhr'); } },
  kartoffel: { uwe: (S, z) => GIB.kartoffel.halter(S, z), halter: (S, z) => { if (S.f.klinke) return z.ich('Er hat schon eine.'); z.weg('kartoffel'); S.f.klinke = true; z.nimm('klinke').sag('uwe', 'Eine Kartoffel. Roh. Ehrlich. Schwester, du hast es begriffen. Hier, nimm das kalte Ding.'); } },
  klinke: { tapete: (S, z) => { if (!S.f.tapete) return z.ich('Eine Klinke an eine Tapete zu halten, macht noch keine Tür. Ich weiß nicht, wo.'); z.weg('klinke').oeffne('draussen', 'eistuer').ich('Die Klinke rastet ein. Hinter der Tür heult der Wind, mitten im Haus.'); } },
  glas: { pfuetze: (S, z) => { z.weg('glas').nimm('probe').ich('Ein Puddingglas voll Tatort. Das Haar schwimmt mit drin.'); } },
  probe: { geraet: probe('probe'), ilvy: probe('probe') },
  eis_k: { geraet: probe('eis_k'), ilvy: probe('eis_k') }, eis_h: { geraet: probe('eis_h'), ilvy: probe('eis_h') }, eis_d: { geraet: probe('eis_d'), ilvy: probe('eis_d') },
  fackel: { loch: (S, z) => { if (S.f.handschuh_da) return z.ich('Aufgetaut ist aufgetaut.'); S.f.loch = S.f.handschuh_da = true; z.weg('fackel').ton('zisch').nimm('handschuh').ich('Schnipp. Das Eis gibt nach. Ein roter Topfhandschuh, bestickt mit „G“ … oder einer sehr runden Sechs.'); },
    mammut: (S, z) => z.ich('Mit offenem Feuer gehe ich nicht auf jemanden los, der so viel Fell hat.') },
  handschuh: { haken: (S, z) => { z.weg('handschuh'); S.f.handschuh = true; z.ich('Er passt genau an den leeren Haken. Ein Paar.').sag('gerda', 'Da ist er ja! Wo war er denn?').ich('In der Eiszeit.').sag('gerda', 'Ach. In diesem Haushalt verschwindet aber auch alles.', true); }, gerda: (S, z) => GIB.handschuh.haken(S, z) },
  platte: { plattenspieler: (S, z) => { S.f.platte_auf = true; z.zeig('platte'); }, uwe: (S, z) => z.sag('uwe', 'Leg auf, leg auf. Der Plattenspieler gehört uns allen.') },
  muesli: { mammut: (S, z) => { z.weg('muesli'); S.f.mammut = true; z.ton('mammut').sag('mammut', 'Mmmmpf!').ich('Herbert erhebt sich, folgt dem Heu und gibt einen Ball frei.'); } },
  ball: { nils: (S, z) => { z.weg('ball'); S.f.foto = true; z.sag('nils', 'Mein Ball! Der war durch die Wand geflogen, ehrlich! Dafür zeig ich Ihnen was. Hat Tante Ilvy mit der Sofortbildkamera gemacht.').zeig('spiegel'); } },
  ideenbrief: { zettel: (S, z) => { z.weg('ideenbrief'); S.f.zettel = S.f.schrift = true; z.sag('', 'Der Brief der Muse: „Mein Vorschlag: Mull im Beutel, Tee hinein.“ Dasselbe große M wie auf Gerdas Einkaufszettel. Wie ein Kleiderbügel.', true).ich('Leopolds Muse kocht seit fünf Stunden Kartoffeln.'); }, gerda: (S, z) => z.sag('gerda', 'Post? Für mich? Nein, das ist nicht meine Schrift.').sag('', 'Sie hat gar nicht hingesehen.', true) },
  brief: { uwe: (S, z) => { z.weg('brief'); S.f.brief = true; z.nimm('pendel').sag('uwe', '„Lieber Uwe, ich hole nur Milch. Es kann etwas dauern. Du hattest immer saubere Socken, darauf habe ich geachtet. Mama.“').sag('uwe', 'Neunzehn Jahre, Mann. Neunzehn Jahre.').sag('uwe', 'Nimm das Pendel. Ich brauch keine Erdstrahlen mehr. Ich weiß jetzt, wo ich herkomme.'); }, gerda: (S, z) => z.sag('gerda', 'Den kenne ich nicht.').sag('', 'Zum ersten Mal lächelt sie nicht.', true) },
  zeiger: { standuhr: uhr('zeiger', 'u_zeiger') }, pendel: { standuhr: uhr('pendel', 'u_pendel') }, schluessel: { standuhr: uhr('schluessel', 'u_schluessel') },
  flieger: { tagebuch: (S, z) => { S.f.tagebuch = true; z.zeig('buch'); } },
};

export const KOMBI = {
  'glocke+stab': (S, z) => { z.weg('glocke').weg('stab').nimm('glocke_ok').ton('klick').ich('Der Triangelstab passt als Klöppel. Am besten läute ich im Flur.'); },
  'skizze_o+skizze_u': (S, z) => { S.f.skizze = true; z.zeig('skizze'); },
};

// Gegenstände, die man für sich benutzen kann
export const SELBST = {
  scheibe: (S, z) => z.zeig('scheibe'), flieger: (S, z) => z.zeig('fliegertext'),
  skizze_o: (S, z) => z.zeig('skizze'), skizze_u: (S, z) => z.zeig('skizze'),
  glocke_ok: (S, z) => { if (S.raum !== 'flur') return z.ich('Von hier hört mich nur ein Zimmer. Im Flur hören mich alle.'); S.f.gelaeutet = true; z.ton('glocke').zeig('laeuten'); },
};

// Sieben Katzen: jede sagt nur, die wievielte gefundene sie ist.
for (let n = 1; n <= 7; n++) AKTION['katze' + n] = { ansehen(S, z) {
  const k = S.f.katzen ||= [];
  if (k.includes(n)) return z.ich(`${GAG.katze[n - 1]} habe ich schon gezählt.`);
  k.push(n); z.ton('miau').ich(`Katze Nummer ${k.length}. Auf dem Halsband steht „${GAG.katze[n - 1]}“.`);
  if (k.length === 7) z.sag('uwe', 'Das müssten alle sein. Die achte war ich.', true);
} };
