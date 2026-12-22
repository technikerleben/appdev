// Lokale, auf die Bildkoordinaten der Bühne abgestimmte Requisiten.
export function makeToy(el) {
  el.innerHTML =
    '<img src="assets/img/objekte/item_luftschlange.webp" alt=""><img class="toyCork" src="assets/img/objekte/item_korken.webp" alt="">';
}
export function icon(name) {
  const paths = {
    music: 'M9 18V5l12-3v14M9 9l12-3M9 18a3.5 3 0 1 1-7 0 3.5 3 0 0 1 7 0M21 16a3.5 3 0 1 1-7 0 3.5 3 0 0 1 7 0',
    sfx: 'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q6 7 0 14',
    voice: 'M4 17q-2-2-2-6 0-8 10-8t10 8q0 8-10 8H9l-6 3z M7 11h.2M12 11h.2M17 11h.2',
    eye: 'M2 12Q12-4 22 12Q12 28 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    hand: 'M9 13V4a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v5-3a1.5 1.5 0 0 1 3 0v4-2a1.5 1.5 0 0 1 3 0v5q0 7-7 7h-1q-4 0-6-4L3 12q-1-3 2-2z',
  };
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    paths[{ talk: 'voice', sound: 'sfx' }[name] || name] +
    '"/></svg>'
  );
}
export function decorate(scene, S) {
  const add = (cls, x, y) => {
    const el = document.createElement('div');
    el.className = 'deco ' + cls;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.setAttribute('aria-hidden', 'true');
    scene.append(el);
    return el;
  };
  const f = S.f;
  if (S.scene === 'bauwagen') {
    add('clockFace', 307, 182).innerHTML = '<i></i><b></b>';
    add('fireLight', 269, 663);
    if (f.erbsen) add('openChest', 849, 113);
    else add('paperEdge', 898, 123);
    const flakes = add('windowSnow', 1230, 140);
    for (let i = 0; i < 34; i++) {
      const flake = document.createElement('i');
      flake.style.left = Math.random() * 100 + '%';
      flake.style.animationDelay = -8 * Math.random() + 's';
      flakes.append(flake);
    }
  }
  if (S.scene === 'lager') {
    add('warmHalo', 396, 377);
    for (const [i, [x, y]] of [
      [507, 66],
      [575, 107],
      [642, 137],
      [708, 162],
      [769, 185],
      [833, 187],
      [900, 179],
      [947, 144],
      [1009, 175],
      [1067, 210],
      [1127, 242],
      [1195, 271],
      [1257, 249],
    ].entries()) {
      add('bulb', x, y).style.animationDelay = -i * 0.43 + 's';
    }
    if (f.hoehleHell) add('beam', 472, 571);
  }
  if (S.scene === 'schuppen' && f.licht && !f.zange) add('nail', 1214, 450);
  if (S.scene === 'fernglas' && !f.pkGesehen) add('hatTip', 1478, 459);
  if (S.scene === 'pult') {
    const lamps = add('lamps', 725, 130);
    ['sicherung', 'hebel', 'code', 'buchstaben', 'schluessel'].forEach((c, i) => {
      const lamp = document.createElement('i');
      lamp.classList.toggle('lit', !!f['ok_' + c]);
      lamp.style.animationDelay = i * 0.14 + 's';
      lamps.append(lamp);
    });
    if (!f.bereit || scene.classList.contains('unlock')) add('guard', 1290, 552);
  }
}
