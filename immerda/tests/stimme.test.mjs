import test from 'node:test';
import assert from 'node:assert/strict';
import { stuecke, waehle, sprich, stelleStimme, vorlesbar } from '../js/stimme.js';
import { TAGEBUCH } from '../js/logik.js';

test('lange Texte werden satzweise geteilt und bleiben vollständig', () => {
  const alles = TAGEBUCH.join(' '), t = stuecke(alles);
  assert.equal(t.join(' '), alles);
  assert(t.length > 1 && t.every(x => x.length <= 180));
  assert.deepEqual(stuecke('♪ Ich bin … ♪'), ['Ich bin …']);
  assert.deepEqual(stuecke(' '), []);
});
test('passende Stimme, Stimmen auf dem Gerät zuerst', () => {
  const v = (name, localService) => ({ name, localService });
  assert.equal(waehle([v('Google Deutsch', false), v('Microsoft Stefan', true), v('Microsoft Hedda', true)], 'w').name, 'Microsoft Hedda');
  assert.equal(waehle([v('Google Deutsch', false), v('Microsoft Stefan', true)], 'm').name, 'Microsoft Stefan');
  assert.equal(waehle([v('Irgendwer', true)], 'm').name, 'Irgendwer');
});
test('ohne Sprachausgabe läuft das Spiel still weiter', () => {
  stelleStimme(true);
  assert.equal(vorlesbar(), 'fehlt'); assert.equal(sprich('jetzt', 'Hallo.'), false);
});
