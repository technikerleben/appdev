// Zeichnet das Land. Höhen werden grob gerechnet und dann fein eingefärbt.
const hash = (x,y) => { let h = Math.imul(x,374761393)+Math.imul(y,668265263)|0; h = Math.imul(h^h>>>13,1274126177); return ((h^h>>>16)>>>0)/4294967296; };
const sm = t => t*t*(3-2*t), kl = (x,a=0,b=1) => Math.max(a,Math.min(b,x)), st = (a,b,x) => sm(kl((x-a)/(b-a)));
function rausch(x,y) { const i=Math.floor(x),j=Math.floor(y),u=sm(x-i),v=sm(y-j); return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v; }
const fbm = (x,y,n) => { let s=0,a=.5; for (let k=0;k<n;k++) { s+=a*rausch(x,y); x=x*2.03+17.1; y=y*2.03+9.7; a*=.5; } return s; };

export const FLUSS = [[68,-6],[65,4],[58,14],[60,24],[52,33],[53,43],[46,52],[46,62],[53,70],[53,80],[45,87],[41,97],[40,112]];
const ZUFLUSS = [[14,14],[22,22],[23,31],[33,36],[42,37],[52,40]];
const OSTBACH = [[92,30],[84,40],[83,52],[74,60],[66,68],[54,74]];
const strecke = (px,py,l) => { let d=1e9; for (let i=0;i<l.length-1;i++) { const [ax,ay]=l[i],[bx,by]=l[i+1],dx=bx-ax,dy=by-ay,t=kl(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy)); d=Math.min(d,Math.hypot(px-ax-t*dx,py-ay-t*dy)); } return d; };

export function hoehe(x, y) {
  const n = fbm(x*.09+3, y*.09+8, 4)-.47;
  let land = 105 + 4*Math.sin(x*.12+1.2) + n*22 - y;
  land -= 24*Math.exp(-(((x-102)/13)**2 + ((y-96)/11)**2));
  const west = (x - (3 + 6*st(62,100,y)) + n*14) * 1.3;
  land = Math.min(land, west + (75-Math.min(75,y))*1.2);
  land = Math.max(land, 10.5 - Math.hypot((x-83)*.85, (y-113)*1.25) + n*9);
  if (land < 0) return kl(land/22,-1,0);
  const tal = Math.min(strecke(x,y,FLUSS), strecke(x,y,ZUFLUSS)*1.15, strecke(x,y,OSTBACH)*1.3);
  const grat = 1-Math.abs(2*fbm(x*.055+40, y*.055+4, 4)-.94)*1.7;
  const berge = st(60,8,y) * (.35+.75*kl(grat)) + .3*Math.exp(-(((x-88)/15)**2+((y-52)/20)**2)) * (.5+grat*.5);
  const huegel = .1 + .22*kl(n+.35);
  return kl(.02 + st(0,14,land) * (huegel+berge) * (.16+.84*st(0,15,tal)), .01, 1.2);
}

const STUFEN = [[0,[214,224,200]],[.12,[222,227,198]],[.28,[218,212,180]],[.48,[200,188,162]],[.68,[190,184,174]],[.86,[226,230,232]],[1.2,[250,252,253]]];
const farbe = h => { for (let i=1;i<STUFEN.length;i++) if (h<=STUFEN[i][0]) { const [a,A]=STUFEN[i-1],[b,B]=STUFEN[i],t=(h-a)/(b-a); return [A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t]; } return STUFEN.at(-1)[1]; };

// sicht: {s, ox, oy} — Bildschirm = Karte * s + o
export function zeichne(canvas, W, H, sicht) {
  const dpr = Math.min(2, window.devicePixelRatio||1), w = Math.round(W*dpr), h = Math.round(H*dpr);
  canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d'), img = c.createImageData(w,h), D = img.data;
  const g = Math.max(3, Math.round(2.4*dpr)), gw = Math.ceil(w/g)+3, gh = Math.ceil(h/g)+3, G = new Float32Array(gw*gh);
  const S = sicht.s*dpr, X = sicht.ox*dpr, Y = sicht.oy*dpr;
  for (let j=0;j<gh;j++) for (let i=0;i<gw;i++) G[j*gw+i] = hoehe((i*g-X)/S, (j*g-Y)/S);
  // Steigung an den Gitterpunkten, damit die Schummerung weich bleibt
  const GX = new Float32Array(gw*gh), GY = new Float32Array(gw*gh);
  for (let j=0;j<gh;j++) for (let i=0;i<gw;i++) { const q=j*gw+i, l=i?q-1:q, r=i<gw-1?q+1:q, o=j?q-gw:q, n=j<gh-1?q+gw:q; GX[q]=(G[r]-G[l])/((r-l)*g); GY[q]=(G[n]-G[o])/((n-o)/gw*g); }
  const L = .07, li = dpr*.55;
  for (let y=0,p=0;y<h;y++) {
    const gy=y/g, j=gy|0, v=gy-j;
    for (let x=0;x<w;x++,p+=4) {
      const gx=x/g, i=gx|0, u=gx-i, q=j*gw+i, a=G[q],b=G[q+1],e=G[q+gw],f=G[q+gw+1];
      const z=(a*(1-u)+b*u)*(1-v)+(e*(1-u)+f*u)*v, k0=(1-u)*(1-v),k1=u*(1-v),k2=(1-u)*v,k3=u*v, dx=GX[q]*k0+GX[q+1]*k1+GX[q+gw]*k2+GX[q+gw+1]*k3, dy=GY[q]*k0+GY[q+1]*k1+GY[q+gw]*k2+GY[q+gw+1]*k3;
      let R,Gr,B;
      if (z<0) { const t=Math.min(1,-z*2.2); R=176-46*t; Gr=207-34*t; B=214-26*t;
        const l=Math.abs((-z*7)%1-.5)<.04; if (l) { R-=9;Gr-=6;B-=5; } if (z>-.012) { R=96;Gr=132;B=142; }
      } else {
        [R,Gr,B]=farbe(z);
        const li2 = kl(1+(-dx*.75-dy*.75)*-S*2.1,.62,1.2); R*=li2; Gr*=li2; B*=li2*.4+.6*Math.min(1.08,li2+.05);
        const k=z/L, ab=Math.abs(k-Math.round(k))/(Math.hypot(dx,dy)/L+1e-6), stark=Math.round(k)%4===0;
        if (z>.05 && ab<li*1.4) { const t=(stark?.42:.22)*kl(1.4-ab/li); R=R*(1-t)+118*t; Gr=Gr*(1-t)+88*t; B=B*(1-t)+58*t; }
      }
      D[p]=R; D[p+1]=Gr; D[p+2]=B; D[p+3]=255;
    }
  }
  c.putImageData(img,0,0);
  c.setTransform(S,0,0,S,X,Y);
  const linie = (l,b0,b1) => { c.strokeStyle='#5E96A8'; c.lineCap='round'; for (let i=1;i<l.length-1;i++) { const m0=[(l[i-1][0]+l[i][0])/2,(l[i-1][1]+l[i][1])/2], m1=[(l[i][0]+l[i+1][0])/2,(l[i][1]+l[i+1][1])/2]; c.lineWidth=b0+(b1-b0)*i/l.length; c.beginPath(); c.moveTo(...m0); c.quadraticCurveTo(...l[i],...m1); c.stroke(); } };
  linie(ZUFLUSS,.35,.7); linie(OSTBACH,.3,.65); linie(FLUSS,.5,1.9);
  // Wald als Baumsignaturen, Moor als Striche
  for (let i=0;i<340;i++) { const x=62+hash(i,1)*46, y=28+hash(i,2)*42, d=Math.hypot((x-85)/22,(y-47)/20)+hash(i,4)*.35, z=hoehe(x,y);
    if (d>1||z<.06||strecke(x,y,OSTBACH)<1.6) continue; c.fillStyle='rgba(70,104,74,.5)'; c.beginPath(); c.moveTo(x,y-1.1); c.lineTo(x+.62,y+.6); c.lineTo(x-.62,y+.6); c.fill(); }
  c.strokeStyle='rgba(74,120,132,.6)'; c.lineWidth=.22;
  for (let i=0;i<60;i++) { const x=8+hash(i,7)*24, y=52+hash(i,8)*20; if (Math.hypot((x-19)/12,(y-62)/9)>1||hoehe(x,y)<.02) continue; c.beginPath(); c.moveTo(x-1.1,y); c.lineTo(x+1.1,y); c.moveTo(x-.5,y+.6); c.lineTo(x+.6,y+.6); c.stroke(); }
}
