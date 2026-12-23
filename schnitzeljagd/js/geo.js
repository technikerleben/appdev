// Reine Rechenfunktionen, ohne Browser testbar.
const R = 6371000, rad = g => g * Math.PI / 180, grad = r => r * 180 / Math.PI;

export function entfernung(a, b) {
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Himmelsrichtung von a nach b in Grad, 0 = Norden, 90 = Osten
export function richtung(a, b) {
  const p1 = rad(a.lat), p2 = rad(b.lat), dl = rad(b.lon - a.lon);
  return (grad(Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl))) + 360) % 360;
}

export const MAX_UNGENAU = 50;

// Zählt aufeinanderfolgende Treffer. Erst zwei gute Messungen im Radius schalten frei,
// damit ein einzelner GPS-Ausreißer nichts auslöst.
export function zaehleTreffer(bisher, meter, radius, genauigkeit) {
  return genauigkeit <= MAX_UNGENAU && meter <= radius ? bisher + 1 : 0;
}

export function temperatur(m, radius) {
  if (m <= radius) return 'Gefunden!';
  if (m <= radius + 20) return 'Heiß!';
  if (m <= radius + 50) return 'Warm';
  if (m <= radius + 110) return 'Kalt';
  return 'Eiskalt';
}

export function meterText(m) {
  if (m < 20) return `${Math.round(m)} m`;
  if (m < 1000) return `${Math.round(m / 5) * 5} m`;
  return `${(m / 1000).toFixed(1).replace('.', ',')} km`;
}
