// The film is separate from the puzzle state. Missing video falls back to dialogue.
export function introFilm(dialog, tonAn, fertig, ersatz) {
  const film = dialog.querySelector('video'), skip = dialog.querySelector('button');
  let abgeschlossen = false, timer;
  const ende = (fehlgeschlagen, uebersprungen = false) => {
    if (abgeschlossen) return;
    abgeschlossen = true;
    clearTimeout(timer);
    film.onplaying = film.onwaiting = film.onended = film.onerror = skip.onclick = dialog.oncancel = null;
    film.pause(); film.removeAttribute('src'); film.load();
    if (dialog.open) dialog.close();
    fehlgeschlagen ? ersatz() : fertig(uebersprungen);
  };
  skip.onclick = () => ende(false, true);
  dialog.oncancel = e => { e.preventDefault(); ende(false, true); };
  film.onended = () => ende(false);
  film.onerror = () => ende(true);
  const warte = () => { clearTimeout(timer); timer = setTimeout(() => ende(true), 10000); };
  film.onplaying = () => clearTimeout(timer);
  film.onwaiting = warte;
  film.muted = !tonAn;
  film.src = 'video/intro.mp4';
  dialog.showModal();
  // Don't leave a black screen if loading or playback is blocked.
  warte();
  try { Promise.resolve(film.play()).catch(() => ende(true)); }
  catch { ende(true); }
}
