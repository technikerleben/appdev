// Rechnet aus einem Startwert die ganze Geschichte aus. Alles Weitere liest nur noch darin.
import { GESETZE, wende, gleich, glaette, sprechbar, einpassen, wortAbstand, schreibe, silben } from './laute.js';
import { ORTE, WEGE, WOERTER, NEUES, WORT, SINN, ENDE, GRUENDUNG, NAMEN, ERSTE_WELT, VORGABEN } from './welt.js';

export function zufall(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a>>>15, 1|a); t = t + Math.imul(t ^ t>>>7, 61|t) ^ t; return ((t ^ t>>>14)>>>0) / 4294967296; };
}
const SCHRITT = 10, GENERATION = 130, SPERRE = 700;
const NACHBARN = {};
for (const [a,b,n] of WEGE) { (NACHBARN[a] ??= []).push([b,n]); (NACHBARN[b] ??= []).push([a,n]); }

export function erzaehle(seed) {
  const r = zufall(seed), waehle = l => l[Math.floor(r()*l.length)];
  const doerfer = {}, chronik = [], plan = [];
  let etymon = 0;
  if (seed === ERSTE_WELT) for (const [jahr, ort, gesetz] of VORGABEN) plan.push({ jahr, art:'welle', ort, gesetz });
  const melde = e => { e.nr = chronik.length; chronik.push(e); return e; };

  // Ein Eintrag im Lebenslauf eines Worts: { jahr, art, form, etym, ... }
  const jetzt = (d, s) => { const l = d.woerter[s]; return l && l[l.length-1]; };
  const setze = (d, s, e) => (d.woerter[s] ??= []).push(e);
  const komposition = (d, teile) => {
    const f = teile.map(t => jetzt(d,t)?.form); if (f.some(x => !x)) return null;
    const w = glaette(f.flat()); return sprechbar(w) ? w : glaette([...f[0], 'e', ...f[1]]);
  };
  const gruende = (id, jahr, eltern) => {
    const d = { id, jahr, eltern: eltern?.id, woerter:{}, gesetze:{}, sinn:{}, name:[], hang:{} };
    // Jede Gegend hat ihr eigenes Ohr: manche Moden liegen ihr, andere kommen dort nie an
    for (const g of GESETZE) { const x = r(); d.hang[g.id] = x<.5 ? 0 : x<.85 ? 1 : 3; }
    if (eltern) {
      for (const s in eltern.woerter) { const e = jetzt(eltern,s); d.woerter[s] = [{ jahr, art:'mit', form:e.form, etym:e.etym }]; }
      Object.assign(d.gesetze, eltern.gesetze); Object.assign(d.sinn, eltern.sinn);
    } else for (const w of WOERTER) d.woerter[w.s] = [{ jahr:0, art:'ur', form:w.form.split(' '), etym:'u:'+w.s }];
    const teile = eltern ? NAMEN[id] : GRUENDUNG;
    d.nameTeile = teile.map(s => ({ s, form: jetzt(d,s).form, etym: jetzt(d,s).etym }));
    d.name.push({ jahr, form: komposition(d, teile) });
    doerfer[id] = d;
    if (eltern) melde({ jahr, art:'gruendung', ort:id, von:eltern.id });
  };
  gruende('ursprung', 0);

  const verstaendnis = (a, b) => {
    let n=0, ok=0;
    for (const w of WOERTER) { n++; if (verstanden(jetzt(a,w.s), jetzt(b,w.s))) ok++; }
    return ok/n;
  };
  const dubletten = d => {
    const m = new Map();
    for (const s in d.woerter) { const k = schreibe(jetzt(d,s).form); (m.get(k) ?? m.set(k,[]).get(k)).push(s); }
    return [...m.values()].filter(g => g.length>1);
  };

  const pruefe = (d, jahr) => { // nach jeder Änderung: Unfälle suchen
    for (const g of dubletten(d)) {
      const k = d.id+g.slice().sort().join();
      if (d['z'+k]) continue; d['z'+k] = true;
      const nah = g.some((a,i) => g.some((b,j) => j>i && WORT[a].feld && WORT[a].feld===WORT[b].feld));
      melde({ jahr, art:'zusammenfall', ort:d.id, woerter:g.slice(), form:jetzt(d,g[0]).form });
      if (r() < (nah ? .9 : .5)) plan.push({ jahr: jahr+20+Math.floor(r()*6)*10, art:'reparatur', ort:d.id, woerter:g.slice() });
    }
    for (const s in d.woerter) { const e = jetzt(d,s);
      if (e.form.length<=2 && !e.gemerkt) { e.gemerkt = true; if (r()<.6) plan.push({ jahr: jahr+20+Math.floor(r()*8)*10, art:'reparatur', ort:d.id, woerter:[s], kurz:true }); } }
  };

  const lautwandel = (d, gesetz, jahr, von) => {
    const betroffen = [], neu = {};
    for (const s in d.woerter) { const e = jetzt(d,s), n = wende(gesetz, e.form); if (!gleich(n,e.form)) { betroffen.push(s); neu[s]=n; } }
    if (betroffen.length < 3) return false;
    // Ein Gesetz, das zu viel auf einmal gleich macht, setzt sich nicht durch
    const vorher = Object.keys(d.woerter).length - new Set(Object.keys(d.woerter).map(s=>schreibe(jetzt(d,s).form))).size;
    const nachher = Object.keys(d.woerter).length - new Set(Object.keys(d.woerter).map(s=>schreibe(neu[s]||jetzt(d,s).form))).size;
    if (nachher - vorher > 4) return false;
    const ev = melde({ jahr, art:'laut', ort:d.id, gesetz:gesetz.id, von, woerter:betroffen, alt:betroffen.map(s=>jetzt(d,s).form), neu:betroffen.map(s=>neu[s]) });
    for (const s of betroffen) setze(d, s, { jahr, art:'laut', gesetz:gesetz.id, form:neu[s], etym:jetzt(d,s).etym, ev:ev.nr });
    const nn = d.name[d.name.length-1].form, nm = wende(gesetz, nn);
    if (!gleich(nn,nm)) d.name.push({ jahr, form:nm });
    d.gesetze[gesetz.id] = jahr;
    pruefe(d, jahr);
    for (const [nid, naehe] of NACHBARN[d.id]) {
      const nb = doerfer[nid]; if (!nb || nid===von) continue;
      if (nb.hang[gesetz.id] && r() < .7 * naehe * Math.min(1, .25 + verstaendnis(d,nb))) plan.push({ jahr: jahr+20+Math.floor(r()*5)*10, art:'welle', ort:nid, gesetz:gesetz.id, von:d.id });
    }
    return true;
  };

  const entlehne = (d, s, geber, jahr, grund, mit) => {
    const inv = new Set(Object.keys(d.woerter).flatMap(k => jetzt(d,k).form));
    const g = jetzt(geber,s), form = einpassen(g.form, inv);
    if (!sprechbar(form)) return false;
    setze(d, s, { jahr, art:'lehn', form, etym:g.etym, von:geber.id, vonForm:g.form, grund, mit });
    melde({ jahr, art:'lehn', ort:d.id, wort:s, von:geber.id, form, vonForm:g.form, grund, mit });
    pruefe(d, jahr); return true;
  };

  const repariere = (p, jahr) => {
    const d = doerfer[p.ort];
    if (p.kurz ? jetzt(d,p.woerter[0]).form.length>2 : false) return;
    if (!p.kurz) { const f = schreibe(jetzt(d,p.woerter[0]).form); if (!p.woerter.every(s => schreibe(jetzt(d,s).form)===f)) return; }
    const s = waehle(p.woerter), alt = jetzt(d,s).form, mit = p.woerter.filter(x=>x!==s), grund = p.kurz ? 'kurz' : 'gleich';
    const geber = NACHBARN[d.id].map(n=>doerfer[n[0]]).filter(n => n && jetzt(n,s) && wortAbstand(jetzt(n,s).form, alt)>.3 && jetzt(n,s).form.length>2);
    const moegl = (WORT[s].ersatz||[]).map(t => ({ t, form:komposition(d,t) })).filter(o => o.form && silben(o.form)<=5);
    if (geber.length && (!moegl.length || r()<.3)) { if (entlehne(d, s, waehle(geber), jahr, grund, mit)) return; }
    if (!moegl.length) return;
    const o = waehle(moegl);
    const teile = o.t.map(t => ({ s:t, form:jetzt(d,t).form }));
    setze(d, s, { jahr, art:'neu', form:o.form, etym:'n'+(++etymon), teile, alt, grund, mit });
    melde({ jahr, art:'neu', ort:d.id, wort:s, form:o.form, teile, alt, grund, mit });
    pruefe(d, jahr);
  };

  const bruch = {}, n_da = new Set();
  const siedlungen = Object.entries(ORTE).filter(([,o])=>o.von).map(([id,o]) => ({ id, ...o, jahr: o.jahr + Math.floor(r()*5-2)*10 }));
  for (let jahr=SCHRITT; jahr<=ENDE; jahr+=SCHRITT) {
    for (const o of siedlungen) if (o.jahr===jahr) gruende(o.id, jahr, doerfer[o.von]);
    for (const n of NEUES) if (jahr>=n.jahr && !n_da.has(n.s) && doerfer[n.ort]) {
      n_da.add(n.s);
      const d = doerfer[n.ort];
      let teile = n.teile; if (teile.some(t => !jetzt(d,t))) teile = teile.map(t => jetzt(d,t) ? t : 'alt');
      const form = komposition(d, teile), tf = teile.map(t=>({ s:t, form:jetzt(d,t).form }));
      setze(d, n.s, { jahr, art:'neu', form, etym:'n'+(++etymon), teile:tf, grund:'erfunden' });
      melde({ jahr, art:'neu', ort:d.id, wort:n.s, form, teile:tf, grund:'erfunden' });
      pruefe(d, jahr);
    }
    for (let i=0;i<plan.length;i++) if (plan[i].jahr===jahr) {
      const p = plan[i], d = doerfer[p.ort];
      if (p.art==='welle') { const g = GESETZE.find(g=>g.id===p.gesetz); if (!(jahr-(d.gesetze[g.id]??-9999) < SPERRE)) lautwandel(d, g, jahr, p.von); }
      else repariere(p, jahr);
    }
    for (const id in doerfer) {
      const d = doerfer[id];
      if (jahr-d.jahr>=30 && r() < SCHRITT/GENERATION) {
        const kand = GESETZE.filter(g => d.hang[g.id] && !(jahr-(d.gesetze[g.id]??-9999) < SPERRE));
        for (let v=0; v<6; v++) {
          let x = r()*kand.reduce((a,g)=>a+g.g*d.hang[g.id],0), g = kand.find(g => (x-=g.g*d.hang[g.id])<0) || kand[0];
          if (lautwandel(d, g, jahr)) break;
        }
      }
      if (r() < SCHRITT/650) { // Bedeutung verschiebt sich
        const s = waehle(Object.keys(SINN));
        if (!d.sinn[s] && jahr-d.jahr>150) { d.sinn[s] = { jahr, d:SINN[s] }; melde({ jahr, art:'sinn', ort:id, wort:s, sinn:SINN[s], form:jetzt(d,s).form }); }
      }
      for (const n of NEUES) if (!jetzt(d,n.s)) for (const [nid,naehe] of NACHBARN[id]) {
        const g = doerfer[nid]; if (g && jetzt(g,n.s) && jahr-jetzt(g,n.s).jahr>=30 && r()<naehe*.12) { entlehne(d, n.s, g, jahr, 'neu'); break; }
      }
    }
    for (const [a,b] of WEGE) if (doerfer[a]&&doerfer[b]&&!bruch[a+b]) {
      if (verstaendnis(doerfer[a],doerfer[b]) < .35) { bruch[a+b]=jahr; melde({ jahr, art:'bruch', ort:a, von:b }); }
    }
  }
  return { seed, doerfer, chronik };
}

export const verstanden = (a, b) => !!a && !!b && wortAbstand(a.form, b.form) <= .3;

// ---- Lesen ----
export function stand(liste, jahr) {
  let e = null; if (liste) for (const x of liste) { if (x.jahr<=jahr) e = x; else break; } return e;
}
export const lebt = (g, id, jahr) => g.doerfer[id] && g.doerfer[id].jahr <= jahr;
export function verstehen(g, a, b, jahr) {
  let n=0, ok=0;
  for (const w of WOERTER) { n++; if (verstanden(stand(g.doerfer[a].woerter[w.s],jahr), stand(g.doerfer[b].woerter[w.s],jahr))) ok++; }
  return { ok, n };
}
// Ganzer Weg eines Worts zurück, über Umzüge und Entlehnungen hinweg
export function weg(g, ort, s, jahr) {
  const kette = []; let id = ort, bis = jahr;
  for (let schutz=0; schutz<20; schutz++) {
    const l = g.doerfer[id].woerter[s].filter(e => e.jahr<=bis);
    let i = l.length-1, sprung = null;
    for (; i>=0; i--) {
      const e = l[i];
      if (e.art==='mit') { kette.push({ ...e, ort:id, eltern:g.doerfer[id].eltern }); sprung = [g.doerfer[id].eltern, e.jahr]; break; }
      kette.push({ ...e, ort:id });
      if (e.art==='lehn') { sprung = [e.von, e.jahr]; break; }
      if (e.art==='neu' || e.art==='ur') break;
    }
    if (!sprung) break;
    [id, bis] = sprung;
    // Der Geber kann im selben Jahr noch einen Wandel danach gehabt haben: nur bis zur übernommenen Form
    const ziel = kette[kette.length-1], f = ziel.vonForm || ziel.form;
    const gl = g.doerfer[id].woerter[s]; let k = gl.length-1; while (k>0 && !(gl[k].jahr<=bis && gleich(gl[k].form,f))) k--;
    if (gl[k].jahr===bis) bis = gl[k].jahr;
    else bis = Math.max(gl[k].jahr, Math.min(bis, (gl[k+1]?.jahr ?? bis+1)-1));
  }
  return kette.reverse();
}
