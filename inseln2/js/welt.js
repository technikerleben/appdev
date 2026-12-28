import { PLAETZE, WEGE, INSEL_IDS } from './daten.js';

// Eine Welt in logischen Pixeln. nautische Koordinaten und Fahrtzeiten in daten.js
// bleiben von der Kamera unabhängig.
export const ursprung = { tannhorn:[32,36], witthall:[552,393], halmerau:[48,774] };
export const mitte = id => [ursprung[id][0]+210,ursprung[id][1]+248];
export const hafen = id => [ursprung[id][0]+(id==='witthall'?100:320),ursprung[id][1]+490];
export const kontor = [207,426];
export function form(id,x,y) {
  const b = Math.max(0,1-y/410);
  if (id==='witthall') return [420-x-49*b+12*Math.sin(y/75)*b,y+(210-x)*b*.21];
  if (id==='halmerau') return [x+55*b-19*Math.sin(y/65)*b,y+(x-210)*b*.19+18*b];
  return [x,y];
}
export const orte = Object.fromEntries(INSEL_IDS.map(id=>[id,PLAETZE.map(([,x,y])=>form(id,x,y))]));
const anker = { tannhorn:[472,569], witthall:[505,906], halmerau:[511,1250] };
export const wege = WEGE;
export function kurs(a,b) {
  const z = a==='halmerau'||b==='halmerau' ? [[514,1030],[526,1150]] : [[505,696]];
  if(a==='halmerau'||b==='halmerau'){
    if(a==='tannhorn'||b==='tannhorn') z.unshift([496,695],[511,858]);
  }
  if(anker[a][1]>anker[b][1]) z.reverse();
  return [hafen(a),anker[a],...z,anker[b],hafen(b)];
}
export function position(punkte, anteil){
  const strecken=punkte.slice(1).map(([x,y],i)=>Math.hypot(x-punkte[i][0],y-punkte[i][1]));
  let rest=strecken.reduce((a,b)=>a+b,0)*Math.min(1,Math.max(0,anteil));
  for (let k=0;k<strecken.length;k++){
    const [x,y]=punkte[k], [u,v]=punkte[k+1];
    if(rest<=strecken[k]||k===strecken.length-1)
      return [x+(u-x)*rest/strecken[k],y+(v-y)*rest/strecken[k],u<x];
    rest-=strecken[k];
  }
}
export const schiffsort = sch => sch.ziel ? position(kurs(sch.von,sch.ziel),sch.p) : [...hafen(sch.ort),sch.ort==='witthall'];
