/* Gäste: Tiere, die kommen, wenn im Garten das Richtige steht. Nur Regeln, ohne Grafik. Die Bilder baut gaestebild.js, das Fenster gaestebuch.js.
   g.gaeste = {heute, buch, warte, neu, geduld}
   heute   wer heute da ist: [[Kennung, Beet, Platz]], ohne Beet und Platz an seinem festen Ort
   buch    {Kennung: [Besuche, Tag des ersten Eintrags]}. Hinein kommt ein Gast erst, wenn man ihn antippt
   warte   Nächte, bis sich der nächste unbekannte Gast zeigen darf. neu: Er war schon da, wurde aber noch nicht angetippt
   geduld  {Kennung: Nächte}, die auf einen seltenen Falter gewartet wurde, obwohl alles für ihn da ist */
import {ARTEN,HANDEL,istRar} from './sorten.js';
const ist=(...l)=>k=>l.includes(k.slice(0,2));
/* Eine selbst gekreuzte Sorte in dieser Farbe. Herkunft steht im Samenbuch */
const gekreuzt=(a,farbe)=>{const f=ARTEN[a].farben.findIndex(q=>q[0]===farbe);return(k,g)=>k.slice(0,2)===a&&+k[2]===f&&!!g.buch[k]?.e};
/* passt: an welcher reifen Pflanze sitzt er? da: was es sonst noch braucht. ort: fester Ort statt eines Beets. nacht: nur in der Nachtansicht zu sehen.
   selten: kommt nur zu eigenen Kreuzungen. mag: Hinweis im Gästebuch. Kennungen nie ändern, sie stehen im Spielstand */
export const GAESTE=[
 {id:'hummel',name:'Hummel',passt:ist('to','sb'),mag:'Mag reife Tomaten und Salbei.',text:'Sie brummt so tief, dass die Blätter zittern.'},
 {id:'marien',name:'Marienkäfer',passt:ist('pa','ch'),mag:'Sucht an Paprika und Chili nach Blattläusen.',text:'Sieben Punkte, und alle sitzen ordentlich.'},
 {id:'stieglitz',name:'Stieglitz',passt:ist('so'),mag:'Pickt Kerne aus reifen Sonnenblumen.',text:'Er turnt kopfüber an der Blüte und lässt die Schalen fallen.'},
 {id:'libelle',name:'Libelle',ort:'teich',da:g=>g.besitz.teich,mag:'Braucht einen Teich.',text:'Sie steht still in der Luft und ist im nächsten Moment woanders.'},
 {id:'hoernchen',name:'Eichhörnchen',ort:'futterhaus',da:(g,l)=>g.besitz.futterhaus&&l.some(ist('so')),mag:'Kommt ans Vogelfutterhäuschen, wenn auch Sonnenblumen reif sind.',text:'Es vergräbt einen Kern und sieht sich dabei dreimal um.'},
 {id:'igel',name:'Igel',ort:'weg',nacht:true,da:g=>g.besitz.komposter,mag:'Kommt nachts, wenn es einen Komposter gibt.',text:'Er schnauft lauter, als man es ihm zutraut.'},
 {id:'fledermaus',name:'Fledermaus',ort:'luft',nacht:true,da:g=>g.besitz.laterne||g.besitz.kette,mag:'Jagt nachts im Schein von Laternen oder Lichterkette.',text:'Sie fliegt enge Kurven um das Licht und stößt nirgends an.'},
 {id:'weissling',name:'Kohlweißling',falter:true,passt:ist('ra'),mag:'Sitzt gern an reifen Radieschen.',text:'Radieschen sind mit Kohl verwandt. Er weiß das.'},
 {id:'zitrone',name:'Zitronenfalter',falter:true,passt:ist('ko'),mag:'Mag Kosmeen.',text:'Er sieht aus wie ein Blatt, bis er losfliegt.'},
 {id:'pfauenauge',name:'Tagpfauenauge',falter:true,passt:ist('da'),mag:'Mag Dahlien.',text:'Vier Augen auf den Flügeln, und keines davon sieht etwas.'},
 {id:'fuchs',name:'Kleiner Fuchs',falter:true,passt:ist('mg'),mag:'Mag Margeriten.',text:'Er klappt die Flügel auf und wärmt sich in der Sonne.'},
 {id:'schwalbe',name:'Schwalbenschwanz',falter:true,passt:ist('mh','pe'),mag:'Mag Möhren und Petersilie.',text:'Seine Raupen fressen Möhrenkraut. Er selbst ist nur zu Besuch.'},
 {id:'distel',name:'Distelfalter',falter:true,passt:ist('ri'),mag:'Mag Ringelblumen.',text:'Solche Falter fliegen bis nach Afrika. Dieser macht hier Pause.'},
 {id:'blaeuling',name:'Bläuling',falter:true,passt:ist('sl'),mag:'Mag blühenden Schnittlauch.',text:'Er ist kaum größer als die Blüte, auf der er sitzt.'},
 {id:'schwaenzchen',name:'Taubenschwänzchen',falter:true,passt:ist('la'),mag:'Mag Lavendel.',text:'Es steht in der Luft wie ein Kolibri und trinkt mit langem Rüssel.'},
 {id:'admiral',name:'Admiral',falter:true,selten:true,passt:gekreuzt('hb','aprikose'),mag:'Kommt nur zu aprikosenfarbenen Himbeeren, die du selbst gekreuzt hast.',text:'Reife Beeren sind ihm lieber als jede Blüte.'},
 {id:'apollo',name:'Apollofalter',falter:true,selten:true,passt:gekreuzt('ko','weinrot'),mag:'Kommt nur zu weinroten Kosmeen, die du selbst gekreuzt hast.',text:'Eigentlich lebt er im Gebirge. Für diese Blüte hat er den Weg gemacht.'},
 {id:'trauermantel',name:'Trauermantel',falter:true,selten:true,passt:gekreuzt('bb','weiß'),mag:'Kommt nur zu weißen Brombeeren, die du selbst gekreuzt hast.',text:'Dunkler Samt mit hellem Saum. Auf den weißen Beeren sieht man ihn gut.'},
 {id:'schiller',name:'Schillerfalter',falter:true,selten:true,passt:gekreuzt('mo','violett'),mag:'Kommt nur zu violettem Mohn, den du selbst gekreuzt hast.',text:'Je nach Licht ist er braun oder leuchtend blau.'},
 {id:'totenkopf',name:'Totenkopfschwärmer',falter:true,selten:true,nacht:true,passt:gekreuzt('au','rosa'),mag:'Kommt nur nachts und nur zu rosa Auberginen, die du selbst gekreuzt hast.',text:'Stört man ihn, piept er wie eine Maus.'},
 {id:'himmel',name:'Himmelsfalter',falter:true,selten:true,passt:(k,g)=>istRar(k)&&!!g.buch[k]?.e,mag:'Kommt nur zu Sorten, die du mit einer Rarität vom Händler gekreuzt hast.',text:'Er kommt von sehr weit her. Der Händler will nichts davon wissen.'}];
export const GAST=Object.fromEntries(GAESTE.map(q=>[q.id,q]));
/* Nach so vielen Besuchen zieht ein Gast ein. AMTAG: so viele sind höchstens gleichzeitig zu sehen, damit das Handy flüssig bleibt */
export const BLEIBT=3,AMTAG=4,NACHTS=2,PAUSE=[3,5],GEDULD=3;
export const neueGaeste=()=>({heute:[],buch:{},warte:1,neu:'',geduld:{}});
const gaeste=g=>g.gaeste??=neueGaeste();
export const heute=g=>gaeste(g).heute,bekannt=(g,id)=>gaeste(g).buch[id],wohnt=(g,id)=>bekannt(g,id)?.[0]>=BLEIBT;
export const zahl=g=>Object.keys(gaeste(g).buch).length;
const mische=(l,zufall)=>{const r=[...l];for(let i=r.length;i-->1;){const j=zufall()*(i+1)|0;[r[i],r[j]]=[r[j],r[i]]}return r};
/* Am Morgen. steht: reife Pflanzen [[Beet, Platz, Sorte]], die schon am Abend reif waren und noch da sind.
   Ergebnis: {neu: unbekannte Gäste, eingezogen: wer heute zum dritten Mal kommt} */
export function gaesteMorgen(g,steht,zufall=Math.random){const q=gaeste(g),sorten=steht.map(p=>p[2]),r={neu:[],eingezogen:[]},
  plaetze=new Map(GAESTE.map(a=>[a.id,a.passt?steht.filter(p=>a.passt(p[2],g)):[]])),lockt=a=>a.passt?plaetze.get(a.id).length>0:!!a.da(g,sorten),voll={};q.heute=[];
 const komm=a=>{const n=a.nacht?'n':'t',p=plaetze.get(a.id).filter(p=>!q.heute.some(h=>h[1]===p[0]&&h[2]===p[1]));if((voll[n]||0)>=(a.nacht?NACHTS:AMTAG))return false;voll[n]=(voll[n]||0)+1;const o=p[zufall()*p.length|0];q.heute.push(o?[a.id,o[0],o[1]]:[a.id]);return true};
 /* Unbekannte zuerst. Die häufigen zeigen sich mit Abstand, einer nach dem anderen. Wer nicht angetippt wurde, kommt am liebsten gleich wieder */
 const fremd=GAESTE.filter(a=>!q.buch[a.id]&&lockt(a)),oft=fremd.filter(a=>!a.selten);q.warte=Math.max(0,q.warte-1);
 if(!q.warte&&oft.length){const a=oft.find(a=>a.id===q.neu)??oft[zufall()*oft.length|0];q.neu=a.id;if(komm(a))r.neu.push(a.id)}
 /* Ein seltener Falter lässt nicht lange auf sich warten, wenn seine Sorte da ist */
 for(const a of fremd.filter(a=>a.selten)){const n=q.geduld[a.id]=(q.geduld[a.id]||0)+1;if(n>=GEDULD||zufall()<.5){if(komm(a))r.neu.push(a.id);break}}
 for(const a of mische(GAESTE.filter(a=>q.buch[a.id]),zufall)){const b=q.buch[a.id],da=b[0]>=BLEIBT;if(da?zufall()<.6:lockt(a)&&zufall()<.5)if(komm(a)&&!da&&++b[0]===BLEIBT)r.eingezogen.push(a.id)}
 return r}
/* Angetippt: Der Gast kommt ins Gästebuch. Ergebnis: true beim ersten Mal */
export function eintragen(g,id,tag,zufall=Math.random){const q=gaeste(g);if(q.buch[id])return false;q.buch[id]=[1,tag];delete q.geduld[id];if(!GAST[id].selten){q.neu='';q.warte=PAUSE[0]+(zufall()*(PAUSE[1]-PAUSE[0]+1)|0)}return true}
/* Sorten, die man für seltene Falter kreuzen muss, gibt der Einkauf nie her. Ein Test prüft das */
export const imHandel=a=>HANDEL.some(k=>a.passt?.(k,{buch:{[k]:{e:[k,k]}}}));
