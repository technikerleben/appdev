// The films are separate from the puzzle state. Missing video falls back to dialogue.
export const introFilm = (dialog, tonAn, fertig, ersatz) => zeigeFilm(dialog, 'video/intro.mp4', tonAn, fertig, ersatz);
// Der Abspann läuft vor dem Text des besten Endes. Fehlt er, kommt gleich der Text.
export function abschlussFilm(dialog, tonAn, danach) {
  const skip = dialog.querySelector('button'), alt = [dialog.getAttribute('aria-label'), skip.textContent];
  const zurueck = () => { dialog.setAttribute('aria-label', alt[0]); skip.textContent = alt[1]; danach(); };
  dialog.setAttribute('aria-label', 'Abspann: Montag im Haus Immerda'); skip.textContent = 'Film überspringen';
  zeigeFilm(dialog, 'video/abschluss.mp4', tonAn, zurueck, zurueck);
}
function zeigeFilm(dialog, datei, tonAn, fertig, ersatz) {
  const film = dialog.querySelector('video'), skip = dialog.querySelector('button');
  let abgeschlossen = false, timer;
  const ende = fehlgeschlagen => {
    if (abgeschlossen) return;
    abgeschlossen = true;
    clearTimeout(timer);
    film.onplaying = film.onwaiting = film.onended = film.onerror = skip.onclick = dialog.oncancel = null;
    film.pause(); film.removeAttribute('src'); film.load();
    if (dialog.open) dialog.close();
    (fehlgeschlagen ? ersatz : fertig)();
  };
  skip.onclick = () => ende(false);
  dialog.oncancel = e => { e.preventDefault(); ende(false); };
  film.onended = () => ende(false);
  film.onerror = () => ende(true);
  const warte = () => { clearTimeout(timer); timer = setTimeout(() => ende(true), 10000); };
  film.onplaying = () => clearTimeout(timer);
  film.onwaiting = warte;
  film.muted = !tonAn;
  film.src = datei;
  dialog.showModal();
  // Don't leave a black screen if loading or playback is blocked.
  warte();
  try { Promise.resolve(film.play()).catch(() => ende(true)); }
  catch { ende(true); }
}
