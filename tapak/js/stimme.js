// Ein kleiner Sprechapparat: Stimmbänder (Pulse), Hauch und Reibung (Rauschen), Mundraum (Resonanzen).
import { istV } from './laute.js';

const V = { // Resonanzen des Mundraums je Vokal
  a:[760,1250,2550], e:[430,2050,2700], i:[280,2250,3050], o:[430,800,2550], u:[310,730,2350],
  'ø':[420,1500,2300], y:[285,1800,2250], 'ə':[500,1450,2450],
  'ã':[680,1080,2450], 'ẽ':[550,1750,2550], 'ĩ':[380,2050,2850], 'õ':[500,850,2500], 'ũ':[400,850,2400],
};
const NASAL = new Set(['ã','ẽ','ĩ','õ','ũ']);
// d: Dauer s, f: Resonanzen, av: Stimme, ah: Hauch, af: Reibung, nf/nb: Reibung Mitte/Breite
const C = {
  m:{d:.085,f:[270,950,2200],av:.42,n:1}, n:{d:.08,f:[280,1550,2550],av:.42,n:1},
  l:{d:.075,f:[360,1250,2750],av:.6}, r:{d:.085,f:[460,1300,1900],av:.65,roll:1},
  j:{d:.065,f:[270,2200,2950],av:.55}, w:{d:.075,f:[300,650,2250],av:.55},
  f:{d:.11,f:[340,950,2300],af:.16,nf:4800,nb:5000}, 'θ':{d:.11,f:[340,1400,2600],af:.15,nf:6200,nb:3500},
  s:{d:.115,f:[340,1700,2650],af:.42,nf:6300,nb:1500}, 'ʃ':{d:.12,f:[330,1800,2450],af:.5,nf:2900,nb:1100},
  x:{d:.11,f:[400,1350,2350],af:.42,nf:1500,nb:700}, h:{d:.075,ah:.4},
  v:{d:.075,f:[320,950,2300],av:.42,af:.05,nf:4500,nb:4500}, 'ð':{d:.07,f:[330,1450,2550],av:.45,af:.05,nf:5500,nb:3500},
  'ɣ':{d:.075,f:[340,1300,2300],av:.42,af:.12,nf:1450,nb:700},
};
const STOPP = { p:[[330,750,2250],1000,1200], t:[[330,1750,2650],4200,2200], k:[[330,1700,2300],1900,800] };
STOPP.b = STOPP.p; STOPP.d = STOPP.t; STOPP.g = STOPP.k;
const AFFRIKATE = { ts:['t','s'], pf:['p','f'], 'tʃ':['t','ʃ'], 'dʒ':['d','ʃ'] };

function plan(wort) {
  const teile = wort.flatMap(p => AFFRIKATE[p] || [p]), s = [], e = teile.findIndex(istV);
  teile.forEach((p,i) => {
    const naechst = teile.slice(i+1).find(istV) || [...teile.slice(0,i)].reverse().find(istV) || 'ə';
    if (istV(p)) {
      const letzter = !teile.slice(i+1).some(istV), zwie = istV(teile[i+1]||'') || istV(teile[i-1]||'');
      s.push({ d:(i===e ? .19 : p==='ə' ? .08 : .12) * (letzter ? 1.35 : 1) * (zwie ? .75 : 1), f:V[p], av: i===e ? 1 : .72, n: NASAL.has(p) });
    } else if (STOPP[p]) {
      const [f,nf,nb] = STOPP[p], sth = 'bdg'.includes(p), reibt = ['s','f','ʃ'].includes(teile[i+1]);
      s.push({ d: sth ? .055 : .075, f, av: sth ? .13 : 0, zu:1 });
      s.push({ d:.012, f, af: sth ? .3 : .55, nf, nb, av: sth ? .3 : 0, platz:1 });
      if (!sth && !reibt) s.push({ d: i===teile.length-1 ? .05 : .03, f:V[naechst], ah:.22 });
    } else { const c = C[p]; s.push({ ...c, f: c.f || V[naechst] }); }
  });
  return s;
}

export function klang(wort, { hoehe=125, groesse=1, tempo=1 } = {}, sr=22050) {
  const s = plan(wort), ges = s.reduce((a,x)=>a+x.d,0)/tempo, vor=.02, nach=.09;
  const N = Math.ceil((ges+vor+nach)*sr), out = new Float32Array(N);
  let seed = 7; const rausch = () => { seed = (seed*16807)%2147483647; return seed/1073741823.5-1; };
  // Kaskade für die Stimme, ein Bandpass für die Reibung
  const reso = () => ({ a:0,b:0 }), R = [reso(),reso(),reso(),reso(),reso()], Q = reso();
  const lauf = (z,x,f,bw,art) => { const r=Math.exp(-Math.PI*bw/sr), c2=-r*r, c1=2*r*Math.cos(2*Math.PI*f/sr), g=art?(1-r):(1-c1-c2); const y=g*x+c1*z.a+c2*z.b; z.b=z.a; z.a=y; return y; };
  let k=0, seg=s[0], start=vor*sr, len=seg.d*sr/tempo, ph=0, lp=0, alt=0, vy=0;
  const F = s[0].f.slice(); let av=0, ah=0, af=0, nz=0, nf=3000, nb=1500;
  for (let i=0;i<N;i++) {
    while (seg && i>=start+len) { start+=len; k++; seg=s[k]; if (seg) { len=seg.d*sr/tempo; if (seg.nf) { nf=seg.nf; nb=seg.nb; } } }
    const an = i>=vor*sr && seg, q = an ? seg : {}, t = i/sr, rel = Math.min(1, i/N);
    const zf = q.f || F, kf = 1-Math.exp(-1/(sr*.016)), ka = 1-Math.exp(-1/(sr*(q.zu||q.platz?.003:.011)));
    for (let j=0;j<3;j++) F[j] += (zf[j]*groesse - F[j])*kf;
    av += ((q.av||0)-av)*ka; ah += ((q.ah||0)-ah)*ka; af += ((q.af||0)-af)*(q.platz?.02:ka); nz += ((q.n?1:0)-nz)*kf;
    const roll = q.roll ? .55+.45*Math.cos(2*Math.PI*27*(i-start)/sr) : 1;
    const f0 = hoehe*(1.13-.3*rel)*(1+.012*Math.sin(2*Math.PI*5.2*t));
    ph += f0/sr; if (ph>=1) ph-=1;
    const puls = ph<.42 ? .5-.5*Math.cos(Math.PI*ph/.42) : ph<.58 ? Math.cos(Math.PI*.5*(ph-.42)/.16) : 0;
    const r = rausch(), quelle = (puls-alt)*6*av*roll + r*.09*ah + r*.012*av*puls; alt = puls;
    let y = quelle;
    y = lauf(R[0],y,F[0],70+nz*110); y = lauf(R[1],y,F[1],95+nz*90); y = lauf(R[2],y,F[2],140);
    y = lauf(R[3],y,3500*groesse,220); y = lauf(R[4],y,4500*groesse,300);
    lp = y-.55*vy; vy = y;
    out[i] = lp*.55*(1-nz*.25) + lauf(Q, r, Math.min(nf*Math.sqrt(groesse), sr*.45), nb, 1)*af*1.1;
  }
  let max=1e-6; for (const v of out) max=Math.max(max,Math.abs(v));
  for (let i=0;i<N;i++) out[i] *= .8/max * Math.min(1,(N-i)/(sr*.03));
  return out;
}

// Jedes Dorf hat eine eigene Stimme
export const STIMMEN = {
  ursprung:{hoehe:122,groesse:1}, bogen:{hoehe:196,groesse:1.15}, hochtal:{hoehe:98,groesse:.95}, moor:{hoehe:172,groesse:1.12,tempo:.9},
  muendung:{hoehe:138,groesse:1.02,tempo:1.1}, wald:{hoehe:210,groesse:1.17}, bucht:{hoehe:112,groesse:.98}, quelle:{hoehe:185,groesse:1.14,tempo:.92},
  westkap:{hoehe:104,groesse:.96,tempo:.95}, insel:{hoehe:225,groesse:1.2,tempo:1.05},
};
let ctx, laeuft;
export function sprich(wort, ort) {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume(); schweig();
  const d = klang(wort, STIMMEN[ort]), b = ctx.createBuffer(1, d.length, 22050); b.copyToChannel(d, 0);
  laeuft = ctx.createBufferSource(); laeuft.buffer = b; laeuft.connect(ctx.destination); laeuft.start();
  return d.length/22050;
}
export function schweig() { try { laeuft?.stop(); } catch {} }
