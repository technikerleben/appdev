// Physik und Stationen des Testraums. Ohne Grafik, damit alles auch in Node geprüft werden kann.
import { HALB, LABYRINTH, STAERKEN, STATIONEN, WAENDE, ort, stege } from './raum.js';
import { klemme, laenge, mal, minus, mische, norm, plus, qAchse, qDreh, qMal, qMische, qNorm, qVonNach, skalar } from './mathe.js';

export const SCHRITT = 1 / 60;
const FEST = 0, BEWEGT = 1, GEHALTEN = 2, GEFUEHRT = 3, SPIELER = 4, SCHICHTEN = 5;
const REICHWEITE = 3.4, TRAGKRAFT = 500, AUGE = 0.7, EINS = [0, 0, 0, 1];
const KNOPFZEIT = 8, MAX_BAELLE = 10;

export function baueWelt(Jolt) {
  // ---------- Jolt einrichten ----------
  const einst = new Jolt.JoltSettings(), paare = new Jolt.ObjectLayerPairFilterTable(SCHICHTEN);
  for (const [a, b] of [[FEST, BEWEGT], [FEST, GEHALTEN], [BEWEGT, BEWEGT], [BEWEGT, GEHALTEN], [BEWEGT, GEFUEHRT], [GEHALTEN, GEFUEHRT], [SPIELER, FEST], [SPIELER, BEWEGT], [SPIELER, GEFUEHRT]]) paare.EnableCollision(a, b);
  const breit = new Jolt.BroadPhaseLayerInterfaceTable(SCHICHTEN, 2), ruhend = new Jolt.BroadPhaseLayer(0), lebend = new Jolt.BroadPhaseLayer(1);
  for (let i = 0; i < SCHICHTEN; i++) breit.MapObjectToBroadPhaseLayer(i, i === FEST ? ruhend : lebend);
  einst.mObjectLayerPairFilter = paare;
  einst.mBroadPhaseLayerInterface = breit;
  einst.mObjectVsBroadPhaseLayerFilter = new Jolt.ObjectVsBroadPhaseLayerFilterTable(breit, 2, paare, SCHICHTEN);
  einst.mMaxWorkerThreads = 0; einst.mMaxBodies = 256; einst.mMaxBodyPairs = 2048; einst.mMaxContactConstraints = 1024;
  const jolt = new Jolt.JoltInterface(einst), system = jolt.GetPhysicsSystem(), bi = system.GetBodyInterface();
  const tv = new Jolt.Vec3(0, 0, 0), tv2 = new Jolt.Vec3(0, 0, 0), tr = new Jolt.RVec3(0, 0, 0), tq = new Jolt.Quat(0, 0, 0, 1);
  const V = (a, t = tv) => (t.Set(a[0], a[1], a[2]), t), R = a => (tr.Set(a[0], a[1], a[2]), tr), Q = q => (tq.Set(q[0], q[1], q[2], q[3]), tq);
  const liste = p => [p.GetX(), p.GetY(), p.GetZ()], listeQ = p => [p.GetX(), p.GetY(), p.GetZ(), p.GetW()];

  // ---------- Körper ----------
  const welt = { koerper: [], ereignisse: [], zeit: 0 };
  const melde = (art, mehr = {}) => welt.ereignisse.push({ art, ...mehr });
  // form: 'quader' (masse [x,y,z]) oder 'kugel' (r). kg fehlt: unbeweglich.
  function koerper(o) {
    const form = o.form === 'kugel' ? new Jolt.SphereShape(o.r) : new Jolt.BoxShape(V(mal(o.masse, 0.5)), Math.min(0.02, Math.min(...o.masse) / 4));
    const fest = o.kg === undefined, art = fest ? Jolt.EMotionType_Static : Jolt.EMotionType_Dynamic;
    const e = new Jolt.BodyCreationSettings(form, R(o.pos), Q(o.dreh || EINS), art, o.schicht ?? (fest ? FEST : BEWEGT));
    e.mFriction = o.reibung ?? 0.6; e.mRestitution = o.feder ?? 0.15;
    if (!fest) {
      e.mOverrideMassProperties = Jolt.EOverrideMassProperties_CalculateInertia; e.mMassPropertiesOverride.mMass = o.kg;
      e.mMotionQuality = Jolt.EMotionQuality_LinearCast; e.mMaxLinearVelocity = 40; e.mLinearDamping = 0.05; e.mAngularDamping = 0.1;
      e.mGravityFactor = o.gewicht ?? 1; e.mAllowSleeping = !o.wach;
    }
    const b = bi.CreateBody(e); Jolt.destroy(e);
    bi.AddBody(b.GetID(), fest ? Jolt.EActivation_DontActivate : Jolt.EActivation_Activate);
    const k = { ...o, dreh: o.dreh || EINS, fest, body: b, id: b.GetID(), start: [o.pos, o.dreh || EINS], p0: o.pos, q0: o.dreh || EINS, v: [0, 0, 0] };
    k.pos = o.pos; welt.koerper.push(k); return k;
  }
  // Quader in Wandkoordinaten: Mitte (u,v,h), Maße entlang u, v und Wandabstand
  const anWand = (nr, u, v, h, masse, o = {}) => koerper({ form: 'quader', masse, pos: ort(nr, u, v, h), dreh: WAENDE[nr].dreh, ...o });
  const versetze = (k, pos, dreh) => {
    bi.SetPositionRotationAndVelocity(k.id, R(pos), Q(dreh), V([0, 0, 0]), V([0, 0, 0], tv2)); bi.ActivateBody(k.id);
    k.pos = k.p0 = pos; k.dreh = k.q0 = dreh; k.v = [0, 0, 0];
  };

  for (let nr = 1; nr <= 6; nr++) anWand(nr, 0, 0, -0.5, [HALB * 2 + 2, HALB * 2 + 2, 1], { zeige: false, name: 'wand' + nr });

  // Lose Gegenstände
  const schwer = koerper({ form: 'quader', masse: [0.9, 0.9, 0.9], kg: 200, pos: ort(1, 0.9, 0.3, 0.46), name: 'schwer', stoff: 'metall', tragbar: true, lose: true });
  [[-1.6, 1.6, 0.31, 0.2], [-1.75, 1.5, 0.93, 0.5], [2.1, 2.3, 0.31, 0.7]].forEach(([u, v, h, w], i) =>
    koerper({ form: 'quader', masse: [0.6, 0.6, 0.6], kg: 20, pos: ort(1, u, v, h), dreh: qAchse([0, 1, 0], w), name: 'kiste' + i, stoff: 'holz', tragbar: true, lose: true }));

  // Station 1: Druckplatte auf Wand 5, federnd gelagert
  const P5 = { u: 0, v: 0, h: 0.24 }, platte = anWand(5, P5.u, P5.v, P5.h, [1.8, 1.8, 0.2], { kg: 20, gewicht: 0, schicht: GEFUEHRT, wach: true, name: 'platte', stoff: 'platte' });
  const fuehrung = (k, achse, min, max, feder) => {
    const c = new Jolt.SliderConstraintSettings(), quer = Math.abs(achse[1]) > 0.5 ? [1, 0, 0] : [0, 1, 0];
    c.mAutoDetectPoint = true; c.mSliderAxis1 = V(achse); c.mSliderAxis2 = V(achse); c.mNormalAxis1 = V(quer); c.mNormalAxis2 = V(quer);
    c.mLimitsMin = min; c.mLimitsMax = max;
    if (feder) { const s = c.mMotorSettings.mSpringSettings; s.mMode = Jolt.ESpringMode_StiffnessAndDamping; s.mStiffness = feder; s.mDamping = 2 * Math.sqrt(feder * 20); }
    // Reihenfolge: Festes zuerst, damit sich das Maß der Führung auf den beweglichen Körper bezieht
    const z = Jolt.castObject(c.Create(Jolt.Body.prototype.sFixedToWorld, k.body), Jolt.SliderConstraint);
    if (feder) { z.SetMotorState(Jolt.EMotorState_Position); z.SetTargetPosition(0); }
    system.AddConstraint(z); return z;
  };
  fuehrung(platte, WAENDE[5].n, -0.12, 0, 20000);

  // Station 2: Labyrinth hinter Glas an Wand 3
  const L = LABYRINTH, LU = -L.n * L.zelle / 2, LV = -3.2, tief = 0.46;
  const labOrt = (r, c, h = 0.05 + tief / 2) => ort(3, LU + (c + 0.5) * L.zelle, LV + (r + 0.5) * L.zelle, h);
  const steg = (u1, v1, u2, v2, d = 0.08) => anWand(3, LU + (u1 + u2) / 2 * L.zelle, LV + (v1 + v2) / 2 * L.zelle, 0.05 + tief / 2,
    u1 === u2 ? [d, Math.abs(v2 - v1) * L.zelle, tief] : [Math.abs(u2 - u1) * L.zelle, d, tief], { stoff: 'steg', reibung: 0.3 });
  const gr = L.n * L.zelle, mu = LU + gr / 2, mv = LV + gr / 2;
  anWand(3, mu, mv, 0.025, [gr + 0.24, gr + 0.24, 0.05], { stoff: 'rueck', reibung: 0.3 });
  anWand(3, mu, mv, 0.05 + tief + 0.03, [gr + 0.24, gr + 0.24, 0.06], { stoff: 'glas', reibung: 0.3 });
  for (const s of [-1, 1]) {
    anWand(3, mu + s * (gr / 2 + 0.06), mv, 0.05 + tief / 2, [0.12, gr + 0.24, tief], { stoff: 'rahmen', reibung: 0.3 });
    anWand(3, mu, mv + s * (gr / 2 + 0.06), 0.05 + tief / 2, [gr, 0.12, tief], { stoff: 'rahmen', reibung: 0.3 });
  }
  for (const s of stege()) steg(...s);
  const murmel = koerper({ form: 'kugel', r: 0.19, kg: 2, pos: labOrt(...L.start), name: 'murmel', stoff: 'murmel', reibung: 0.3, feder: 0.05, wach: true });
  welt.labZiel = labOrt(...L.ziel);

  // Station 3: schwere Schalter an Wand 4
  const SM = [0, -2.6], schalter = [['oben', 0, 1], ['unten', 0, -1], ['rechts', 1, 0], ['links', -1, 0]].map(([name, x, y]) => ({
    name, richtung: plus(mal(WAENDE[4].u, x), mal(WAENDE[4].v, y)), x, y, aussen: y < 0, lage: y < 0 ? 1 : 0, rueck: 0, u: SM[0] + x * 0.95, v: SM[1] + y * 0.95 }));
  anWand(4, SM[0], SM[1], 0.04, [3, 3, 0.08], { stoff: 'rueck' });

  // Station 4: Kasten mit Schiebeplatte an Wand 2, Korb an Wand 6
  const K = { u: -1.2, v: -3.9, b: 1.7, t: 1.1, d: 0.08 };
  for (const s of [-1, 1]) {
    anWand(2, K.u + s * (K.b / 2 - K.d / 2), K.v, K.t / 2, [K.d, K.b, K.t], { stoff: 'holzfest' });
    anWand(2, K.u, K.v + s * (K.b / 2 - K.d / 2), K.t / 2, [K.b - 2 * K.d, K.d, K.t], { stoff: 'holzfest' });
  }
  const riegelplatte = anWand(2, K.u, K.v, K.t + 0.07, [K.b, K.b, 0.1], { kg: 60, schicht: GEFUEHRT, wach: true, name: 'riegelplatte', stoff: 'schieber' });
  const WEG = 1.55; fuehrung(riegelplatte, WAENDE[2].v, 0, WEG, 0);
  const gold = koerper({ form: 'kugel', r: 0.22, kg: 4, pos: ort(2, K.u, K.v - K.b / 2 + K.d + 0.23, 0.5), name: 'gold', stoff: 'gold', feder: 0.35, tragbar: true, lose: true });
  const riegel = { zu: true, lage: 0, u: 0.35, v: -3.5 };
  const sperre = zu => { bi.SetMotionType(riegelplatte.id, zu ? Jolt.EMotionType_Kinematic : Jolt.EMotionType_Dynamic, Jolt.EActivation_Activate); if (zu) bi.SetLinearAndAngularVelocity(riegelplatte.id, V([0, 0, 0]), V([0, 0, 0], tv2)); };
  sperre(true);
  const KO = { u: 2, v: 1.8, i: 0.95, h: 0.55, d: 0.08 };
  for (const s of [-1, 1]) {
    anWand(6, KO.u + s * (KO.i + KO.d) / 2, KO.v, KO.h / 2, [KO.d, KO.i + 2 * KO.d, KO.h], { stoff: 'holzfest' });
    anWand(6, KO.u, KO.v + s * (KO.i + KO.d) / 2, KO.h / 2, [KO.i, KO.d, KO.h], { stoff: 'holzfest' });
  }
  welt.korb = { mitte: ort(6, KO.u, KO.v, 0), ...KO };

  // Station 6: zwei Knöpfe, dazu der Kugelspender
  const knoepfe = {
    a: { wand: 1, u: -3, v: 0, farbe: '#e2574c', t: -99 }, b: { wand: 6, u: -3, v: 0, farbe: '#e2574c', t: -99 }, spender: { wand: 1, u: 3.3, v: 0, farbe: '#3fa7c4', t: -99 } };
  for (const k of Object.values(knoepfe)) anWand(k.wand, k.u, k.v, 0.2, [0.6, 0.6, 0.4], { stoff: 'sockel' });
  const baelle = [];

  Object.assign(welt, { schalter, riegel, riegelplatte, platte, murmel, gold, schwer, knoepfe, kasten: K, ring: { mitte: [0, 0, 0], r: 0.85, zeit: 0 } });

  // ---------- Stationen ----------
  welt.geloest = new Set();
  const loese = id => { if (!welt.geloest.has(id)) { welt.geloest.add(id); melde('geloest', { station: STATIONEN.find(s => s.id === id) }); } };
  const halte = {}; // Sekunden, seit denen eine Bedingung ununterbrochen gilt
  const dauert = (id, gilt, s) => { halte[id] = gilt ? (halte[id] || 0) + SCHRITT : 0; return halte[id] >= s; };

  // ---------- Schwerkraft ----------
  const sk = welt.schwerkraft = { an: true, wand: 1, staerke: 'erde' };
  const g = () => (sk.an ? STAERKEN[sk.staerke] : 0), unten = () => WAENDE[sk.wand].unten;
  function uebernimm() {
    system.SetGravity(V(mal(unten(), g())));
    for (const k of welt.koerper) if (!k.fest) { k.body.GetMotionProperties().SetLinearDamping(sk.an ? 0.05 : 0.35); bi.ActivateBody(k.id); }
  }
  welt.schalteSchwerkraft = (an = !sk.an) => {
    if (an === sk.an) return; sk.an = an; uebernimm();
    if (!an) for (const k of welt.koerper) if (k.lose && k !== gehalten) { // sanft abheben lassen
      const z = () => Math.random() - 0.5;
      bi.AddLinearAndAngularVelocity(k.id, V(plus(mal(unten(), -0.25 - Math.random() * 0.3), [z() * 0.2, z() * 0.2, z() * 0.2])), V([z(), z(), z()], tv2));
    }
    melde('schwerkraft', { an, wand: sk.wand }); richteAus();
  };
  welt.waehleWand = nr => {
    if (!WAENDE[nr]) return; const gleich = nr === sk.wand && sk.an;
    sk.wand = nr; sk.an = true; uebernimm(); if (!gleich) melde('schwerkraft', { an: true, wand: nr }); richteAus();
  };
  welt.waehleStaerke = s => { if (STAERKEN[s]) { sk.staerke = s; uebernimm(); } };

  // ---------- Spielfigur ----------
  const sp = welt.spieler = { pos: ort(1, 0, -3.4, 0.9), p0: null, rahmen: EINS, blick: EINS, von: EINS, t: 1, gier: 0, nick: 0, boden: false, stiefel: false, wand: 1, gehen: [0, 0] };
  sp.p0 = sp.pos;
  const ce = new Jolt.CharacterVirtualSettings(), kapsel = new Jolt.CapsuleShape(0.5, 0.35);
  ce.mShape = kapsel; ce.mMass = 70; ce.mMaxStrength = 150; ce.mMaxSlopeAngle = 0.9; ce.mCharacterPadding = 0.02; ce.mPenetrationRecoverySpeed = 0.6;
  ce.mBackFaceMode = Jolt.EBackFaceMode_CollideWithBackFaces; ce.mSupportingVolume = new Jolt.Plane(new Jolt.Vec3(0, 1, 0), 0.5);
  const figur = new Jolt.CharacterVirtual(ce, R(sp.pos), Q(EINS), system), update = new Jolt.ExtendedUpdateSettings();
  const fb = new Jolt.DefaultBroadPhaseLayerFilter(jolt.GetObjectVsBroadPhaseLayerFilter(), SPIELER), fo = new Jolt.DefaultObjectLayerFilter(jolt.GetObjectLayerPairFilter(), SPIELER);
  const fk = new Jolt.BodyFilter(), ff = new Jolt.ShapeFilter(), speicher = jolt.GetTempAllocator();
  const hoch = () => qDreh(sp.rahmen, [0, 1, 0]);
  const spG = () => (sp.stiefel ? Math.max(g(), STAERKEN.erde) : g());
  const richteFigur = () => {
    const h = hoch(); figur.SetUp(V(h)); figur.SetRotation(Q(sp.rahmen));
    update.mStickToFloorStepDown = V(mal(h, -0.3)); update.mWalkStairsStepUp = V(mal(h, 0.35)); update.mWalkStairsStepDownExtra = V([0, 0, 0]);
  };
  // Kopf und Füße auf die neue Wand ausrichten. Mit Magnetstiefeln bleibt die alte Wand der Boden.
  function richteAus() {
    if (sp.stiefel || !sk.an || sp.wand === sk.wand) return;
    const alt = hoch(), neu = WAENDE[sk.wand].n, voraus = qDreh(qMal(sp.rahmen, qAchse([0, 1, 0], sp.gier)), [0, 0, -1]);
    sp.von = sp.blick; sp.t = 0; sp.rahmen = qNorm(qMal(qVonNach(alt, neu, voraus), sp.rahmen)); sp.wand = sk.wand; richteFigur();
  }
  welt.setzeStiefel = an => { sp.stiefel = an; richteAus(); };
  const kopf = () => qMal(qMal(sp.blick, qAchse([0, 1, 0], sp.gier)), qAchse([1, 0, 0], sp.nick));
  welt.auge = () => plus(sp.pos, mal(qDreh(sp.blick, [0, 1, 0]), AUGE));
  welt.blickrichtung = () => qDreh(kopf(), [0, 0, -1]);
  welt.schaue = (dx, dy) => { sp.gier -= dx; sp.nick = klemme(sp.nick - dy, -1.5, 1.5); sp.selbst = true; };
  welt.setzeOrt = p => { sp.pos = sp.p0 = p; figur.SetPosition(R(p)); figur.SetLinearVelocity(V([0, 0, 0])); figur.RefreshContacts(fb, fo, fk, ff, speicher); };
  // Auf welche Wand trifft der Blick?
  welt.blickWand = () => {
    const a = welt.auge(), d = welt.blickrichtung(); let best = 1, t = 1e9;
    for (let nr = 1; nr <= 6; nr++) { const w = WAENDE[nr], s = skalar(d, w.unten); if (s > 1e-6) { const x = (HALB - skalar(a, w.unten)) / s; if (x < t) { t = x; best = nr; } } }
    return best;
  };

  function bewegeFigur() {
    if (sp.t < 1) { sp.t = Math.min(1, sp.t + SCHRITT / 0.6); const s = sp.t * sp.t * (3 - 2 * sp.t); sp.blick = qMische(sp.von, sp.rahmen, s); if (!sp.selbst) sp.nick += (-0.15 - sp.nick) * 0.06; }
    sp.selbst = false;
    const [x, y] = sp.gehen, b = qMal(sp.blick, qAchse([0, 1, 0], sp.gier)), h = hoch(), G = spG();
    let v = liste(figur.GetLinearVelocity());
    sp.boden = G > 0 && figur.GetGroundState() === Jolt.EGroundState_OnGround;
    if (G > 0) {
      let weg = qDreh(b, [x, 0, -y]); weg = minus(weg, mal(h, skalar(weg, h))); weg = mal(weg, 3.8);
      const s = skalar(v, h), quer = minus(v, mal(h, s));
      if (sp.boden && s < 0.5) { // Mitgenommen werden, aber nicht von einem springenden Ball weggeschleudert
        const m = liste(figur.GetGroundVelocity()), l = laenge(m); v = plus(mal(m, l > 2 ? 2 / l : 1), mische(quer, weg, 0.3));
      }
      else v = plus(mische(quer, weg, laenge(weg) > 0.1 ? 0.06 : 0.02), mal(h, s));
      v = plus(v, mal(h, -G * SCHRITT));
    } else {
      const weg = mal(plus(qDreh(kopf(), [0, 0, -y]), qDreh(kopf(), [x, 0, 0])), 3.2);
      v = mische(v, weg, laenge(weg) > 0.1 ? 0.06 : 0.07);
    }
    figur.SetLinearVelocity(V(v));
    figur.ExtendedUpdate(SCHRITT, V(mal(h, -G), tv2), update, fb, fo, fk, ff, speicher);
    sp.p0 = sp.pos; sp.pos = liste(figur.GetPosition());
    if (Math.max(...sp.pos.map(Math.abs)) > HALB + 0.5) { welt.setzeOrt([0, 0, 2]); }
  }

  // ---------- Tragen ----------
  let gehalten = null, fern = 0;
  welt.gehalten = () => gehalten;
  welt.lasseLos = (tempo = 0) => {
    if (!gehalten) return; const k = gehalten; gehalten = null;
    bi.SetObjectLayer(k.id, BEWEGT); bi.ActivateBody(k.id);
    const v = tempo ? mal(welt.blickrichtung(), tempo * Math.min(1, Math.sqrt(30 / k.kg))) : mal(liste(bi.GetLinearVelocity(k.id)), sk.an ? 0.25 : 0.1);
    bi.SetLinearAndAngularVelocity(k.id, V(v), V([0, 0, 0], tv2)); melde(tempo ? 'wurf' : 'ablegen');
  };
  const traegt = k => k.kg * g() <= TRAGKRAFT;
  welt.nimm = k => {
    if (!k?.tragbar || gehalten) return false;
    if (laenge(minus(k.pos, welt.auge())) > REICHWEITE) { melde('fern'); return false; }
    if (!traegt(k)) { melde('zuschwer', { kg: k.kg }); return false; }
    gehalten = k; fern = 0; bi.SetObjectLayer(k.id, GEHALTEN); bi.ActivateBody(k.id); melde('nehmen'); return true;
  };
  function trage() {
    const k = gehalten; if (!k) return;
    if (!traegt(k)) { melde('zuschwer', { kg: k.kg }); return welt.lasseLos(); }
    const abstand = 1.05 + (k.r || Math.max(...k.masse) / 2), ziel = plus(welt.auge(), mal(welt.blickrichtung(), abstand)), weg = minus(ziel, k.pos);
    fern = laenge(weg) > 1.3 ? fern + SCHRITT : 0; if (fern > 0.6) return welt.lasseLos();
    let v = mal(weg, 12); const l = laenge(v); if (l > 9) v = mal(v, 9 / l);
    bi.SetLinearAndAngularVelocity(k.id, V(v), V(mal(liste(bi.GetAngularVelocity(k.id)), 0.85), tv2));
  }

  // ---------- Bedienen ----------
  // Alles Anklickbare außer den tragbaren Gegenständen: Name -> Ort
  welt.bedienbar = { riegel: ort(2, riegel.u, riegel.v, 0.2) };
  for (const n in knoepfe) welt.bedienbar['knopf-' + n] = ort(knoepfe[n].wand, knoepfe[n].u, knoepfe[n].v, 0.45);
  for (const s of schalter) welt.bedienbar['schalter-' + s.name] = ort(4, s.u, s.v, 0.2);
  welt.bediene = was => {
    const p = welt.bedienbar[was]; if (!p) return false;
    if (laenge(minus(p, welt.auge())) > REICHWEITE) { melde('fern'); return false; }
    const [art, name] = was.split('-');
    if (art === 'riegel') { riegel.zu = !riegel.zu; sperre(riegel.zu); melde('hebel'); }
    if (art === 'schalter') {
      const s = schalter.find(x => x.name === name); s.aussen = !s.aussen; melde('schalter');
      const zug = sk.an ? skalar(unten(), s.richtung) : 0; if (Math.abs(zug) > 0.5 && zug > 0 !== s.aussen) s.rueck = 0.35;
    }
    if (art === 'knopf') {
      const k = knoepfe[name]; k.t = welt.zeit; melde('knopf');
      if (name === 'spender') spende();
      else if (Math.abs(knoepfe.a.t - knoepfe.b.t) <= KNOPFZEIT) loese('knoepfe');
    }
    return true;
  };
  function spende() {
    const s = knoepfe.spender, p = ort(s.wand, s.u, s.v, 0.85), v = [(Math.random() - 0.5) * 2, 6, (Math.random() - 0.5) * 2]; let k;
    if (baelle.length < MAX_BAELLE) k = koerper({ form: 'kugel', r: 0.16, kg: 1, pos: p, name: 'ball', stoff: 'ball', nr: baelle.length, feder: 0.7, tragbar: true, lose: true });
    else { k = baelle.shift(); if (k === gehalten) welt.lasseLos(); versetze(k, p, EINS); }
    baelle.push(k); uebernimm(); bi.SetLinearVelocity(k.id, V(v)); melde('ball');
  }
  welt.restzeit = () => { const t = Math.max(knoepfe.a.t, knoepfe.b.t); return welt.geloest.has('knoepfe') ? 0 : klemme(KNOPFZEIT - (welt.zeit - t), 0, KNOPFZEIT); };

  function pruefeStationen() {
    welt.druck = klemme(skalar(minus(platte.start[0], platte.pos), WAENDE[5].n) / 0.06, 0, 2);
    if (dauert('platte', welt.druck >= 1, 0.4)) loese('platte');
    if (dauert('labyrinth', laenge(minus(murmel.pos, welt.labZiel)) < 0.2 && laenge(murmel.v) < 0.4, 0.3)) loese('labyrinth');
    for (const s of schalter) {
      const zug = sk.an ? skalar(unten(), s.richtung) : 0;
      if (s.rueck > 0) s.rueck -= SCHRITT;
      else if (Math.abs(zug) > 0.5 && zug > 0 !== s.aussen) { s.aussen = zug > 0; melde('klack'); }
      s.lage += klemme((s.aussen ? 1 : 0) - s.lage, -SCHRITT * 6, SCHRITT * 6);
    }
    if (dauert('schalter', schalter.every(s => s.aussen && !s.rueck || s.aussen && s.rueck <= 0), 0.5)) loese('schalter');
    riegel.lage += klemme((riegel.zu ? 0 : 1) - riegel.lage, -SCHRITT * 5, SCHRITT * 5);
    const d = minus(gold.pos, welt.korb.mitte), w = WAENDE[6], h = skalar(d, w.n);
    if (dauert('korb', gold !== gehalten && sk.an && sk.wand === 6 && h > 0 && h < KO.h && Math.abs(skalar(d, w.u)) < KO.i / 2 && Math.abs(skalar(d, w.v)) < KO.i / 2 && laenge(gold.v) < 0.4, 0.4)) loese('korb');
    if (!sk.an) for (const k of welt.koerper) if (k.lose && k !== gehalten && laenge(k.pos) < welt.ring.r) // der Ring zieht sanft zur Mitte
      bi.AddLinearVelocity(k.id, V(mal(plus(mal(k.pos, 2), mal(k.v, 1.6)), -SCHRITT)));
    const drin = welt.koerper.some(k => k.lose && k !== gehalten && laenge(k.pos) < 0.7 && laenge(k.v) < 0.35);
    if (dauert('ring', drin, 3)) loese('ring'); welt.ring.zeit = Math.min(3, halte.ring);
  }

  // ---------- Ein Zeitschritt ----------
  const beweglich = k => !k.fest;
  welt.schritt = () => {
    welt.zeit += SCHRITT; trage(); bewegeFigur(); jolt.Step(SCHRITT, 1);
    for (const k of welt.koerper) if (beweglich(k)) {
      k.p0 = k.pos; k.q0 = k.dreh; k.pos = liste(k.body.GetPosition()); k.dreh = listeQ(k.body.GetRotation());
      const v = liste(k.body.GetLinearVelocity()), ruck = laenge(minus(v, k.v)); k.v = v;
      if (ruck > 1.2 && k !== gehalten && k !== platte && welt.zeit - (k.klang || 0) > 0.12) { k.klang = welt.zeit; melde('stoss', { kg: k.kg, tempo: ruck, pos: k.pos, stoff: k.stoff }); }
      if (k.lose && Math.max(...k.pos.map(Math.abs)) > HALB + 0.6) versetze(k, [0, 0, 0], EINS); // Notnagel, falls doch etwas durch die Wand rutscht
    }
    pruefeStationen();
  };

  welt.zurueck = () => {
    welt.lasseLos();
    for (const b of baelle.splice(0)) { bi.RemoveBody(b.id); bi.DestroyBody(b.id); welt.koerper.splice(welt.koerper.indexOf(b), 1); }
    riegel.zu = true; riegel.lage = 0; sperre(true);
    for (const k of welt.koerper) if (!k.fest) { k.klang = welt.zeit + 0.5; versetze(k, ...k.start); }
    for (const s of schalter) { s.aussen = s.y < 0; s.lage = s.y < 0 ? 1 : 0; s.rueck = 0; }
    for (const k of Object.values(knoepfe)) k.t = -99;
    for (const id in halte) halte[id] = 0;
    welt.geloest.clear(); Object.assign(sk, { an: true, wand: 1 });
    Object.assign(sp, { rahmen: EINS, blick: EINS, von: EINS, t: 1, gier: 0, nick: 0, wand: 1, pos: ort(1, 0, -3.4, 0.9) }); sp.p0 = sp.pos;
    richteFigur(); welt.setzeOrt(sp.pos); uebernimm(); welt.ereignisse.length = 0; melde('zurueck');
  };

  richteFigur(); uebernimm();
  return welt;
}
