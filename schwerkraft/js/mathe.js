// Kleine Vektor- und Drehungshelfer mit einfachen Listen: [x,y,z] und [x,y,z,w].
export const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mal = (a, f) => [a[0] * f, a[1] * f, a[2] * f];
export const skalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const laenge = a => Math.hypot(a[0], a[1], a[2]);
export const norm = a => { const l = laenge(a); return l > 1e-9 ? mal(a, 1 / l) : [0, 0, 0]; };
export const mische = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const klemme = (x, a, b) => Math.max(a, Math.min(b, x));

export const qNorm = q => { const l = Math.hypot(...q) || 1; return q.map(x => x / l); };
export const qMal = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qAchse = (achse, w) => { const s = Math.sin(w / 2); return [achse[0] * s, achse[1] * s, achse[2] * s, Math.cos(w / 2)]; };
export const qDreh = (q, v) => {
  const u = [q[0], q[1], q[2]], t = mal(kreuz(u, v), 2);
  return plus(plus(v, mal(t, q[3])), kreuz(u, t));
};
// Kürzeste Drehung von Einheitsvektor a nach b. Zeigen sie gegeneinander, entscheidet die Ersatzachse.
export const qVonNach = (a, b, ersatz) => {
  const d = skalar(a, b);
  if (d < -0.999) return qAchse(norm(ersatz), Math.PI);
  return qNorm([...kreuz(a, b), 1 + d]);
};
export const qBasis = (u, v, n) => { // Drehmatrix mit Spalten u, v, n als Quaternion
  const t = u[0] + v[1] + n[2];
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; return qNorm([(v[2] - n[1]) / s, (n[0] - u[2]) / s, (u[1] - v[0]) / s, s / 4]); }
  if (u[0] > v[1] && u[0] > n[2]) { const s = Math.sqrt(1 + u[0] - v[1] - n[2]) * 2; return qNorm([s / 4, (v[0] + u[1]) / s, (n[0] + u[2]) / s, (v[2] - n[1]) / s]); }
  if (v[1] > n[2]) { const s = Math.sqrt(1 + v[1] - u[0] - n[2]) * 2; return qNorm([(v[0] + u[1]) / s, s / 4, (n[1] + v[2]) / s, (n[0] - u[2]) / s]); }
  const s = Math.sqrt(1 + n[2] - u[0] - v[1]) * 2; return qNorm([(n[0] + u[2]) / s, (n[1] + v[2]) / s, s / 4, (u[1] - v[0]) / s]);
};
export const qMische = (a, b, t) => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const c = d < 0 ? b.map(x => -x) : b; d = Math.abs(d);
  if (d > 0.9995) return qNorm(a.map((x, i) => x + (c[i] - x) * t));
  const w = Math.acos(d), s = Math.sin(w), p = Math.sin((1 - t) * w) / s, r = Math.sin(t * w) / s;
  return qNorm(a.map((x, i) => x * p + c[i] * r));
};
