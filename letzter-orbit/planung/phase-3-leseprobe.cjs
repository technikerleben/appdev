'use strict';
// Unabhängige Leseprobe des Drehbuchs. Kein Zugriff auf das Spiel oder auf Spielstände.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const book = fs.readFileSync(path.join(__dirname, '..', 'dramaturgie.md'), 'utf8');
const scenes = new Map();
for (const part of book.split(/(?=^#{2,3} )/m)) {
  const match = part.match(/^### ([A-Z]\d\d) · /);
  if (!match) continue;
  const id = match[1];
  assert(!scenes.has(id), 'Doppelte Szene ' + id);
  assert(/^> |^\| /m.test(part), 'Spieltext fehlt in ' + id);
  scenes.set(id, part.trim());
}
const hints = book.split('## ARI auf Nachfrage\n')[1].split('## Für die Umsetzung')[0]
  .split('\n').filter(line => /^\| [A-Z]\d\d/.test(line));
assert(hints.length >= 28);
for (const line of hints) {
  const fields = line.split('|').slice(1,-1).map(s => s.trim());
  assert(fields.length === 3 && fields.every(Boolean), line);
  for (const id of fields[0].match(/[A-Z]\d\d/g)) assert(scenes.has(id), id);
}

// Was beim ersten Technikgespräch vorliegt und welche Beobachtungen noch fehlen.
const orders = {
  crew:     [[],                    'E01', ['D01','D02','D03','D04']],
  kurve:    [['D01'],               'E02', ['D02','D03','D04']],
  spiegel:  [['D02'],               'E03', ['D01','D03','D04']],
  beide:    [['D01','D02'],         'E06', ['D03','D04']],
  diagnose: [['D02','D01','D03'],   'E04', []]
};
const courses = {
  frueh:    [['N01','N02','N03','N04'], 'Korrigierte Bahn', []],
  speicher: [['N01'], 'Nur Flugspeicher', ['N02','N03','N04']],
  einmal:   [['N02'], 'Eine Sichtung', ['N03','N01','N04']],
  zweimal:  [['N02','N03'], 'Zwei Sichtungen, noch kein Abgleich', ['N01','N04']],
  spaet:    [[], 'Kein Fund', ['N01','N02','N03','N04']]
};
const choices = [Object.keys(orders), ['A','B'], ['ohne','spaeter','hinten','vorn','stumm'],
  ['spur','signal'], Object.keys(courses), ['Jona','Enna'], ['Gurt','Luke']];

function sequence([order, way, camera, access, course, first, check]) {
  const [before, talk, after] = orders[order];
  const [early, , late] = courses[course];
  return [
    'I01','I02','I03', ...early, 'I04','I05', ...(camera !== 'ohne' ? ['K01'] : []),
    'H01', ...before, access === 'spur' ? 'Z01' : 'Z02', 'Z03',
    ...(first === 'Jona' ? ['Z04','Z05'] : ['Z05','Z04']),
    talk,'E05','R01', ...after, 'R02','R03','R04','R05','R06',
    way+'01',way+'02','R07', ...(late.length ? ['R08', ...late] : []),
    'F01','F02', ...(check === 'Gurt' ? ['F03','F04'] : ['F04','F03']),
    ...(camera !== 'ohne' ? ['K02'] : []), 'F05',way+'03',
    ...(camera === 'hinten' ? ['K03'] : camera === 'vorn' ? ['K04'] : []),
    'F06','F07','F08'
  ];
}

function excerpt(id, ids, [, , , access, course]) {
  let text = scenes.get(id);
  if (id === 'D01' && ids.indexOf('D01') < ids.indexOf('Z03')) {
    text = text.replace(/\*Nur mit vorhandener Vergleichskurve[^]*?(?=\*Beim Versuch mit der Ersatzzelle)/, '');
  }
  // Beispiel mit geborgener Flasche und ohne die beiden Fehlversuche.
  if (id === 'Z04') text = text.replace(/\*Beim Blick auf die Packliste[^]*?(?=> \*\*Jona\*\* Du hast die Kleine)/, '');
  if (id === 'D01') text = text.split('*Beim Versuch mit der Ersatzzelle')[0].trim();
  if (id === 'D02') text = text.split('*Beim Abdecken des weißen Flecks')[0].trim();
  if (id === 'E05') {
    const row = text.split('\n').find(line => line.startsWith('| ' + courses[course][1] + ' |'));
    assert(row, 'Kursantwort fehlt für ' + course);
    const reply = access === 'signal' ? 'Mich hast du erreicht.' : 'Das Klopfen hab ich gehört.';
    assert(text.includes(reply));
    text = text.replace(/\| Wissen [^]*?(?=\*Jona hält)/, '> ' + row.split('|')[2].trim() + '\n\n')
      .replace(/> \*\*Ich\*\* Mich hast du erreicht\.[^]*/, '> **Ich** ' + reply);
  }
  return text;
}

function verify(ids, opts) {
  const [,way,camera,access,course] = opts;
  const pos = id => ids.indexOf(id);
  const has = id => ids.includes(id);
  assert.equal(new Set(ids).size, ids.length, 'Wiederholte Szene');
  for (const id of ids) assert(scenes.has(id), 'Fehlende Szene ' + id);
  function chain(...list) {
    for (const [i,id] of list.entries()) {
      assert(has(id) && (!i || pos(list[i-1]) < pos(id)), list.join(' → '));
    }
  }
  chain('I01','I02','I03','I04','I05','H01','Z03','R01','R03','R06');
  for (const id of ['Z04','Z05']) chain('Z03',id,'R01');
  assert.equal(has('Z01'), access === 'spur');
  assert.equal(has('Z02'), access === 'signal');
  chain(access === 'spur' ? 'Z01' : 'Z02','Z03');
  for (const id of ['D01','D02']) chain('H01',id,'D03','R04','R05','R06');
  const talks = ids.filter(id => id.startsWith('E') && id !== 'E05');
  const known = id => pos(id) < pos(talks[0]);
  const expected = known('D03') ? 'E04' : known('D01') ? (known('D02') ? 'E06' : 'E02')
    : known('D02') ? 'E03' : 'E01';
  assert.deepEqual(talks,[expected]);
  chain('Z03',expected,'E05');
  assert.equal(has('D04'), expected !== 'E04');
  if (has('D04')) chain('D03','D04','R05');
  for (const id of ids.slice(0,pos('Z03'))) {
    const body = excerpt(id,ids,opts);
    assert(!/^> \*\*Enna\*\*/m.test(body), 'Enna vor Erstkontakt in ' + id);
    if (!['Z01','Z02'].includes(id)) assert(!/^> \*\*Jona\*\*/m.test(body),id);
  }
  assert(!excerpt('E05',ids,opts).includes('| Wissen '));
  chain('N01','N04','F02');
  chain('N02','N03','N04');
  assert.equal(has('R08'),course !== 'frueh');
  if (has('R08')) chain('R07','R08','N04');
  chain('R02','R03','R06',way+'01',way+'02','R07','F01','F02','F05',way+'03','F06');
  assert(!ids.some(id => id.startsWith(way === 'A' ? 'B' : 'A')));
  for (const id of ['F03','F04']) chain('F02',id,'F05');
  for (const id of ['K01','K02']) assert.equal(has(id),camera !== 'ohne');
  if (has('K02')) {
    chain('K01','K02','F05');
    for (const id of ['Z04','Z05']) chain(id,'K02');
  }
  assert.equal(has('K03'),camera === 'hinten');
  assert.equal(has('K04'),camera === 'vorn');
  for (const id of ['K03','K04']) if (has(id)) chain(way+'03',id,'F06');
  assert.deepEqual(ids.slice(-3),['F06','F07','F08']);
}
const args = process.argv.slice(2);
if (args.length) {
  if (args.length < 3 || args.length > 5 || args.some((a,i) => !choices[i].includes(a))) {
    console.error('Aufruf mit ' + choices.slice(0,5).map(c => '('+c.join('|')+')').join(' '));
    process.exit(1);
  }
  const opts = choices.map((c,i) => args[i] ?? c[0]);
  const ids = sequence(opts);
  verify(ids,opts);
  console.log('# Kepler 03 · Leseprobe\n\n' + opts.slice(0,5).join(' · ') +
    '\n\n*Tabellen und Regie enthalten auch alternative Reaktionen.*\n\n' +
    ids.map(id => excerpt(id,ids,opts)).join('\n\n'));
} else {
  const covered = new Set();
  let count = 0;
  function walk(opts) {
    if (opts.length < choices.length) {
      for (const value of choices[opts.length]) walk([...opts,value]);
      return;
    }
    const ids = sequence(opts);
    verify(ids,opts);
    for (const id of ids) covered.add(id);
    count++;
  }
  walk([]);
  assert.deepEqual([...scenes.keys()].filter(id => !covered.has(id)), []);
  assert.match(scenes.get('F08'), /\*\*Enna\*\* Und\? Wie geht’s ihr\?\s+> \*\*Ich\*\* Sie hat’s geschafft\./);
  console.log(count + ' Szenenfolgen, ' + covered.size + ' Szenen, ' + hints.length + ' Hinweispaarungen geprüft.');
}
