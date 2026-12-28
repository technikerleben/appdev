// Durchgehende MP4 mit Rückblick. Die neun letzten Teile des ursprünglichen
// Films bleiben unverändert. Erst zum Abschluss an der Standuhr laden.
const AUFTAKT = 4;
const GROESSEN = [...Array(AUFTAKT).fill(3000000), 276554, ...Array(8).fill(3000000), 2924796];
const GESAMT = GROESSEN.reduce((a, b) => a + b, 0);
function teilstueck(i) {
  const [name, nr] = i < AUFTAKT ? ['auftakt', i] : ['part', i - AUFTAKT];
  return new URL(`../video/finale/${name}-${String(nr).padStart(2, '0')}.bin`, import.meta.url);
}
export async function ladeFinale(signal, fortschritt, laden = fetch) {
  const teile = new Array(GROESSEN.length);
  let index = 0, bytes = 0;
  // Maximal vier parallele Abrufe; die Reihenfolge der Bytes bleibt erhalten.
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (index < GROESSEN.length) {
      if (signal.aborted) throw signal.reason || new DOMException('Abgebrochen', 'AbortError');
      const i = index++;
      const r = await laden(teilstueck(i), { signal });
      if (!r.ok) throw new Error('Filmdatei fehlt');
      const p = await r.arrayBuffer();
      if (p.byteLength !== GROESSEN[i]) throw new Error('Filmdatei unvollständig');
      teile[i] = p;
      bytes += p.byteLength;
      fortschritt(Math.round(bytes / GESAMT * 100));
    }
  }));
  return new Blob(teile, { type: 'video/mp4' });
}

// Aufräumen auch bei Escape, Ladenabbruch oder Wiedergabefehler.
// Bei gesperrtem Autoplay ausdrücklich einen Startknopf anbieten.
export function finaleFilm(dialog, tonAn, fertig, ersatz, laden = ladeFinale) {
  const film = dialog.querySelector('video'), skip = dialog.querySelector('[data-film-skip]');
  const start = dialog.querySelector('[data-film-start]'), status = dialog.querySelector('.film-status');
  const controller = new AbortController();
  let abgeschlossen = false, timer, url;
  const ende = fehler => {
    if (abgeschlossen) return;
    abgeschlossen = true;
    clearTimeout(timer);
    controller.abort();
    film.onplaying = film.onwaiting = film.onended = film.onerror = skip.onclick = start.onclick = dialog.oncancel = null;
    film.pause(); film.removeAttribute('src'); film.load();
    if (url) URL.revokeObjectURL(url);
    if (dialog.open) dialog.close();
    (fehler ? ersatz : fertig)();
  };
  const warte = ms => { clearTimeout(timer); timer = setTimeout(() => ende(true), ms); };
  const meldung = text => { status.textContent = text; status.hidden = !text; };
  const spielen = async () => {
    if (abgeschlossen) return;
    start.hidden = true;
    meldung('Das Finale startet …');
    warte(20000);
    try { await film.play(); }
    catch (e) {
      if (abgeschlossen) return;
      clearTimeout(timer);
      if (e?.name !== 'NotAllowedError') return ende(true);
      meldung('Das Finale ist bereit.');
      start.hidden = false;
      start.focus();
    }
  };
  skip.onclick = () => ende(false);
  start.onclick = spielen;
  dialog.oncancel = e => { e.preventDefault(); ende(false); };
  film.onended = () => ende(false);
  film.onerror = () => ende(true);
  film.onplaying = () => { clearTimeout(timer); meldung(''); };
  film.onwaiting = () => warte(20000);
  film.muted = !tonAn;
  start.hidden = true; meldung('Das Finale wird geladen … 0 %');
  dialog.showModal();
  warte(90000);
  Promise.resolve().then(() => laden(controller.signal, prozent => {
    if (!abgeschlossen) meldung(`Das Finale wird geladen … ${prozent} %`);
  })).then(blob => {
    if (abgeschlossen) return;
    url = URL.createObjectURL(blob);
    film.src = url;
    return spielen();
  }).catch(() => ende(true));
}
