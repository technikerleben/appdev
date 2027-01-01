// Darstellung mit three.js. Liest die Welt nur aus, verändert sie nie.
import * as T from '../lib/grafik.js';
import { HALB, LABYRINTH, WAENDE, ort } from './raum.js';
import { mal, mische, plus, qMal, qAchse, qDreh, qMische } from './mathe.js';

export const AUGEN = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }; // Felder im 3×3-Raster

export async function baueSzene(canvas, welt) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const s = new T.Scene(), kamera = new T.PerspectiveCamera(75, 1, 0.05, 60);
  const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.42; pm.dispose();

  // ---------- Oberflächen aus Material Maker ----------
  const lader = new T.TextureLoader(), lade = async (n, farbe, mehrfach = 1) => { const t = await lader.loadAsync(`texturen/${n}.jpg`); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(mehrfach, mehrfach); t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); if (farbe) t.colorSpace = T.SRGBColorSpace; return t; };
  const [wand, wandR, wandO, holz, holzR, metall, metallR, metallO] = await Promise.all([lade('wand', 1, 2.5), lade('wand-relief', 0, 2.5), lade('wand-orm', 0, 2.5), lade('holz', 1), lade('holz-relief'), lade('metall', 1, 0.5), lade('metall-relief', 0, 0.5), lade('metall-orm', 0, 0.5)]);
  const M = (o = {}) => new T.MeshStandardMaterial({ roughness: 0.6, ...o });
  const holzM = M({ map: holz, normalMap: holzR, color: '#ffe2bd', roughness: 0.75 }), dunkel = M({ color: '#2b2f38', roughness: 0.5, metalness: 0.5 });
  const stoffe = {
    metall: M({ map: metall, normalMap: metallR, roughnessMap: metallO, metalnessMap: metallO, color: '#d5dbe4', metalness: 0.75, roughness: 0.9 }),
    holz: holzM, holzfest: M({ map: holz, normalMap: holzR, color: '#b98d62', roughness: 0.8 }),
    gold: M({ color: '#f2b63a', metalness: 0.95, roughness: 0.22, emissive: '#6b4300', emissiveIntensity: 0.35 }), murmel: M({ color: '#e9edf2', metalness: 0.9, roughness: 0.15 }),
    rahmen: dunkel, rueck: M({ color: '#4d5666', roughness: 0.85 }), steg: M({ color: '#c9ced8', metalness: 0.3, roughness: 0.4 }), sockel: dunkel,
    glas: M({ color: '#cfe6ee', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0, depthWrite: false }),
    platte: M({ map: metall, normalMap: metallR, color: '#f0c9a0', metalness: 0.5, roughness: 0.6 }), schieber: M({ color: '#c3cbd6', roughness: 0.45, metalness: 0.35 }),
  };
  const baelle = ['#e2574c', '#f0a43a', '#4fa3d1', '#6fb36a', '#a17bd1'].map(c => M({ color: c, roughness: 0.35 }));

  // ---------- Raum ----------
  const klickbar = []; // alles, was ein Antippen aufhält oder auslöst
  const setze = (m, pos, dreh) => { m.position.set(...pos); if (dreh) m.quaternion.set(...dreh); return m; };
  function aufdruck(w) { // Würfelaugen und abgedunkelte Kanten
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    for (const [a, b, d, e] of [[0, 0, 512, 0], [0, 0, 0, 512], [512, 0, -512, 0], [0, 512, 0, -512]]) { const g = d ? x.createLinearGradient(a, 0, a + d * 0.22, 0) : x.createLinearGradient(0, b, 0, b + e * 0.22); g.addColorStop(0, 'rgba(10,12,20,.62)'); g.addColorStop(0.35, 'rgba(10,12,20,.2)'); g.addColorStop(1, 'rgba(10,12,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); }
    x.fillStyle = 'rgba(255,255,255,.5)'; for (const a of AUGEN[w.nr]) { x.beginPath(); x.arc(256 + (a % 3 - 1) * 168, 256 + (Math.floor(a / 3) - 1) * 168, 27, 0, 7); x.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  const flaeche = new T.PlaneGeometry(HALB * 2, HALB * 2);
  for (let nr = 1; nr <= 6; nr++) {
    const w = WAENDE[nr];
    const p = setze(new T.Mesh(flaeche, M({ map: wand, normalMap: wandR, roughnessMap: wandO, color: w.farbe, roughness: 1 })), ort(nr, 0, 0), w.dreh); p.receiveShadow = true; s.add(p); klickbar.push(p);
    const a = setze(new T.Mesh(flaeche, new T.MeshBasicMaterial({ map: aufdruck(w), transparent: true, depthWrite: false })), ort(nr, 0, 0, 0.004), w.dreh); s.add(a);
  }
  const leucht = new T.MeshBasicMaterial({ color: '#fff3d8' }), balken = new T.BoxGeometry(0.22, 0.22, HALB * 2 + 0.1), streif = new T.BoxGeometry(0.07, 0.07, HALB * 2 - 0.6);
  for (const a of [0, 1, 2]) for (const i of [-1, 1]) for (const j of [-1, 1]) { const p = [0, 0, 0], q = [0, 0, 0], b = (a + 1) % 3, c = (a + 2) % 3; p[b] = i * HALB; p[c] = j * HALB; q[b] = i * (HALB - 0.11); q[c] = j * (HALB - 0.11); for (const [g, m, o] of [[balken, dunkel, p], [streif, leucht, q]]) { const k = setze(new T.Mesh(g, m), o); if (a === 0) k.rotation.y = Math.PI / 2; if (a === 1) k.rotation.x = Math.PI / 2; s.add(k); } }

  // ---------- Licht: fällt immer von „oben“ und wandert mit der Schwerkraft ----------
  const himmel = new T.HemisphereLight('#fff6e6', '#8d93a3', 0.95), sonne = new T.DirectionalLight('#fff0d6', 1.7); s.add(himmel, sonne, sonne.target);
  sonne.castShadow = true; sonne.shadow.mapSize.set(1024, 1024); Object.assign(sonne.shadow.camera, { left: -7.5, right: 7.5, top: 7.5, bottom: -7.5, near: 0.5, far: 22 }); sonne.shadow.bias = -0.0006; sonne.shadow.normalBias = 0.03; sonne.shadow.radius = 3;
  let lichtHoch = [0, 1, 0], staerke = 1;

  // ---------- Körper ----------
  const netze = new Map(), geoms = {};
  const geom = k => { const id = k.form === 'kugel' ? 'k' + k.r : k.masse.join(); return geoms[id] ||= k.form === 'kugel' ? new T.SphereGeometry(k.r, 28, 18) : k.kg && k.stoff !== 'platte' ? new T.RoundedBoxGeometry(...k.masse, 3, 0.03) : new T.BoxGeometry(...k.masse); };
  function gleicheAb() {
    for (const k of welt.koerper) if (!netze.has(k) && k.zeige !== false) {
      const m = setze(new T.Mesh(geom(k), k.stoff === 'ball' ? baelle[k.nr % 5] : stoffe[k.stoff]), k.pos, k.dreh); m.castShadow = k.stoff !== 'glas'; m.receiveShadow = k.stoff !== 'glas'; m.userData.koerper = k; if (k.stoff === 'glas') m.renderOrder = 3;
      if (k.stoff === 'murmel') { const b = new T.Mesh(new T.TorusGeometry(k.r * 0.99, 0.012, 6, 30), M({ color: '#c0392b' })); m.add(b); }
      if (k.name === 'schwer') { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#f0a43a'; x.fillRect(0, 34, 128, 60); x.fillStyle = '#20232a'; x.font = '700 30px system-ui,sans-serif'; x.textAlign = 'center'; x.fillText('200 kg', 64, 75); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const mm = M({ map: t, transparent: true, roughness: 0.5 }); for (let i = 0; i < 4; i++) { const q = qAchse([0, 1, 0], i * Math.PI / 2); m.add(setze(new T.Mesh(new T.PlaneGeometry(0.6, 0.6), mm), qDreh(q, [0, 0, 0.455]), q)); } }
      s.add(m); netze.set(k, m); klickbar.push(m);
    }
    for (const [k, m] of netze) if (!welt.koerper.includes(k)) { s.remove(m); netze.delete(k); klickbar.splice(klickbar.indexOf(m), 1); }
  }
  gleicheAb();

  // ---------- Bedienteile ----------
  const gruppe = (nr, u, v, h = 0) => { const g = setze(new T.Group(), ort(nr, u, v, h), WAENDE[nr].dreh); s.add(g); return g; };
  const greif = (g, form, was, z = 0) => { const m = new T.Mesh(form, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.position.z = z; m.userData.was = was; m.renderOrder = -1; g.add(m); klickbar.push(m); }; // unsichtbare, großzügige Trefferfläche
  const lege = m => { m.rotation.x = Math.PI / 2; return m; };
  const koepfe = {};
  for (const n in welt.knoepfe) { const k = welt.knoepfe[n], g = gruppe(k.wand, k.u, k.v, 0.4); const ring = new T.Mesh(new T.TorusGeometry(0.22, 0.03, 8, 30), stoffe.steg); const kopf = lege(new T.Mesh(new T.CylinderGeometry(0.19, 0.2, 0.14, 30), M({ color: k.farbe, roughness: 0.35, emissive: k.farbe, emissiveIntensity: 0.15 }))); kopf.castShadow = true; g.add(ring, kopf); greif(g, new T.BoxGeometry(0.66, 0.66, 0.5), 'knopf-' + n, 0.02); koepfe[n] = kopf; }
  const hebelbau = (g, farbe, lang = 0.55) => { const a = new T.Group(), st = lege(new T.Mesh(new T.CylinderGeometry(0.035, 0.035, lang, 12), stoffe.steg)), ku = new T.Mesh(new T.SphereGeometry(0.11, 20, 14), M({ color: farbe, roughness: 0.35 })); st.position.z = lang / 2; ku.position.z = lang; st.castShadow = ku.castShadow = true; a.add(st, ku); g.add(a); return a; };
  const gh = gruppe(2, welt.riegel.u, welt.riegel.v); gh.add(new T.Mesh(new T.BoxGeometry(0.34, 0.7, 0.16), dunkel)); const riegelarm = hebelbau(gh, '#e2574c', 0.65); riegelarm.position.z = 0.06; greif(gh, new T.BoxGeometry(0.7, 1.2, 0.8), 'riegel', 0.3);
  const arme = welt.schalter.map(x => {
    const g = gruppe(4, x.u, x.v, 0.08); const schiene = new T.Mesh(new T.BoxGeometry(x.x ? 0.95 : 0.2, x.x ? 0.2 : 0.95, 0.08), dunkel); g.add(schiene);
    const sp = new T.MeshBasicMaterial({ color: '#555' }), pf = new T.Mesh(new T.CircleGeometry(0.09, 3), sp); pf.position.set(x.x * 0.62, x.y * 0.62, 0.02); pf.rotation.z = Math.atan2(x.y, x.x); g.add(pf);
    const a = new T.Mesh(new T.RoundedBoxGeometry(0.32, 0.32, 0.26, 3, 0.04), stoffe.metall); a.castShadow = true; a.position.z = 0.16; g.add(a); greif(g, new T.BoxGeometry(x.x ? 1.1 : 0.55, x.x ? 0.55 : 1.1, 0.4), 'schalter-' + x.name, 0.15); return { a, sp, x };
  });

  // Ziel im Labyrinth, Schwebering, Stationslampen
  const zielM = new T.MeshBasicMaterial({ color: '#7dffa0', transparent: true, opacity: 0.55 }); { const g = new T.Mesh(new T.PlaneGeometry(0.4, 0.4), zielM); s.add(setze(g, [welt.labZiel[0], welt.labZiel[1], -HALB + 0.056])); }
  const ringM = new T.MeshBasicMaterial({ color: '#8fd6ff' }), ringe = [0, 1].map(i => { const m = new T.Mesh(new T.TorusGeometry(welt.ring.r, 0.022, 10, 80), ringM); if (i) m.rotation.y = Math.PI / 2; s.add(m); return m; });
  const lampen = {}; const lampe = (id, nr, u, v, h) => { const g = gruppe(nr, u, v, h), m = new T.MeshBasicMaterial({ color: '#5b2320' }); const f = lege(new T.Mesh(new T.CylinderGeometry(0.17, 0.19, 0.07, 24), dunkel)), b = new T.Mesh(new T.SphereGeometry(0.12, 20, 14), m); b.position.z = 0.05; g.add(f, b); (lampen[id] ||= []).push(m); };
  lampe('platte', 5, 0, 1.35, 0.03); lampe('labyrinth', 3, 0, 0.25, 0.03); lampe('schalter', 4, 0, -0.75, 0.03); lampe('korb', 6, 2, 1, 0.03); lampe('korb', 2, -1.2, -2.35, 0.03); lampe('knoepfe', 1, -3, 0.65, 0.03); lampe('knoepfe', 6, -3, 0.65, 0.03);
  { const m = new T.Mesh(new T.RingGeometry(1.0, 1.1, 4, 1, Math.PI / 4), new T.MeshBasicMaterial({ color: '#f0a43a' })); m.scale.setScalar(1.36); s.add(setze(m, ort(5, 0, 0, 0.012), WAENDE[5].dreh)); }

  s.add(setze(new T.Mesh(new T.BoxGeometry(1.5, 1.5, 0.11), dunkel), ort(5, 0, 0, 0.055), WAENDE[5].dreh)); // Sockel unter der Druckplatte

  // ---------- Staub: zeigt, wohin die Schwerkraft zieht ----------
  const ST = 160, staub = new Float32Array(ST * 3).map(() => (Math.random() * 2 - 1) * 4.9), sv = new Float32Array(ST * 3), eigen = new Float32Array(ST * 3).map(() => (Math.random() - 0.5) * 0.16), sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(staub, 3));
  s.add(new T.Points(sg, new T.PointsMaterial({ color: '#fff6dd', size: 0.028, transparent: true, opacity: 0.55, depthWrite: false })));

  const strahl = new T.Raycaster(), vv = new T.Vector2();
  function groesse() { const b = innerWidth, h = innerHeight; r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(b, h, false); kamera.aspect = b / h; kamera.fov = b < h ? 82 : 70; kamera.updateProjectionMatrix(); }
  addEventListener('resize', groesse); groesse();

  return {
    gleicheAb,
    // Was liegt unter dem Finger? Liefert { was } oder { koerper } oder {}
    treffer(x, y) { vv.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); strahl.setFromCamera(vv, kamera); const g = welt.gehalten(); const t = strahl.intersectObjects(klickbar, false).find(t => !g || t.object.userData.koerper !== g); return t ? t.object.userData : {}; },
    bildpunkt(p) { const v = new T.Vector3(...p).project(kamera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, v.z]; },
    zeichne(anteil, dt) {
      for (const [k, m] of netze) if (!k.fest) { m.position.set(...mische(k.p0, k.pos, anteil)); m.quaternion.set(...qMische(k.q0, k.dreh, anteil)); }
      const sp = welt.spieler, sk = welt.schwerkraft, h = qDreh(sp.blick, [0, 1, 0]);
      kamera.position.set(...plus(mische(sp.p0, sp.pos, anteil), mal(h, 0.7))); kamera.quaternion.set(...qMal(qMal(sp.blick, qAchse([0, 1, 0], sp.gier)), qAchse([1, 0, 0], sp.nick)));
      const t = 1 - Math.exp(-dt * 6), w = WAENDE[sk.wand]; lichtHoch = mische(lichtHoch, w.n, t); staerke += ((sk.an ? 1 : 0.25) - staerke) * t;
      sonne.position.set(...plus(mal(lichtHoch, 10), plus(mal(w.u, 2.2), mal(w.v, 1.6)))); sonne.intensity = 1.7 * staerke; himmel.position.set(...lichtHoch); himmel.intensity = 1.35 - 0.4 * staerke;
      for (const n in koepfe) { const ein = welt.zeit - welt.knoepfe[n].t < 0.18; koepfe[n].position.z += ((ein ? 0.01 : 0.08) - koepfe[n].position.z) * Math.min(1, dt * 30); koepfe[n].material.emissiveIntensity = n !== 'spender' && (welt.restzeit() > 0 && welt.zeit - welt.knoepfe[n].t < 8 || welt.geloest.has('knoepfe')) ? 1.3 : 0.15; }
      riegelarm.rotation.x = 0.75 - welt.riegel.lage * 1.5;
      for (const { a, sp: p, x } of arme) { a.position.x = x.x * (x.lage - 0.5) * 0.58; a.position.y = x.y * (x.lage - 0.5) * 0.58; p.color.set(x.lage > 0.9 ? '#7dffa0' : '#6a6f7a'); }
      for (const id in lampen) for (const m of lampen[id]) m.color.set(welt.geloest.has(id) ? '#7dffa0' : '#7a2c26');
      const rz = welt.ring.zeit / 3; ringM.color.set(welt.geloest.has('ring') ? '#7dffa0' : rz > 0 ? '#ffd27a' : '#8fd6ff'); ringe[0].rotation.y = welt.zeit * 0.25 + rz * 2; ringe[1].rotation.y = welt.zeit * 0.25 + Math.PI / 2 - rz * 2; zielM.opacity = 0.8 + 0.2 * Math.sin(welt.zeit * 3);
      for (let i = 0; i < ST * 3; i++) { const z = (sk.an ? w.unten[i % 3] * (0.5 + (i % 7) * 0.05) : 0) + eigen[i]; sv[i] += (z - sv[i]) * Math.min(1, dt * 2.5); staub[i] += sv[i] * dt; if (staub[i] > 4.9) staub[i] -= 9.8; else if (staub[i] < -4.9) staub[i] += 9.8; } sg.attributes.position.needsUpdate = true;
      r.render(s, kamera);
    },
    info: () => r.info.render,
  };
}
