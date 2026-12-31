/* Fünf Speicherstände, ohne Grafik. Das laufende Spiel sichert sich weiter selbst in seinem eigenen Fach (spiel.js).
   Ein Speicherstand ist eine Kopie davon: {zeit, st}. ablage ist localStorage oder im Test ein Ersatz. */
export const ANZAHL=5;
export const fach=i=>'gewaechshaus_stand_'+(i+1);
/* Ergebnis: null, wenn das Fach leer oder unlesbar ist */
export function lesen(ablage,i){try{const a=JSON.parse(ablage.getItem(fach(i)));return Array.isArray(a?.st?.efeu)&&a.st.garten?a:null}catch{return null}}
/* false, wenn der Browser nichts ablegen kann. Der alte Stand bleibt dann erhalten. */
export function schreiben(ablage,i,st,zeit=Date.now()){try{ablage.setItem(fach(i),JSON.stringify({zeit,st}));return true}catch{return false}}
/* Das laufende Spiel ablegen. zuletzt: was diese Seite zuletzt gelesen oder geschrieben hat. Liegt dort etwas anderes,
   hat ein anderer Tab weitergespielt, und sein Stand bleibt unberührt. Ergebnis: 'ok', 'fremd' oder 'fehler' */
export function laufendes(ablage,name,text,zuletzt){try{const da=ablage.getItem(name);if(da!==null&&da!==zuletzt)return'fremd';ablage.setItem(name,text);return'ok'}catch{return'fehler'}}
/* Ton, Hintergrund und Tageslicht sind Einstellungen, kein Fortschritt */
const kern=st=>JSON.stringify({...st,ton:0,hinter:0,nacht:0});
/* Hat sich seit dem Laden nichts getan? geladen: {roh: wie es im Browser lag, gefuellt: dasselbe mit den Feldern, die alte Stände noch nicht kennen} */
export const unveraendert=(ablage,st,geladen)=>!!geladen?.gefuellt&&kern(st)===kern(geladen.gefuellt)&&gespeichertIn(ablage,geladen.roh)>=0;
/* In welchem Fach liegt genau dieses Spiel? -1: in keinem */
export function gespeichertIn(ablage,st){const k=kern(st);for(let i=0;i<ANZAHL;i++){const a=lesen(ablage,i);if(a&&kern(a.st)===k)return i}return-1}
