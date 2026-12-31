/* Saatgut als reine Daten. Eine Sorte ist nur eine Kennung wie "to210":
   Art (2 Buchstaben) + je eine Ziffer für Farbe, Größe und Form. Kein Bild, kein Modell.
   Neue Farbe oder Art: hier eine Zeile ergänzen. Reihenfolge der Listen NIE ändern, nur anhängen,
   sonst zeigen alte Spielstände andere Sorten. */
export const GROESSE=[['klein',.68],['mittel',1],['groß',1.4]];
const TOMATE=[['rot',0xd6402b],['gelb',0xf2c230],['orange',0xee8428],['rosa',0xe0728a],['grün',0x8fb344],['schwarzrot',0x5e2430],['weiß',0xf0e6c4]];
const BLUETE=[['weiß',0xf7efe0],['gelb',0xf5c542],['orange',0xf08a24],['rot',0xc93a30],['rosa',0xe67a9c],['violett',0x8c5ac0],['weinrot',0x7a2340]];
/* bau: welche Bauform pflanze.js verwendet. hoch: Höhe ausgewachsen in Feldern.
   saat: Preis je Samen. tage: bis zur ersten Ernte. weitere/abstand: spätere Ernten und Tage dazwischen. erloes: Münzen je Ernte. */
export const ARTEN={
 to:{name:'Tomate',gruppe:'Gemüse',bau:'stab',hoch:1.35,saat:10,tage:5,weitere:3,abstand:2,erloes:8,teil:'Frucht',farben:TOMATE,formen:['rund','länglich','gerippt']},
 pa:{name:'Paprika',gruppe:'Gemüse',bau:'stab',hoch:.85,saat:8,tage:4,weitere:3,abstand:2,erloes:7,teil:'Frucht',farben:[['rot',0xcc3326],['gelb',0xf0bf2d],['orange',0xe87a24],['grün',0x4f8a35],['violett',0x5b3566]],formen:['block','spitz']},
 ra:{name:'Radieschen',gruppe:'Gemüse',bau:'knolle',hoch:.4,saat:3,tage:2,weitere:0,abstand:0,erloes:7,teil:'Knolle',farben:[['rot',0xcf2f55],['weiß',0xf2ead8],['violett',0x7d3f8c],['gelb',0xe3b94a]],formen:['rund','länglich']},
 sa:{name:'Salat',gruppe:'Gemüse',bau:'rosette',hoch:.32,saat:4,tage:3,weitere:0,abstand:0,erloes:10,teil:'Blatt',farben:[['hellgrün',0xa3c653],['dunkelgrün',0x55882f],['rotbraun',0x8a4038],['gesprenkelt',0x9a8a4a]],formen:['Kopf','Pflück']},
 ba:{name:'Basilikum',gruppe:'Kräuter',bau:'busch',hoch:.5,saat:4,tage:2,weitere:3,abstand:1,erloes:3,teil:'Blatt',farben:[['grün',0x5c9a38],['violett',0x5d3458],['hellgrün',0x94bd4c]],formen:['breitblättrig','feinblättrig']},
 sl:{name:'Schnittlauch',gruppe:'Kräuter',bau:'horst',hoch:.6,saat:6,tage:3,weitere:5,abstand:2,erloes:5,teil:'Blüte',farben:[['violett',0xb08ad0],['weiß',0xf2ecdf],['rosa',0xe39ab4]],formen:['fein','kräftig']},
 la:{name:'Lavendel',gruppe:'Kräuter',bau:'aehre',hoch:.7,saat:9,tage:4,weitere:3,abstand:3,erloes:9,teil:'Blüte',farben:[['blauviolett',0x6f62b8],['hellblau',0x8fa6d8],['rosa',0xd99ab8],['weiß',0xf0ebe0]],formen:['schlank','Schopf']},
 ri:{name:'Ringelblume',gruppe:'Blumen',bau:'blume',hoch:.6,saat:5,tage:3,weitere:0,abstand:0,erloes:11,teil:'Blüte',farben:[BLUETE[1],BLUETE[2],['aprikose',0xf0b070],['kupfer',0xb85a28]],formen:['einfach','gefüllt']},
 da:{name:'Dahlie',gruppe:'Blumen',bau:'blume',hoch:.95,saat:12,tage:5,weitere:0,abstand:0,erloes:24,teil:'Blüte',farben:BLUETE,formen:['einfach','gefüllt','Kaktus']},
 ko:{name:'Kosmee',gruppe:'Blumen',bau:'blume',hoch:1.05,saat:6,tage:4,weitere:0,abstand:0,erloes:15,teil:'Blüte',farben:[BLUETE[0],BLUETE[4],BLUETE[6],BLUETE[1]],formen:['einfach','gefüllt']},
 so:{name:'Sonnenblume',gruppe:'Blumen',bau:'blume',hoch:1.6,saat:7,tage:5,weitere:0,abstand:0,erloes:18,teil:'Blüte',farben:[BLUETE[1],BLUETE[2],['rostrot',0x9a3d22],['zitronengelb',0xf5e27a]],formen:['einfach','gefüllt']},
 mo:{name:'Mohn',gruppe:'Blumen',bau:'blume',hoch:.8,saat:5,tage:3,weitere:0,abstand:0,erloes:11,teil:'Blüte',farben:[BLUETE[3],BLUETE[2],BLUETE[4],BLUETE[0],BLUETE[5]],formen:['einfach','gefüllt']},
 er:{name:'Erdbeere',gruppe:'Beeren',bau:'beere',hoch:.36,saat:8,tage:4,weitere:4,abstand:2,erloes:6,teil:'Frucht',farben:[['rot',0xd8322e],['weiß',0xf4e6d0],['rosa',0xe88a94]],formen:['rund','spitz']},
 ch:{name:'Chili',gruppe:'Gemüse',bau:'stab',hoch:.7,saat:9,tage:5,weitere:4,abstand:2,erloes:7,teil:'Frucht',farben:[['rot',0xd2301f],['gelb',0xf2c230],['orange',0xee8428],['violett',0x5b3566]],formen:['lang','kugelig']},
 mh:{name:'Möhre',gruppe:'Gemüse',bau:'knolle',hoch:.5,saat:3,tage:3,weitere:0,abstand:0,erloes:9,teil:'Wurzel',farben:[['orange',0xee7a22],['gelb',0xf0c03c],['violett',0x6b2f5c],['weiß',0xf2e8d2]],formen:['rund','lang']},
 pe:{name:'Petersilie',gruppe:'Kräuter',bau:'busch',hoch:.42,saat:4,tage:3,weitere:3,abstand:2,erloes:5,teil:'Blatt',farben:[['grün',0x4f9a34],['dunkelgrün',0x2f6e34],['hellgrün',0x8cbf48]],formen:['glatt','kraus']},
 sb:{name:'Salbei',gruppe:'Kräuter',bau:'busch',hoch:.52,saat:7,tage:4,weitere:4,abstand:3,erloes:8,teil:'Blatt',farben:[['graugrün',0x9db399],['purpur',0x7d5a78],['goldgelb',0xc3c25e]],formen:['breitblättrig','schmalblättrig']},
 mg:{name:'Margerite',gruppe:'Blumen',bau:'blume',hoch:.72,saat:4,tage:3,weitere:0,abstand:0,erloes:10,teil:'Blüte',farben:[['weiß',0xfbf6ea],BLUETE[1],BLUETE[4]],formen:['einfach','gefüllt']},
 hb:{name:'Himbeere',gruppe:'Beeren',bau:'strauch',hoch:1.25,saat:12,tage:6,weitere:6,abstand:2,erloes:7,teil:'Frucht',farben:[['rot',0xd42a4a],['gelb',0xf0b83a],['purpur',0x7a2452],['aprikose',0xf09a5c]],formen:['rund','kegelig']},
 jb:{name:'Johannisbeere',gruppe:'Beeren',bau:'strauch',hoch:1.05,saat:14,tage:6,weitere:5,abstand:3,erloes:10,teil:'Frucht',farben:[['rot',0xd8261f],['weiß',0xf3e9c8],['schwarz',0x2c2238],['rosa',0xea8f9c]],formen:['kurze Rispe','lange Rispe']},
 hd:{name:'Heidelbeere',gruppe:'Beeren',bau:'strauch',hoch:.8,saat:18,tage:7,weitere:5,abstand:3,erloes:11,teil:'Frucht',farben:[['blau',0x43549c],['hellblau',0x8fa8dc],['rosa',0xe87f9e]],formen:['rund','flach']},
 sg:{name:'Stachelbeere',gruppe:'Beeren',bau:'strauch',hoch:.9,saat:10,tage:5,weitere:4,abstand:3,erloes:9,teil:'Frucht',farben:[['grün',0xa9c94e],['gelb',0xf0cc48],['rot',0xa8303c]],formen:['rund','oval']},
 bb:{name:'Brombeere',gruppe:'Beeren',bau:'strauch',hoch:1.35,saat:13,tage:6,weitere:7,abstand:2,erloes:7,teil:'Frucht',farben:[['schwarz',0x32203c],['dunkelrot',0x8a1f3a],['weiß',0xf1e6cc]],formen:['rund','länglich']},
 rk:{name:'Ranunkel',gruppe:'Blumen',bau:'blume',hoch:.62,saat:8,tage:4,weitere:0,abstand:0,erloes:16,teil:'Blüte',farben:[BLUETE[4],BLUETE[2],BLUETE[0],BLUETE[1],BLUETE[3],['lachs',0xf29a7c]],formen:['gefüllt','offen']},
 au:{name:'Aubergine',gruppe:'Gemüse',bau:'stab',hoch:.95,saat:11,tage:6,weitere:2,abstand:2,erloes:11,teil:'Frucht',farben:[['violett',0x5a2a6e],['weiß',0xf3ead6],['schwarzviolett',0x33203f],['rosa',0xc77aa8],['grün',0x8fb35a]],formen:['oval','schlank']},
 gu:{name:'Gurke',gruppe:'Gemüse',bau:'stab',hoch:1.4,saat:9,tage:4,weitere:4,abstand:2,erloes:7,teil:'Frucht',farben:[['grün',0x3f7d2e],['gelb',0xeec53e],['hellgrün',0x9cc653],['weiß',0xf0ecd0]],formen:['lang','kurz']},
 zi:{name:'Zitrone',gruppe:'Tropen',bau:'baum',hoch:1.4,saat:60,tage:10,weitere:6,abstand:4,erloes:24,teil:'Frucht',farben:[['gelb',0xf5d02e],['hellgelb',0xf7ea8c],['grün',0x7fb53a],['rosa',0xf0a08c]],formen:['oval','rund']},
 or:{name:'Orange',gruppe:'Tropen',bau:'baum',hoch:1.5,saat:75,tage:12,weitere:6,abstand:4,erloes:28,teil:'Frucht',farben:[['orange',0xf08a1e],['blutrot',0xc23a24],['goldgelb',0xf4b52c]],formen:['rund','oval']},
 kk:{name:'Kakao',gruppe:'Tropen',bau:'baum',hoch:1.6,saat:110,tage:14,weitere:5,abstand:5,erloes:42,teil:'Frucht',farben:[['gelb',0xe9b52e],['rot',0xa8322a],['orange',0xdd7626],['violett',0x6a3358]],formen:['länglich','rund']},
 oc:{name:'Orchidee',gruppe:'Tropen',bau:'orchidee',hoch:.95,saat:90,tage:16,weitere:0,abstand:0,erloes:145,teil:'Blüte',farben:[['weiß',0xfaf4ea],['rosa',0xe88ab0],['violett',0x9a58b8],['gelb',0xf2d256],['lachs',0xf0a184]],formen:['Falter','Stern']},
 ka:{name:'Kaffee Arabica',gruppe:'Tropen',bau:'baum',hoch:1.25,saat:130,tage:15,weitere:5,abstand:5,erloes:45,teil:'Kirsche',farben:[['rot',0xc8202c],['gelb',0xf0b92e],['orange',0xe87a2a],['rosa',0xe88a94]],formen:['rund','länglich']},
 kr:{name:'Kaffee Robusta',gruppe:'Tropen',bau:'baum',hoch:1.5,saat:70,tage:11,weitere:7,abstand:4,erloes:24,teil:'Kirsche',farben:[['dunkelrot',0x8e1c2c],['rot',0xc8202c],['orange',0xe87a2a]],formen:['rund','länglich']}
};
/* Raritäten: je Art eine Farbe, die es nur beim Raritätenhändler gibt. Sie steht nicht in farben, damit weder Einkauf noch Zufall sie liefern.
   In der Kennung ist sie immer die Farbe 8, etwa "to810". Durch Kreuzen gibt sie sich an andere Größen und Formen weiter.
   Eine Art ohne Eintrag hat keine Rarität. Farben und Kennungen nie ändern. */
export const RARFARBE=8,RAR={
 to:['nachtblau',0x34406e],pa:['schokobraun',0x5c3420],ra:['lachsrosa',0xf09a84],sa:['rosarot',0xd0607c],ch:['schwarz',0x2e2430],mh:['dunkelrot',0xa02a32],au:['orange',0xea7c2a],gu:['braun',0x9a6232],
 ba:['goldgelb',0xd8c04a],sl:['tiefrot',0xb83248],la:['schwarzviolett',0x3d2c63],pe:['blaugrün',0x3f8a80],sb:['silberweiß',0xd9e0d4],
 ri:['cremeweiß',0xf7eed2],da:['schwarzrot',0x3a1420],ko:['schokobraun',0x4a2420],so:['cremeweiß',0xf7efd6],mo:['himmelblau',0x5f9fd8],mg:['himmelblau',0x8fb4e6],rk:['violett',0x7a4aa6],
 er:['schwarzrot',0x5a1626],hb:['schwarz',0x2c1f30],jb:['bernstein',0xe2962e],hd:['cremeweiß',0xf3ead0],sg:['schwarzviolett',0x45233f],bb:['goldgelb',0xe6a93a]};
export const istRar=k=>+k[2]===RARFARBE;
export const kennung=(art,f,g,m)=>`${art}${f}${g}${m}`;
export function lies(k){const art=ARTEN[k.slice(0,2)],[f,g,m]=[...k.slice(2)].map(Number),farbe=f===RARFARBE?RAR[k.slice(0,2)]:art?.farben[f];
 if(!farbe||!GROESSE[g]||!art.formen[m])throw new Error('Unbekannte Sorte: '+k);
 return{k,art,farbe:farbe[1],farbname:farbe[0],mass:GROESSE[g][1],groesse:GROESSE[g][0],form:m,formname:art.formen[m]}}
export const alleSorten=art=>{const a=ARTEN[art],l=[];a.farben.forEach((_,f)=>GROESSE.forEach((_,g)=>a.formen.forEach((_,m)=>l.push(kennung(art,f,g,m)))));return l};
/* Alle Größen und Formen der Rarität einer Art */
export const raritaeten=art=>RAR[art]?GROESSE.flatMap((_,g)=>ARTEN[art].formen.map((_,m)=>kennung(art,RARFARBE,g,m))):[];
export const beschreibe=k=>{const s=lies(k);return`${s.art.name}, ${s.farbname}, ${s.groesse}, ${s.formname}`};
/* Grundsorten im Versandhandel, je Art zwei. Alle übrigen Sorten entstehen durch Kreuzen, stecken im Tütchen oder sind Sorte des Tages. */
export const HANDEL=['to010','to110','ra010','ra110','ba010','ba110','sl010','sl110','ri111','ri010','da411','da110','pa011','pa110','sa011','sa210','la010','la210','ko010','ko110','so010','so210','mo010','mo310','er010','er111','ch010','ch111','mh011','mh110','pe010','pe111','sb010','sb110','mg010','mg110','hb010','hb110','jb010','jb210','hd010','hd110','sg011','sg210','bb010','bb111','rk010','rk110','au010','au110','gu010','gu111','zi010','zi211','or010','or210','kk010','kk110','oc010','oc111','ka010','ka110','kr010','kr110'];
/* Eine seltene Sorte, fürs Überraschungstütchen und als Sorte des Tages: erst die Art auslosen, dann eine Sorte, die der Shop nicht führt. Tropenpflanzen gibt es so nie, ihre seltenen Sorten entstehen nur durch Kreuzen. */
export function selten(zufall=Math.random){const arten=Object.keys(ARTEN).filter(a=>ARTEN[a].gruppe!=='Tropen'),l=alleSorten(arten[zufall()*arten.length|0]).filter(k=>!HANDEL.includes(k));return l[zufall()*l.length|0]}
