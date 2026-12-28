// Feuerwerk auf einer Canvas (Ersatz, solange es kein Feuerwerksvideo gibt).
// Der Himmel startet leer, dann steigen Raketen auf, am Ende formen goldene Funken die Jahreszahl.
export function fireworks(canvas, { duration = 15000, text = '2027', onLaunch = () => {}, from = null } = {}) {
  const c = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const SKY = H * 0.5;              // Explosionen in der oberen Bildhälfte
  const cols = ['#ffd45e', '#ff5fa8', '#6bc8ff', '#a8ff7a', '#ffffff', '#ff9a4a', '#c78bff'];
  const rockets = [], sparks = [];

  // Zielpunkte für die Jahreszahl aus einer unsichtbaren Schrift
  const off = document.createElement('canvas'); off.width = 640; off.height = 220;
  const oc = off.getContext('2d');
  oc.fillStyle = '#fff'; oc.font = 'bold 200px Alegreya, Georgia, serif'; oc.textAlign = 'center'; oc.textBaseline = 'middle';
  oc.fillText(text, 320, 115);
  const data = oc.getImageData(0, 0, 640, 220).data, targets = [];
  for (let y = 0; y < 220; y += 6) for (let x = 0; x < 640; x += 6) if (data[(y * 640 + x) * 4 + 3] > 128) targets.push([W / 2 + (x - 320) * 1.55, 60 + y * 1.55]);

  // from: Startpunkte der Raketen (z. B. die Gestelle auf dem Feld), sonst irgendwo am unteren Rand
  function launch(x, color, delay = 0) {
    let y = H + 10;
    if (from) { const p = from[Math.floor(Math.random() * from.length)]; x = p[0] + (Math.random() - 0.5) * 60; y = p[1]; }
    rockets.push({ x, y, vy: -(13 + Math.random() * 4), tx: x + (Math.random() - 0.5) * 80, ty: 120 + Math.random() * (SKY - 120), color, t: -delay });
    onLaunch(delay / 60);
  }
  function explode(r) {
    const n = 70 + Math.floor(Math.random() * 50), kind = Math.random();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, s = (kind < 0.5 ? 3 + Math.random() * 3.5 : 5) * (0.7 + Math.random() * 0.5);
      sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, decay: 0.008 + Math.random() * 0.01, color: kind > 0.8 ? cols[i % cols.length] : r.color, g: 0.045 });
    }
  }
  function formText() {
    for (const [tx, ty] of targets) {
      const sx = W / 2 + (Math.random() - 0.5) * 200, sy = H * 0.9;
      sparks.push({ x: sx, y: sy, tx, ty, home: true, life: 1, decay: 0, color: Math.random() < 0.85 ? '#ffd45e' : '#fff3c4', k: 0.03 + Math.random() * 0.03 });
    }
  }

  return new Promise((res) => {
    const t0 = performance.now();
    let last = t0, nextLaunch = 2000, formed = false;
    const frame = (now) => {
      const el = now - t0, dt = Math.min(2.5, (now - last) / 16.7); last = now;
      // Spur-Effekt: leicht verblassen lassen
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = `rgba(0,0,0,${0.25 * dt})`; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'lighter';
      // Raketen starten: erst einzelne, dann immer mehr
      if (el > nextLaunch && el < duration - 5500) {
        const many = el > 5000 ? 2 + Math.floor(Math.random() * 3) : 1 + (Math.random() < 0.4 ? 1 : 0);
        for (let i = 0; i < many; i++) launch(150 + Math.random() * (W - 300), cols[Math.floor(Math.random() * cols.length)], i * 8);
        nextLaunch = el + (el < 5000 ? 700 : 450);
      }
      if (!formed && el > duration - 6000) { formed = true; formText(); onLaunch(0); onLaunch(0.3); }
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]; r.t += dt; if (r.t < 0) continue;
        r.y += r.vy * dt; r.x += (r.tx - r.x) * 0.01 * dt;
        c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(r.x, r.y, 3, 0, 7); c.fill();
        if (r.y <= r.ty) { explode(r); rockets.splice(i, 1); }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        if (s.home) {
          s.x += (s.tx - s.x) * s.k * dt; s.y += (s.ty - s.y) * s.k * dt;
          const tw = 0.6 + 0.4 * Math.sin(now / 90 + s.tx);
          c.globalAlpha = tw; c.fillStyle = s.color; c.beginPath(); c.arc(s.x, s.y, 3.2, 0, 7); c.fill();
          if (Math.random() < 0.01 * dt) sparks.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5), vy: 0.5, life: 0.8, decay: 0.02, color: '#ffd45e', g: 0.03 });
        } else {
          s.vx *= 0.985; s.vy = s.vy * 0.985 + s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= s.decay * dt;
          if (s.life <= 0) { sparks.splice(i, 1); continue; }
          c.globalAlpha = Math.max(0, s.life); c.fillStyle = s.color; c.beginPath(); c.arc(s.x, s.y, 2.2 + s.life * 1.6, 0, 7); c.fill();
        }
      }
      c.globalAlpha = 1;
      if (el < duration) requestAnimationFrame(frame); else res();
    };
    requestAnimationFrame(frame);
  });
}
