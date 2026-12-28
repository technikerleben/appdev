// Herz und Mond tauschen als Spielkacheln die Plätze. Beide Ansichten nutzen dasselbe Motiv.
let note;
export function drawNote(img) {
  if (!img) return;
  note ??= new Promise((resolve) => {
    const source = new Image();
    source.onerror = () => resolve(null);
    source.onload = () => {
      const c = document.createElement('canvas');
      c.width = 1300;
      c.height = 867;
      const ctx = c.getContext('2d');
      ctx.drawImage(source, 0, 0);
      // Weiche Ränder lassen die Papierstruktur zwischen den Pfeilen durchscheinen.
      for (const [a, b] of [
        [198, 348],
        [348, 198],
      ]) {
        const patch = document.createElement('canvas');
        patch.width = 290;
        patch.height = 330;
        const p = patch.getContext('2d');
        p.drawImage(source, ((a - 5) * 1300) / 660, 250, 290, 330, 0, 0, 290, 330);
        p.globalCompositeOperation = 'destination-in';
        for (const [x, y] of [
          [290, 0],
          [0, 330],
        ]) {
          const gr = p.createLinearGradient(0, 0, x, y);
          gr.addColorStop(0, 'transparent');
          gr.addColorStop(0.045, 'black');
          gr.addColorStop(0.955, 'black');
          gr.addColorStop(1, 'transparent');
          p.fillStyle = gr;
          p.fillRect(0, 0, 290, 330);
        }
        ctx.drawImage(patch, ((b - 5) * 1300) / 660, 250);
      }
      resolve(c.toDataURL('image/webp', 0.94));
    };
    source.src = 'assets/img/raetsel/raetsel_zettel.webp';
  });
  return note.then((url) => {
    if (url) img.src = url;
  });
}

const colors = ['#ffda45', '#66ffb5', '#79dfff', '#ff87b3'];
function ringAt(parent, [u, v, color]) {
  const ring = document.createElement('i');
  ring.style.left = u * 100 + '%';
  ring.style.top = v * 100 + '%';
  ring.style.borderColor = colors[color];
  parent.append(ring);
}

export function pinClue(scene, id, marks) {
  const old = scene.querySelector('.pin');
  old?.remove();
  if (old?.dataset.clue === id) return;
  const b = document.createElement('button');
  b.dataset.clue = id;
  b.className = 'pin clue ' + id;
  b.setAttribute('aria-label', 'Bild abnehmen');
  b.innerHTML = '<img alt=""><span>✕</span>';
  const image = b.firstChild;
  image.src = 'assets/img/raetsel/raetsel_' + id + '.webp';
  if (id === 'zettel') drawNote(image);
  if (id === 'wimmelbild') marks.forEach(m => ringAt(b, m));
  b.onclick = () => b.remove();
  scene.append(b);
}

export async function showPicture({ src, name, stage, scale, pin, intro, marks, saveMarks, onFlip }) {
  const search = name === 'raetsel_wimmelbild';
  const d = document.createElement('section');
  d.className = 'picwrap full';
  d.setAttribute('role', 'dialog');
  d.setAttribute('aria-modal', 'true');
  d.innerHTML =
    '<div class="paperView"><div class="zoomPaper"><img draggable="false" alt=""></div></div><div class="picTools"></div>';
  const image = d.querySelector('img'),
    area = d.firstChild,
    paper = area.firstChild,
    bar = d.lastChild;
  image.src = src;
  if (name === 'raetsel_zettel') await drawNote(image);
  try {
    await image.decode();
  } catch {}
  const ratio = image.naturalWidth / image.naturalHeight || 1;
  const w = Math.min(1530, 764 * ratio),
    h = w / ratio;
  paper.style.width = w + 'px';
  paper.style.height = h + 'px';
  const active = document.activeElement;
  document.body.classList.add('picture');
  stage.append(d);
  let z = 1,
    x = 0,
    y = 0,
    mark = false,
    color = 0,
    drag = null,
    ready = false,
    done;
  const closed = new Promise((r) => (done = r));
  function paint() {
    const dx = Math.max(0, (w * z - area.clientWidth) / 2),
      dy = Math.max(0, (h * z - area.clientHeight) / 2);
    x = Math.max(-dx, Math.min(dx, x));
    y = Math.max(-dy, Math.min(dy, y));
    paper.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + z + ')';
  }
  function tool(label, fn, aria = label) {
    const b = document.createElement('button');
    b.textContent = label;
    b.setAttribute('aria-label', aria);
    b.onclick = () => {
      if (ready) fn();
    };
    bar.append(b);
    return b;
  }
  function close() {
    if (!ready) return;
    d.remove();
    document.body.classList.remove('picture');
    document.removeEventListener('keydown', key);
    active?.focus({ preventScroll: true });
    done();
  }
  function zoom(v) {
    z = Math.max(1, Math.min(3, z + v));
    paint();
  }
  const key = (e) => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', key);
  tool('−', () => zoom(-0.5), 'Verkleinern');
  tool('+', () => zoom(0.5), 'Vergrößern');
  if (search) {
    const toggle = tool('Markieren', () => {
      mark = !mark;
      toggle.setAttribute('aria-pressed', String(mark));
    });
    toggle.setAttribute('aria-pressed', 'false');
    if (marks) {
      d.classList.add('notebook');
      marks.forEach(m => ringAt(paper, m));
      const buttons = ['Schornsteinfeger', 'Kleeblatt', 'Hufeisen', 'Schwein'].map((label, index) => {
        const b = tool('', () => {
          color = index;
          mark = true;
          toggle.setAttribute('aria-pressed', 'true');
          buttons.forEach(el => el.setAttribute('aria-pressed', String(el === b)));
        }, 'Markieren mit ' + label);
        b.innerHTML = '<img alt="" src="assets/img/objekte/glueck_' + label.toLowerCase() + '.webp">';
        b.style.setProperty('--ring', colors[index]);
        b.setAttribute('aria-pressed', String(index === color));
        b.className = 'marker';
        return b;
      });
    }
    tool('Löschen', () => {
      paper.querySelectorAll('i').forEach(el => el.remove());
      marks?.splice(0);
      saveMarks?.();
    }, 'Markierungen löschen');
  }
  if (pin)
    tool('Anheften', () => {
      close();
      pin();
    });
  if (onFlip) {
    const wish = document.createElement('div');
    wish.className = 'wish';
    wish.innerHTML = '<strong>Mein Wunschzettel</strong>Einmal lange aufbleiben.<br>Und eine Kiste Kekse, auf der ich stehen kann!<em>Pumpernickel</em>';
    paper.append(wish);
    const flip = tool('Umdrehen', async () => {
      const back = paper.classList.toggle('backside');
      flip.textContent = back ? 'Foto zeigen' : 'Umdrehen';
      if (back) {
        ready = false;
        await onFlip();
        ready = true;
      }
    });
  }
  const exit = tool('Schließen', close);
  area.onpointerdown = (e) => {
    if (!ready || drag) return;
    area.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, a: x, b: y, moved: false };
  };
  area.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 5) drag.moved = true;
    if (drag.moved) {
      x = drag.a + dx / scale();
      y = drag.b + dy / scale();
      paint();
    }
  };
  area.onpointercancel = () => {
    drag = null;
  };
  area.onpointerup = (e) => {
    if (drag?.id !== e.pointerId) return;
    const moved = drag.moved;
    drag = null;
    if (moved) return;
    const r = paper.getBoundingClientRect();
    const u = (e.clientX - r.left) / r.width,
      v = (e.clientY - r.top) / r.height;
    if (u < 0 || u > 1 || v < 0 || v > 1) {
      close();
      return;
    }
    if (!mark) return;
    const hit = [...paper.querySelectorAll('i')].find((el) => {
      const q = el.getBoundingClientRect();
      return Math.hypot(e.clientX - q.x - q.width / 2, e.clientY - q.y - q.height / 2) < Math.max(14, q.width / 2);
    });
    if (hit) {
      marks?.splice([...paper.querySelectorAll('i')].indexOf(hit), 1);
      hit.remove();
    } else {
      if (marks?.length >= 100) return;
      const point = [u, v, color];
      ringAt(paper, point);
      marks?.push(point);
    }
    saveMarks?.();
  };
  await intro();
  ready = true;
  exit.focus({ preventScroll: true });
  return closed;
}
