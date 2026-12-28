// Gespräche, Gegenstände, Tipps und Schlussgeschichte.

export const NAMEN = { jetzt: 'Kommissarin Jetzt', gerda: 'Gerda', leopold: 'Leopold', uwe: 'Uwe', lola: 'Lola Lametta', nils: 'Nils', ilvy: 'Dr. Ilvy', kork: 'Kork', kuckuck: 'Kuckuck', mammut: 'Herbert', '': '' };

export const DINGE = {
  kurbel: ['Kurbel', 'Von einer Kaffeemühle. Verschnörkelt.'], scheibe: ['Detektivscheibe', 'Zwei Alphabete, drehbar.'], kartoffel: ['Rohe Kartoffel', 'Seit fünf Stunden gekocht und trotzdem roh.'],
  klinke: ['Kalte Türklinke', 'Mit Eisblumen. Sie wird nicht warm.'], muesli: ['Kommunenmüsli', 'Hafer mit Heu. Uwe nennt das Vollwert.'], glas: ['Puddingglas', 'Leer und sauber.'], probe: ['Glas mit Pfützenwasser', 'Darin schwimmt ein drahtiges Haar.'],
  eis_k: ['Eis aus der Küche', 'Kühlschrank, 1958.'], eis_h: ['Eis aus dem Herrenzimmer', 'Eisschrank, 1893.'], eis_d: ['Eis von draußen', 'Blau und uralt.'],
  zeiger: ['Brieföffner', 'Eigentlich ist das ein Uhrzeiger.'], pendel: ['Pendel', 'Schwingt auch ohne Erdstrahlen.'], schluessel: ['Aufziehschlüssel', '„NICHT AUFZIEHEN.“'],
  skizze_o: ['Skizze: obere Hälften', 'Vier Zeichen vom Findling im Schnee.'], skizze_u: ['Skizze: untere Hälften', 'Vier Zeichen aus dem Kamin.'],
  stab: ['Triangelstab', 'Macht Pling.'], fackel: ['Bühnenfackel', 'Brennt auf Fingerschnippen.'], platte: ['Probeplatte', '„Lola, heute, kurz vor eins“. 78 Umdrehungen.'],
  glocke: ['Glocke ohne Klöppel', 'Hört man in keinem Zimmer.'], glocke_ok: ['Korks Dienstglocke', 'Hört man in jedem Zimmer.'], flieger: ['Papierflieger', 'Eine Tagebuchseite voller Zahlenpaare.'],
  ball: ['Nils’ Ball', 'Ein Mammut hat darauf gesessen.'], handschuh: ['Roter Topfhandschuh', 'Aufgetaut, aber noch kalt.'], ideenbrief: ['Brief der Muse', 'Riecht nach Vanille.'], brief: ['Brief „Für Uwe“', 'Zugeklebt. Den liest nur Uwe.'],
};

// frage, Antwortzeilen, Bedingung. Ein * am Anfang merkt sich das Notizbuch.
const T = (id, frage, zeilen, wenn) => ({ id, frage, zeilen, wenn });
export const GESPRAECH = {
  gerda: { gruss: ['gerda', 'Ach, die Dame mit den Staubsaugern! Kommen Sie rein, ich habe Pudding.'], themen: [
    T('g1', 'Ich bin nicht vom Staubsauger. Ich bin Jetzt.', [['jetzt', 'Kommissarin Jetzt.'], ['gerda', 'Jetzt schon? Na, Sie haben es aber eilig.']]),
    T('g2', 'Es gab einen Vorfall im Haus.', [['jetzt', 'Es gab einen Vorfall. Mehr kann ich nicht sagen.'], ['gerda', 'Ach du liebe Zeit. Ist wieder die Sicherung raus?'], ['gerda', 'Noch etwas Pudding?']]),
    T('g3', 'Wo waren Sie um dreizehn Uhr?', [['gerda', '*Um eins? Da habe ich die Kartoffeln abgegossen. Wie jeden Sonntag.']]),
    T('g4', 'Kennen Sie Herrn Kork?', [['gerda', '*Den Gasmann? Der liest den Zähler ab und putzt sich die Schuhe ab. Ein ordentlicher Mensch.']]),
    T('g5', 'Wo ist Ihr Mann?', [['gerda', '*Mein Horst kommt gleich nach Hause. Er kommt schon den ganzen Tag gleich nach Hause.'], ['gerda', 'Und Uwe spielt draußen. Er ist sechs.']]),
    // Ihre Versprecher kommen erst, wenn der Fall schon läuft
    T('g6', 'Herr Kork ist gestürzt.', [['gerda', '*Ach, der Arme. So eine Standuhr hat aber auch scharfe Ecken.'], ['gerda', 'Möchten Sie den Pudding mit Haut oder ohne?']], S => S.gefragt.includes('g4') && S.getroffen.length >= 5),
    T('g8', 'Wer bügelt eigentlich Uwes Socken?', [['gerda', '*Na, ich. Auch ein erwachsener Mann braucht eine ordentliche Falte.'], ['jetzt', 'Ihr Uwe ist sechs.'], ['gerda', 'Sie werden so schnell groß.']], S => S.gefragt.includes('u5') && S.getroffen.length >= 5),
    T('g9', 'Die Münze an Ihrer Kette sieht aus wie neu.', [['gerda', '*Die kam mit dem Speiseaufzug. Ein Honorar, wenn Sie so wollen.'], ['jetzt', 'Von Herrn Leopold?'], ['gerda', 'Sie stellen aber viele Fragen. Wollen Sie nicht lieber noch etwas Pudding?']], S => S.f.schrift),
    T('g7', 'Was ist mit dem Koffer?', [['gerda', 'Welcher Koffer?'], ['', '*Ihre Hand greift nach der Goldmark an ihrem Hals.']], S => S.f.koffer),
  ] },
  leopold: { gruss: ['leopold', 'Sie müssen die neue Gouvernante sein. Kinder habe ich noch keine, aber ich plane voraus.'], themen: [
    T('l1', 'Ich bin Kommissarin.', [['leopold', 'Eine Dame bei der Polizei! Welch amüsante Erfindung. Darf ich sie patentieren?']]),
    T('l2', 'Wo waren Sie um dreizehn Uhr?', [['leopold', 'Hier. Ich verlasse dieses Zimmer nie. Es hat ja keine Tür.'], ['leopold', '*Es schlug dreizehn. Ich hielt es für einen technischen Fortschritt.']]),
    T('l3', 'Kannten Sie Herrn Kork?', [['leopold', 'Den Uhrmacher? Er wollte, dass ich keine Post mehr bekomme. Das wäre mein Ruin!']]),
    T('l4', 'Woher haben Sie Ihre Einfälle?', [['leopold', '*Von meiner Muse. Sie schreibt mir Briefe durch den Speiseaufzug. Ich zahle in Gold, sie riecht nach Vanille.'], ['leopold', 'Einen Brief zeigen? Nur gegen eine Erfindung, die noch niemand hat!']]),
    T('l5', 'Ich hätte da eine Erfindung für Sie.', [], S => S.gefragt.includes('l4') && S.f.lexikon && !S.f.idee),
    T('l6', 'Möchten Sie einmal Kinder?', [['leopold', '*Eine Tochter. Sie wird Charlotte heißen und etwas Anständiges lernen. Auf keinen Fall Varieté.']]),
  ] },
  uwe: { gruss: ['uwe', 'Hey. Du bist die Neue aus der Göttinger WG, oder? Setz dich. Der Boden gehört allen.'], themen: [
    T('u1', 'Ich bin von der Polizei.', [['uwe', 'Wow. Starke Verkleidung.']]),
    T('u2', 'Wo waren Sie um dreizehn Uhr?', [['uwe', 'Uhren hab ich abgeschafft, Mann. Ich war hier. Ich find ja auch nie die Tür.'], ['uwe', '*Dreizehn Schläge waren’s. Und dann ist was Rotes durch die Wand gegangen. Waren wohl die Pilze.']]),
    T('u3', 'Hatten Sie Streit mit Herrn Kork?', [['uwe', 'Dem Vermieter? Der hat uns gekündigt. „Das Haus wird geschlossen“, hat er gesagt. Für immer.']]),
    T('u4', 'Warum ist Ihr Mantel nass?', [['uwe', 'Ziegenfell, Mann. Das trocknet nie ganz.']]),
    T('u5', 'Wer bügelt Ihre Socken?', [['uwe', '*Das Haus. Ich leg sie abends hin, morgens sind sie gebügelt. Ich stell keine Fragen.']]),
    T('u6', 'Erzählen Sie von Ihrer Familie.', [['uwe', '*Meine Mutter ist Milch holen gegangen. Am fünfzehnten September 1958, einem Montag. Sie kam nie zurück. Da war ich sechs.']]),
    T('u7', 'Wie viele Katzen haben Sie?', [['uwe', 'Keine Ahnung. Ich füttere einfach, was kommt.'], ['uwe', 'Schau dich um. Aber genau. Die sind überall.']], S => S.f.parole),
  ] },
  lola: { gruss: ['lola', 'Endlich, die Presse! Schreiben Sie: „Sie verschwand und kam schöner wieder.“'], themen: [
    T('m1', 'Wo waren Sie um dreizehn Uhr?', [['lola', 'Am Aufnahmetrichter, Schätzchen. Ich habe gesungen. Hören Sie die Platte, wenn Sie mir nicht glauben.']]),
    T('m2', 'Was war Kork für Sie?', [['lola', 'Mein Bühnenarbeiter. Meine große Liebe. Dienstags.'], ['lola', '*Ich wollte mit ihm durchbrennen. Er sagte: „Wer soll dann die Uhr anhalten?“ Männer!']]),
    T('m3', 'Eine Plastikspange im Jahr 1926?', [['lola', '*Ein Geschenk von Valentin. Die Spange kommt aus dem Jahr 1989. Als ich sie ins Haar steckte, sah ich plötzlich die Tür.'], ['lola', 'Ich bleibe trotzdem hier. Im Flur gibt es kein Publikum.']]),
    T('m4', 'Wem gehört der Koffer?', [['lola', 'Keine Ahnung. Eines Tages stand er im Fundus. Meine Koffer haben alle doppelte Böden. Und so ordentlich gepackt habe ich im Leben nicht.']], S => S.f.koffer_da),
    T('m5', 'Haben Sie Familie?', [['lola', '*Einen Sohn, Horst. Sechs Jahre, isst nur Kartoffeln. Und einen Vater, der glaubt, ich sei im Pensionat.']]),
  ] },
  nils: { gruss: ['nils', 'Sind Sie die neue Babysitterin? Die letzte hat gekündigt. Wegen des Mammuts.'], themen: [
    T('n1', 'Welches Mammut?', [['nils', 'Na das hinter der Tapete. Mein Ball ist da auch. Papa sagt, ich hätte zu viel Fantasie.']]),
    T('n2', 'Wo warst du um dreizehn Uhr?', [['nils', '*Hier. Mathe. Tante Ilvy hat geholfen. Sie kommt immer aus der Wand.'], ['nils', 'Ich hab ein Foto davon, aber das zeig ich nur, wenn ich meinen Ball wiederkriege.']]),
    T('n3', 'Kennst du den Hausmeister?', [['nils', 'Herr Kork? Der ist okay. Er hat gesagt, bald gibt es keine Türen mehr. Ich hab gesagt, ich hab eh Hausarrest.']]),
    T('n4', 'Wer ist dein Vater?', [['nils', '*Uwe. Früher hieß er Saturn, peinlich. Er trägt immer gebügelte Socken. Er sagt, das macht man so in unserer Familie.']]),
  ] },
  ilvy: { gruss: ['ilvy', 'Eine Wartungseinheit? Sehr lebensecht. Sogar mit Augenringen.'], themen: [
    T('i1', 'Wo waren Sie um dreizehn Uhr?', [['ilvy', 'Nicht hier. Mehr möchte ich dazu nicht sagen.']], S => !S.f.ilvy_alibi),
    T('i2', 'Sie waren bei Nils.', [['ilvy', '*Er ist mein Vater. Vor zwei Jahren ist er gestorben. Hinter der Tür ist er zehn und kann kein Bruchrechnen.'], ['ilvy', 'Wenn Kork die Uhr anhält, verliere ich ihn noch einmal. Aber ich hätte Kork nie etwas getan. Nur er hielt die Türen offen.']], S => S.f.ilvy_alibi),
    T('i3', 'Woher kommt das Eis?', [['ilvy', 'Von der zweiten Tür rechts. Dahinter ist es sechzehntausend Jahre früher, und niemand verlangt eine Bohrgenehmigung.'], ['ilvy', '*Ich bin nicht die Einzige dort. Jemand lagert da eine Buttercremetorte.']]),
    T('i4', 'Wer kann die Türen sehen?', [['ilvy', '*Nur wer etwas aus einer fremden Zeit am Körper trägt. Läuten Sie Korks Glocke. Wer zur Tür schaut, sieht sie auch.'], ['jetzt', 'Und Sie?'], ['ilvy', '*Nils hat dieses Band 1989 geknüpft. Kork hat es mir direkt aus dem Kinderzimmer gebracht. Seit ich es trage, sehe ich die Tür.']]),
  ] },
};

export const LEXIKON = [['Fahrrad', 'Laufrad 1817, danach laufend verbessert.'], ['Telefon', 'Patent von Alexander Graham Bell, 1876.'], ['Glühbirne', 'Thomas Edisons brauchbare Fassung, 1879.'], ['Kaffeefilter aus Papier', 'Melitta Bentz, 1908. Vorher: Löschpapier aus dem Schulheft des Sohnes.']];
export const IDEEN = [['telefon', 'Ein Telefon'], ['birne', 'Eine Glühbirne'], ['filter', 'Ein Kaffeefilter aus Papier'], ['rad', 'Ein Fahrrad']];

export const TIPPS = [
  { id: 'musik', titel: 'Die Tür mit den Klingelzügen', entdeckt: S => S.f.klingel, t: ['Auf der Tür ist etwas eingraviert. Es steht auch in einem offenen Zimmer.', 'Leopolds Spieluhr braucht eine Kurbel. In der Küche wird gemahlen.', 'Kurbel von der Kaffeemühle in die Spieluhr. Dann ziehen: 3, 1, 4, 4, 2.'] },
  { id: 'kind', titel: 'Die Parole', entdeckt: S => S.f.parole, t: ['Jeder Buchstabe ist um gleich viele Stellen verschoben. Nils’ Papa hieß früher Saturn.', 'Zählen Sie die Katzen im Wohnzimmer. Die Scheibe liegt in der Puddingpackung.', 'Sieben Katzen, sieben Stellen zurück: MAMMUT.'] },
  { id: 'draussen', titel: 'Der kalte Luftzug', entdeckt: S => (S.f.zug || S.f.bauplan || S.f.tapete), t: ['Wer das Haus gebaut hat, hat auch einen Plan davon.', 'Der Bauplan liegt bei Leopold. Eine Tapetenbahn steht auf dem Kopf. Und Uwe hat etwas Kaltes in Gebrauch.', 'Dritte Bahn von links. Gerdas Kartoffel gegen Uwes Klinke tauschen, Klinke an die Tapetentür.'] },
  { id: 'labor', titel: 'Die sechs Rahmen', entdeckt: S => S.f.ahnen, t: ['In fünf Zimmern gibt es Porträts zum Mitnehmen.', 'Lesen Sie die Rückseiten: Wer nennt wen Vater, Mutter, Papa?', 'Leopold, Lola, Horst mit Gerda, Uwe, Nils.'] },
  { id: 'kammer', titel: 'Das Schloss der Kammer', entdeckt: S => (S.f.kammer || S.f.steinziffern || S.f.kaminziffern), t: ['Kork hat sich den Code in etwas geritzt, das alle Zeiten übersteht.', 'Der Stein draußen im Schnee steckt später in Leopolds Kamin. Jeder zeigt nur eine Hälfte.', 'Beide Skizzen übereinanderschieben: 2814.'] },
  { id: 'glocke', titel: 'Wer sieht die Türen?', entdeckt: S => S.f.glocke, t: ['Der Glocke fehlt etwas, das Pling macht.', 'Lola hat einen Triangel.', 'Glocke mit dem Triangelstab kombinieren und im Flur läuten.'] },
  { id: 'wasser', titel: 'Die Pfütze', entdeckt: S => (S.f.pfuetze || S.f.geraet), t: ['Woher kommt Wasser, wenn nirgends ein Glas steht? Und wer könnte es untersuchen?', 'Mit Gerdas Puddingglas Wasser schöpfen. Zum Vergleich Eis aus Küche, Herrenzimmer und von draußen holen.', 'Alles in Ilvys Gerät stellen. Das Muster von draußen passt.'] },
  { id: 'rot', titel: 'Etwas steckt im Eis', entdeckt: S => S.f.loch, t: ['Eis mag kein Feuer.', 'Lola hat eine Bühnenfackel. Was Sie finden, fehlt anderswo an einem Haken.', 'Fackel am Eisloch benutzen, den Handschuh in Gerdas Küche an den leeren Haken halten.'] },
  { id: 'koffer', titel: 'Der Koffer „Montag“', entdeckt: S => S.f.koffer_da, t: ['Drei Zahlen für einen Tag.', 'Uwe kennt einen besonderen Montag. Gerdas Kalender zeigt den Tag davor.', '15.9., also 1, 5, 9.'] },
  { id: 'platte', titel: 'Lolas Platte', entdeckt: S => S.f.platte, t: ['Hier fehlt eine Nadel. Anderswo nicht.', 'Uwe hat einen Plattenspieler. Am Plattenrand steht die Geschwindigkeit.', 'Platte im Wohnzimmer auflegen und 78 wählen.'] },
  { id: 'ball', titel: 'Nils’ Ball und das Foto', entdeckt: S => (S.gefragt.includes('n2') || S.f.foto), t: ['Der Ball liegt hinter der Tapete, unter jemand Schwerem.', 'Mammuts mögen Heu. Uwe auch.', 'Müsli zum Mammut, Ball zu Nils. Die Uhr auf dem Foto ist gespiegelt: ein Uhr.'] },
  { id: 'muse', titel: 'Leopolds Muse', entdeckt: S => S.gefragt.includes('l4'), t: ['Leopold will etwas, das es 1893 noch nicht gibt.', 'Nils besitzt ein Lexikon mit Jahreszahlen.', 'Den Kaffeefilter anbieten und den Brief mit dem Einkaufszettel in der Küche vergleichen.'] },
  { id: 'flieger', titel: 'Der Zahlenflieger', entdeckt: S => S.f.fliegerda, t: ['Die Zahlen gehören zu einem Buch.', 'Erste Zahl: Seite. Zweite Zahl: Wort. Das Buch liegt in Korks Kammer.', 'Den Flieger auf das Tagebuch legen und die Wörter der Reihe nach antippen.'] },
  { id: 'uhr', titel: 'Die Standuhr', entdeckt: S => S.f.standuhr, t: ['Kork hat die Teile verteilt. Ihre Besitzer benutzen sie für etwas anderes.', 'Leopold öffnet damit Post, Uwe misst damit Erdstrahlen, und eins hängt in Korks Kammer.', 'Brieföffner nehmen, Uwe den Brief aus dem Koffer geben, Schlüssel aus der Kammer holen, alles an die Uhr.'] },
];

export const LAEUTEN = {
  gerda: [true, 'Schaut sofort zur Tür. „Das wird der Horst sein“, sagt sie hastig.'], leopold: [false, 'Schaut an die Decke. „Schon wieder dieser Fortschritt!“'], uwe: [false, 'Schaut an die Decke. „Tinnitus. Schöner Ton.“'],
  lola: [true, 'Schaut zur Tür und verbeugt sich.'], nils: [false, 'Schaut unter das Bett.'], ilvy: [true, 'Schaut zur Tür und verschränkt die Arme.'],
};

// Erst nach dem Abschluss an der Standuhr. Auch nach dem Überspringen lesbar.
export const AUFLOESUNG = [
  ['Wer sah die Türen?', 'Wer etwas aus einer anderen Zeit am Körper trug, konnte die Türen sehen und durch sie hindurchgehen. Leopold, Uwe und Nils sahen nur eine Wand. Im zeitlosen Flur reichte mein Mantel aus der Gegenwart. Kork hatte Bonbons aus Lolas Varieté von 1926 in der Manteltasche.'],
  ['Lola und Ilvy', 'Kork brachte beiden etwas aus dem Jahr 1989. Lola trug die Haarspange, Ilvy das Armband, das ihr Vater Nils als Kind geknüpft hatte. Um eins sang Lola für die Schallplatte. Das Foto zeigt, dass Ilvy zur gleichen Zeit mit Nils Bruchrechnen übte.'],
  ['Wie kam Gerda aus der Küche?', 'Für den Speiseaufzug brauchte Gerda keine Tür. Sie schickte Leopold ihre Ideen durch den Schacht. Die Handschrift auf dem Brief und dem Einkaufszettel verriet sie. Leopold schickte ihr als Lohn eine frisch geprägte Goldmark aus dem Jahr 1893 zurück. Gerda trug sie um den Hals. Da sah sie in ihrer Küche von 1958 zum ersten Mal die Tür zum Flur.'],
  ['Was geschah um eins?', 'Kork fürchtete, das Haus würde am Montag einstürzen. Er wollte die Uhr für immer anhalten. Gerda wäre in ihrem Sonntag gefangen geblieben und hätte nie mehr zu ihrem Sohn Uwe zurückkehren können. Sie schlug Kork mit einem Eisblock aus der Eiszeit nieder. Dort blieb ihr roter Topfhandschuh zurück. Der Block schmolz im Flur. In der Pfütze schwamm noch ein Mammuthaar.'],
  ['Warum lebte Kork noch?', 'Im Flur stand die Zeit still. Kork war bewusstlos. Erst als die Standuhr wieder schlug, konnte er aufwachen.'],
];

export const SCHLUSS = ['„Ich wollte doch nur, dass einmal Montag wird“, sagt Gerda.', 'Da schlägt die Standuhr. Einmal. Kork setzt sich auf und fasst sich an den Hinterkopf. „Wer hat die Uhr aufgezogen?“', 'In der Küche sind die Kartoffeln gar. Leopold findet seine Tür. Lola singt vor Publikum. Nils’ Hausarrest ist vorbei, und Ilvy verabschiedet sich diesmal richtig.', 'Das Haus bleibt stehen, obwohl Montag ist. Kork erstattet keine Anzeige. „Sturz“, brummt er. „Beim Uhrenputzen.“', 'Draußen ist Gegenwart. Am Gartentor wartet ein alter Mann mit gebügelten Socken. Er hat die Polizei gerufen. Seit er den Brief gelesen hat, ahnt er, dass seine Mutter hier wieder herauskommt.', '„Entschuldige“, sagt Gerda. „Es hat etwas gedauert.“ „Hast du die Milch?“, fragt Uwe.'];
