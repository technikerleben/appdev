// Vom Spielstand getrennt, damit ein Wechsel weder Rätsel noch Inventar zurücksetzt.
export const OPTIONS_KEY = 'wichtel-alarm-optionen-v1';
const labels = {
  tracks: 'Fußspuren im Schnee',
  pictures: 'Markierungen und Bilder anheften',
  lamps: 'Tipps an den Kontrollleuchten',
  replay: 'Sätze und Tipps wiederholen',
  touch: 'Größere Tippflächen',
  discover: 'Entdeckermodus mit Leuchtpunkten',
  life: 'Zusätzliche Bewegung und Geräusche',
  extras: 'Geheimnisse und Funkis Scherze',
  story: 'Pumpernickels Geschichte',
  count: 'Gesprochener Countdown',
  longFireworks: 'Langes Feuerwerk (24 Sekunden)',
  ending: 'Schlussbild mit den Freunden',
};
export function preferences(saved) {
  return Object.fromEntries(Object.keys(labels).map(k =>
    [k, typeof saved?.[k] === 'boolean' ? saved[k] : k !== 'discover']));
}
function read() {
  try { return JSON.parse(localStorage.getItem(OPTIONS_KEY)); } catch { return null; }
}
export const options = preferences(read());

export function setupOptions(title) {
  const button = document.createElement('button');
  button.className = 'settingsButton';
  button.textContent = 'Spieloptionen';
  title.append(button);
  button.onclick = () => {
    const dialog = document.createElement('dialog');
    dialog.className = 'settings';
    dialog.setAttribute('aria-labelledby', 'optionsTitle');
    dialog.innerHTML = `<form method="dialog">
      <h2 id="optionsTitle">Spieloptionen</h2>
      <p>Wähle aus, was du ausprobieren möchtest. Dein Spielstand bleibt erhalten.</p>
      <div class="switches"></div>
      <footer><button type="button" class="classic">Wie bisher</button>
      <button type="button" class="defaults">Empfohlen</button>
      <button value="cancel">Abbrechen</button><button value="apply">Übernehmen</button></footer>
    </form>`;
    const fields = dialog.querySelector('.switches');
    for (const [k, label] of Object.entries(labels)) {
      const row = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.name = k;
      input.checked = options[k];
      row.append(input, label);
      fields.append(row);
    }
    const checks = fields.querySelectorAll('input');
    dialog.querySelector('.classic').onclick = () => checks.forEach(c => c.checked = false);
    dialog.querySelector('.defaults').onclick = () => {
      const defaults = preferences();
      checks.forEach(c => c.checked = defaults[c.name]);
    };
    dialog.querySelector('form').onsubmit = (event) => {
      if (event.submitter?.value === 'apply') {
        checks.forEach(c => options[c.name] = c.checked);
        try { localStorage.setItem(OPTIONS_KEY, JSON.stringify(options)); }
        catch { button.textContent = 'Optionen · nur diesmal'; }
      }
    };
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
  };
}
