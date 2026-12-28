// Hier werden die Platzhalter durch fertige Bilder ersetzt.
// Datei nach immerda/bilder/ legen und unter dem passenden Schlüssel eintragen,
// zum Beispiel:  'raum/kueche': 'bilder/kueche.webp',
// Ist ein Ding schon auf dem Raumbild zu sehen, bekommt es '' (leer): dann bleibt nur die Klickfläche.
// Alles, was hier fehlt, zeichnet kunst.js weiterhin als Platzhalter.
// Schlüssel und Maße stehen in bilder/LIESMICH.md.
export const BILDER = {
  'raum/flur': 'bilder/flur.webp', 'raum/flur2': 'bilder/flur.webp',
  'raum/kueche': 'bilder/kueche.webp',
  'raum/herren': 'bilder/herren.webp',
  'raum/wohn': 'bilder/wohn.webp',
  'raum/musik': 'bilder/musik.webp',
  'raum/kind': 'bilder/kind.webp',
  'raum/draussen': 'bilder/draussen.webp',
  'raum/labor': 'bilder/labor.webp',
  'raum/kammer': 'bilder/kammer.webp',
  'kueche/durchreiche': 'bilder/durchreiche_kueche.webp',
  'herren/durchreiche': 'bilder/durchreiche_herren.webp',
  // Steht schon auf dem Raumbild
  'ding/t_flur': '', 'ding/kalender': '', 'ding/kuehl': '', 'ding/hochzeit': '', 'ding/haken': '', 'ding/herd': '', 'ding/pudding': '', 'ding/zettel': '', 'ding/visite': '', 'ding/spieluhr': '', 'ding/kamin': '', 'ding/post': '', 'ding/bauplan': '', 'ding/eisschrank': '', 'ding/kleiderleine': '', 'ding/plattenspieler': '', 'ding/pass': '', 'ding/muesli': '', 'ding/triangel': '', 'ding/zauberkasten': '', 'ding/autogramm': '', 'ding/grammophon': '', 'ding/koffer': '', 'ding/klassenfoto': '', 'ding/computer': '', 'ding/lexikon': '', 'ding/stuhl': '', 'ding/findling': '', 'ding/loch': '', 'ding/eiswand': '', 'ding/fenster': '', 'ding/bohrkerne': '', 'ding/geraet': '', 'ding/leerbild': '', 'ding/mantel': '', 'ding/tagebuch': '', 'ding/schluesselbrett': '',
  // Türen und Dinge, die verschwinden oder sich ändern
  'ding/kuckuck': 'bilder/kuckuck.webp', 'ding/t_kueche': 'bilder/t_kueche.webp', 'ding/aufzug': 'bilder/aufzug.webp', 'ding/t_herren': 'bilder/t_herren.webp', 'ding/standuhr': 'bilder/standuhr.webp', 'ding/t_wohn': 'bilder/t_wohn.webp', 'ding/pfuetze': 'bilder/pfuetze.webp', 'ding/t_musik': 'bilder/t_musik.webp', 'ding/t_kind': 'bilder/t_kind.webp', 'ding/t_labor': 'bilder/t_labor.webp', 'ding/t_kammer': 'bilder/t_kammer.webp', 'ding/muehle': 'bilder/muehle.webp', 'ding/glas': 'bilder/glas.webp', 'ding/halter': 'bilder/halter.webp', 'ding/halter2': 'bilder/halter2.webp', 'ding/fackel': 'bilder/fackel.webp', 'ding/flieger': 'bilder/flieger.webp', 'ding/sofortbild': 'bilder/sofortbild.webp', 'ding/ball': 'bilder/ball.webp', 'ding/glocke': 'bilder/glocke.webp',
  'teil/t_draussen': 'bilder/t_draussen.webp', 'teil/loch_eis': 'bilder/loch_eis.webp', 'teil/tapete': 'bilder/tapete.webp', 'teil/rahmen': 'bilder/rahmen.webp', 'teil/skizze': 'bilder/skizze.webp',
  // Gegenstände in der Tasche
  'icon/kurbel': 'bilder/kurbel.webp', 'icon/kartoffel': 'bilder/kartoffel.webp', 'icon/klinke': 'bilder/klinke.webp', 'icon/muesli': 'bilder/muesli.webp', 'icon/glas': 'bilder/glas.webp', 'icon/probe': 'bilder/probe.webp', 'icon/eis_k': 'bilder/eis_k.webp', 'icon/eis_h': 'bilder/eis_h.webp', 'icon/eis_d': 'bilder/eis_d.webp', 'icon/zeiger': 'bilder/zeiger.webp', 'icon/pendel': 'bilder/pendel.webp', 'icon/schluessel': 'bilder/schluessel.webp', 'icon/stab': 'bilder/stab.webp', 'icon/fackel': 'bilder/fackel.webp', 'icon/platte': 'bilder/platte.webp', 'icon/glocke': 'bilder/glocke.webp', 'icon/glocke_ok': 'bilder/glocke_ok.webp', 'icon/flieger': 'bilder/flieger.webp', 'icon/ball': 'bilder/ball.webp', 'icon/ideenbrief': 'bilder/ideenbrief.webp', 'icon/brief': 'bilder/brief.webp', 'icon/scheibe': 'bilder/scheibe.webp',
  // Startbild und Hausplan
  'titel/quer': 'bilder/startbild.webp', 'titel/hoch': 'bilder/startbild-hoch.webp',
  'karte/plan': 'bilder/karte.webp', 'karte/wolke1': 'bilder/wolke1.webp', 'karte/wolke2': 'bilder/wolke2.webp', 'karte/wolke3': 'bilder/wolke3.webp', 'karte/wolke4': 'bilder/wolke4.webp', 'karte/nadel': 'bilder/nadel.webp', 'karte/kompass': 'bilder/kompass.webp',
  // Figuren und Tiere
  'figur/gerda': 'bilder/gerda.webp', 'figur/leopold': 'bilder/leopold.webp', 'figur/uwe': 'bilder/uwe.webp', 'figur/lola': 'bilder/lola.webp', 'figur/nils': 'bilder/nils.webp', 'figur/ilvy': 'bilder/ilvy.webp',
  'kopf/gerda': 'bilder/kopf-gerda.webp', 'kopf/leopold': 'bilder/kopf-leopold.webp', 'kopf/uwe': 'bilder/kopf-uwe.webp', 'kopf/lola': 'bilder/kopf-lola.webp', 'kopf/nils': 'bilder/kopf-nils.webp', 'kopf/ilvy': 'bilder/kopf-ilvy.webp', 'kopf/kuckuck': 'bilder/kopf-kuckuck.webp', 'kopf/kork': 'bilder/kopf-kork.webp', 'kopf/mammut': 'bilder/kopf-mammut.webp',
  'ding/kork': 'bilder/kork.webp', 'ding/kork2': 'bilder/kork2.webp', 'ding/mammut': 'bilder/mammut1.webp', 'ding/mammut2': 'bilder/mammut2.webp',
  'ding/katze1': 'bilder/katze1.webp', 'ding/katze2': 'bilder/katze2.webp', 'ding/katze3': 'bilder/katze3.webp', 'ding/katze4': 'bilder/katze4.webp', 'ding/katze5': 'bilder/katze5.webp', 'ding/katze6': 'bilder/katze6.webp', 'ding/katze7': 'bilder/katze7.webp',
  'figur/jetzt': 'bilder/jetzt.webp', 'kopf/jetzt': 'bilder/kopf-jetzt.webp', 'icon/handschuh': 'bilder/handschuh.webp',
};
