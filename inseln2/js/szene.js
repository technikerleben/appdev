import { INSEL_IDS } from './daten.js';
import { jahreszeit, helfer } from './modell.js';
import { ursprung, kontor, form, orte, wege, kurs, position, schiffsort } from './welt.js';

const atlas=new Image();
atlas.src=new URL('../atlas.webp',import.meta.url);
await atlas.decode();
const motiv={haus:0,meister:1,fischerei:2,holzfaeller:3,steinbruch:4,schaeferei:5,kornfeld:6,baeckerei:7,lager:8,leuchtturm:9,kontor:10,schiff:11};
function sprite(c,k,x,y,w,h=w,spiegel=false) {
  const a=atlas.width/4;
  c.save(); c.translate(x,y); if(spiegel)c.scale(-1,1);
  c.drawImage(atlas, k%4*a+1,Math.floor(k/4)*a+1,a-2,a-2,-w/2,-h/2,w,h); c.restore();
}
export const mini = {};
for(const [name,k] of Object.entries(motiv)){
  const el=document.createElement('canvas'); el.width=el.height=144;
  sprite(el.getContext('2d'),k,72,72,144); mini[name]=el.toDataURL();
}
function fleck(c,x,y,rx,ry,f) {
  c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fillStyle=f; c.fill();
}
function strich(c,p,f,w) { c.lineCap=c.lineJoin='round'; c.strokeStyle=f; c.lineWidth=w; c.stroke(p); }
function linie(c,x,y,u,v,f,w){
  const p=new Path2D(); p.moveTo(x,y); p.lineTo(u,v); strich(c,p,f,w);
}
function saat(n) { return ()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296); }
function weich(punkte){
  const p=new Path2D(), l=punkte.length;
  for(let n=0;n<l;n++){
    const [x,y]=punkte[n],[u,v]=punkte[(n+1)%l];
    if(!n)p.moveTo((x+u)/2,(y+v)/2);
    const [a,b]=punkte[(n+2)%l]; p.quadraticCurveTo(u,v,(u+a)/2,(v+b)/2);
  }
  p.closePath();return p;
}
// Gezeichnete Küsten mit Buchten und Vorsprüngen. Felsen, Wald, Wiesen und
// Schaum werden nur beim Jahreszeitenwechsel neu in den Hintergrund gemalt.
const ufer = {
  tannhorn:[[24,348],[13,301],[47,276],[29,237],[31,204],[69,197],[53,143],[85,114],[96,79],[145,73],[122,24],[197,9],[261,19],[285,61],[267,92],[360,85],[400,142],[377,204],[406,239],[383,285],[408,328],[371,345],[379,401],[307,436],[265,433],[215,463],[176,437],[119,460],[75,417],[29,412],[59,358]],
  witthall:[[16,321],[61,281],[25,243],[55,193],[25,122],[90,127],[108,76],[170,5],[239,14],[320,22],[281,85],[368,125],[396,189],[347,206],[410,240],[392,310],[393,376],[345,430],[301,401],[247,452],[183,465],[144,435],[69,425],[51,366]],
  halmerau:[[10,329],[26,229],[84,190],[50,157],[100,91],[174,90],[148,32],[215,17],[270,70],[302,103],[379,94],[393,187],[371,226],[418,287],[383,308],[396,401],[309,419],[274,453],[221,441],[199,472],[114,444],[36,411],[65,384]]
};
function boden(id,j,wild) {
  const el=document.createElement('canvas'), c=el.getContext('2d');
  el.width=1120;el.height=1350;c.scale(2,2);c.translate(70,80);
  const nr=INSEL_IDS.indexOf(id), rnd=saat(91+nr), wald=!nr, weiss=nr===1, winter=j===3;
  const punkte=ufer[id].map(p=>form(id,...p)), land=weich(punkte);
  for (const [breite,farbe] of [[108,'#34cbb31c'],[76,'#44e8be33'],[48,'#72e9c774'],[31,'#b4f1dcb0'],[25,'#efffffda'],[20,'#e1c994'],[15,'#ffe7b0']]) strich(c,land,farbe,breite);
  for(let k=0;k<1900;k++){
    const x=rnd()*510-45,y=rnd()*535-38;
    c.lineWidth=44;
    if(c.isPointInStroke(land,2*(x+70),2*(y+80)))fleck(c,x,y,1+rnd()*3,.45+rnd(),rnd()<.7?'#ffffffaa':'#6d826f60');
  }
  c.save();c.translate(0,9);strich(c,land,'#876044a8',6);c.fillStyle='#998161';c.fill(land);c.restore();
  strich(c,land,winter?'#f2ffff':'#b4b55e',5);
  const g=c.createLinearGradient(94,0,270,440);
  const farben=winter?['#c2d8d1','#fbfcf1','#c4dedf']:j===2?['#957238','#dbad46','#aba54c']:wald?['#397d53','#acd355','#6caa47']:weiss?['#86b78d','#bcdc78','#72ac71']:['#a8b94f','#f4d773','#b0c454'];
  farben.forEach((f,i)=>g.addColorStop(i/2,f));c.fillStyle=g;c.fill(land);
  c.save(); c.clip(land);
  for(let i=0;i<6500;i++){
    const x=rnd()*420,y=rnd()*460,l=i<280?5+rnd()*28:rnd()*2.6;
    fleck(c,x,y,l,l*.59,rnd()>.44?'#ffffd52a':'#2e694723');
  }
  for(let i=0;i<270;i++){
    const x=rnd()*410,y=rnd()*450;
    for(let k=0;k<4;k++)fleck(c,x+rnd()*8,y+rnd()*6,.55+rnd()*.85,1,i%4?'#fff5b2ab':'#ffb875');
  }
  c.restore();
  const slots=wild?[]:[...orte[id],kontor], deko=[];
  if(wild&&nr===2) {
    c.save();c.clip(land);
    for(const [x,y,a] of [[121,210,.26],[225,169,-.22],[185,336,-.4],[260,350,.27]]){
      c.save();c.translate(x,y);c.rotate(a);
      c.fillStyle=j===3?'#d8ceb6':'#be8637';c.fillRect(-39,-30,78,59);
      for(let m=-36;m<39;m+=6)linie(c,m,-29,m,28,winter?'#f2eddb':'#ffce57',4);
      c.restore();
    }
    c.restore();
  }
  for(let i=0;i<600;i++){
    const x=rnd()*432-6, y=rnd()*466, size=15+rnd()*(wald?54:weiss?60:34);
    const drin=c.isPointInPath(land,2*(x+70),2*(y+80));
    c.lineWidth=20;
    const rand=c.isPointInStroke(land,2*(x+70),2*(y+80));
    if((!drin&&!rand)||(wild&&nr===2&&!rand&&rnd()<.91)||slots.some(([u,v])=>Math.hypot(x-u,y-v)<22+size*.37)||deko.some(([u,v,w])=>Math.hypot(x-u,y-v)<(w+size)*.29))continue;
    const typ=weiss?(rand||rnd()<.48?15:13):wald?(rand&&rnd()<.43?14:12):(rand&&rnd()<.35?15:13);
    deko.push([x,y,weiss&&typ===13?size*.42:size,typ]);
  }
  for(const [x,y,size,k] of deko.sort((a,b)=>a[1]-b[1])){
    fleck(c,x+3,y+size*.28,size*.48,size*.19,'#153f314a');
    if((j===2||winter)&&k<14)c.filter=winter?'saturate(.38) brightness(1.35)':'hue-rotate(-35deg)';
    sprite(c,k,x,y,size,size,x%2>1); c.filter='none';
  }
  return el;
}
const fond=new Map();
function chemin(c,points,breite){
  const p=new Path2D();let a;
  points.forEach(([x,y],n)=>{
    if(!n)p.moveTo(x,y);
    else p.quadraticCurveTo((a[0]+x)/2+7*Math.sin(n*2),(a[1]+y)/2+7*Math.cos(n*4),x,y);
    a=[x,y];
  });
  strich(c,p,'#7c5e304f',breite+2);strich(c,p,'#eacf8d',breite);
  c.setLineDash([2,5]);strich(c,p,'#fff4c599',1.8);c.setLineDash([]);
}
function kai(c,id){
  c.save();c.translate(...kontor);if(id==='witthall')c.scale(-1,1);
  for(let j=0;j<14;j++){
    const x=j*6,y=j*3+12;
    linie(c,x-4,y+11,x+10,y-4,'#613a23',7);
    linie(c,x-4,y+8,x+10,y-7,j%2?'#bb753d':'#dda45f',6);
    if(j%4===1)for(const d of [-1,1]){
      linie(c,x+3+d*9,y-d*8,x+3+d*9,y-d*8-9,'#694631',4);
      fleck(c,x+3+d*9,y-d*8-9,2.4,1.4,'#f3d09b');
    }
  }
  c.restore();
}
function ort(c,id,s,z,detail,demo){
  const i=s.inseln[id], pl=orte[id], j=jahreszeit(s);
  c.save();c.translate(...ursprung[id]);
  const wild=!i.besiedelt&&!demo;
  if(fond.get(id)?.j!==j||fond.get(id)?.wild!==wild)fond.set(id,{j,wild,el:boden(id,j,wild)});
  c.drawImage(fond.get(id).el,-70,-80,560,675);
  if(wild){c.restore();return;}
  kai(c,id);
  const platz=n=>[pl[n][0],pl[n][1]+11];
  const vorbild=[2,2,0,3,1,7,0,0,1,0,9,0,1,8,0,0,8,1,0,5,0,0,1,0];
  const belegt=n=>demo||i.plaetze[n];
  for(const weg of wege){
    for(let k=1;k<weg.length;k++){
      const a=weg[k-1],b=weg[k];
      if(belegt(a)||belegt(b)||detail)chemin(c,[platz(a),...(a===0?[kontor]:[]),platz(b)],belegt(a)&&belegt(b)?7:3);
    }
  }
  if(i.plaetze.some(Boolean)||demo) chemin(c,[kontor,...[5,4,8,12].map(platz)],i.aufzug?9:5);
  const objekte=[[...kontor,10,-1]];
  for(let n=0;n<pl.length;n++){
    const b=i.plaetze[n];
    if(belegt(n))objekte.push([...pl[n],demo?vorbild[n]:motiv[b.stufe===2?'meister':b.typ],n]);
  }
  for(const [x,y,k,n] of objekte.sort((a,b)=>a[1]-b[1])){
    const w=n<0?(s.meisterei===id?82:72):k===9?69:56;
    fleck(c,x+4,y+w*.25,w*.51,w*.19,'#16372855');
    sprite(c,k,x,y-5,w,w*.97);
    if((k===7||k===0||k===1)&&z)for(let l=0;l<4;l++){
      const a=(z*.44+l/4)%1;
      fleck(c,x-9+a*11,y-26-a*25,2+4*a,2+4*a,'rgba(255,255,255,'+(.68*(1-a))+')');
    }
    const b=i.plaetze[n];
    if(n>=0&&detail&&b){
      if(b.halt){fleck(c,x+16,y-21,9,9,'#a6442e');c.fillStyle='white';c.font='bold 14px sans-serif';c.fillText('!',x+14,y-16);}
      else if(b.phase){
        linie(c,x-14,y+20,x+14,y+20,'#294c42',6);
        linie(c,x-14,y+20,x-14+b.p*28,y+20,b.phase==='trage'?'#ffcd5d':'#a7f173',3);
        if(helfer(i,n).length)fleck(c,x+20,y+20,3,3,'#fff397');
      }
    }
  }
  if(detail)for(const [n,b] of i.plaetze.entries())if(b?.phase==='trage'){
    const [x,y]=position([platz(n),kontor],b.p);
    fleck(c,x,y,3,5,'#8e3e28');fleck(c,x,y-6,3,3,'#ffe4b9');
  }
  c.restore();
}
const wellen=[];
const rnd=saat(975);
for(let k=0;k<2900;k++)wellen.push([rnd()*2380-690,rnd()*2560-630,2+rnd()*20,rnd()*6]);
function meer(c,cam,z,sturm){
  const {w,h,x,y,k}=cam, links=x-w/(2*k),oben=y-h/(2*k);
  const g=c.createLinearGradient(0,oben,0,oben+h/k);
  g.addColorStop(0,sturm?'#4c7887':'#278ea8');g.addColorStop(.45,sturm?'#34607a':'#167f9d');g.addColorStop(1,sturm?'#154664':'#0a567b');
  c.fillStyle=g;c.fillRect(links-2,oben-2,w/k+4,h/k+4);
  for(const [u,v,r,p] of wellen){
    if(u<links-50||u>links+w/k+50||v<oben-30||v>oben+h/k+30)continue;
    const a=Math.sin(z*.85+p),b=u+7*a;
    fleck(c,b,v,r*1.6,1+r*.22,p<3?'#a1f3eb12':'#06396110');
    if(p<3.6)linie(c,b-r*.5,v,b+r*.6,v-.8,'rgba(212,255,255,'+(.24+.2*a)+')',1+r/17);
  }
}
function route(c,s,a,b){
  const p=new Path2D(),fahrt=s.schiff;
  for(const [x,y] of kurs(a,b))p.lineTo(x,y);
  c.setLineDash([3,14]);strich(c,p,[a,b].includes(fahrt.ziel)&&[a,b].includes(fahrt.von)?'#ffed9a':'#e4faff9a',4);c.setLineDash([]);
}
export function zeichne(c,cam,s,z,detail,demo){
  const {w,h,x,y,k,d}=cam;
  c.setTransform(d*k,0,0,d*k,d*(w/2-x*k),d*(h/2-y*k));
  meer(c,cam,z,s.sturm);
  if(!demo){
    for(const [u,v,r] of [[653,129,47],[706,141,24],[607,189,16],[818,269,23],[109,625,27],[147,610,14],[853,1100,46],[889,1122,19],[785,1189,17]]){
      fleck(c,u,v+3,r*1.35,r*.55,'#5fe9cb31');
      fleck(c,u,v+3,r*.88,r*.4,'#a4edd768');
      fleck(c,u,v+3,r*.58,r*.25,'#effcdbb5');
      sprite(c,14,u,v-r*.22,r,r*.79);
    }
    route(c,s,'tannhorn','witthall');route(c,s,'witthall','halmerau');
    if(s.schiff.ziel&&![s.schiff.von,s.schiff.ziel].includes('witthall'))route(c,s,'tannhorn','halmerau');
  }
  for(const id of INSEL_IDS){
    const [u,v]=ursprung[id];
    if(Math.abs(x-u-210)>w/(2*k)+280||Math.abs(y-v-250)>h/(2*k)+350)continue;
    ort(c,id,s,z,detail===id,demo);
  }
  const [a,b,links]=schiffsort(s.schiff),l=Math.max(87,58/k)*(1+.12*(s.schiff.ausbau-1));
  for(let i=0;i<3;i++)fleck(c,a,b+l*.34,l*(.4+i*.07),l*(.09+i*.025),i?'#ddffff36':'#12365284');
  sprite(c,11,a,b+Math.sin(z*1.8)*2,l,l*.98,links);
  if(z&&!s.sturm)for(let i=0;i<6;i++){
    const u=475+Math.cos(z*.13+i*.08)*240+(i%3)*15,v=602+Math.sin(z*.13+i*.08)*95+i*2;
    const flap=3*Math.cos(z*4+i);
    for(const side of [-1,1]){
      const wing=new Path2D();wing.moveTo(u,v);wing.quadraticCurveTo(u+side*3,v-4,u+side*8,v-2+flap);
      strich(c,wing,'#13415970',3.3);strich(c,wing,'#fffbea',1.8);
    }
  }
  if(s.sturm||jahreszeit(s)===3){
    c.setTransform(d,0,0,d,0,0);
    for(let i=0;i<100;i++){
      const u=(i*101+z*28)%w,v=(i*233+z*(s.sturm?320:37))%h;
      linie(c,u,v,u+(s.sturm?6:1),v-(s.sturm?13:1),'#ffffff85',1.8);
    }
  }
}
