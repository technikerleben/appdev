import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from './js/daten.js';
import * as M from './js/modell.js';
import * as W from './js/welt.js';

test('Jeder der 72 Bauplätze ist erreichbar, hat Nachbarn und wird gespeichert',()=>{
  const s=M.neu();
  assert.equal(D.PLAETZE.length,24);
  assert.equal(new Set(D.WEGE.flat()).size,24);
  for(const id of D.INSEL_IDS){
    const i=s.inseln[id]; i.besiedelt=true;
    for(const [n,[x,y]] of W.orte[id].entries()){
      for(const [u,v] of [...W.orte[id].slice(0,n),W.kontor])
        assert.ok(Math.hypot(u-x,v-y)>50,id+' '+n);
      const nachbarn=M.nachbarn(n);
      assert.ok(nachbarn.length);
      for(const q of nachbarn){
        assert.ok(M.nachbarn(q).includes(n));
        assert.equal(D.PLAETZE[n][0],D.PLAETZE[q][0]);
      }
      i.lager.holz=30;
      assert.ok(M.baue(s,id,n,'haus').ok);
    }
  }
  const stand=M.wandle(JSON.parse(JSON.stringify(s)));
  for(const i of Object.values(stand.inseln))assert.equal(i.plaetze.filter(Boolean).length,24);
});

test('Hin- und Rückfahrt verbinden dieselben Kais ohne Sprung',()=>{
  for(const von of D.INSEL_IDS) for(const ziel of D.INSEL_IDS) if(von!==ziel){
    for(let n=0;n<=50;n++){
      const p=n/50,[x,y]=W.schiffsort({von,ziel,p});
      const [u,v]=W.schiffsort({von:ziel,ziel:von,p:1-p});
      assert.ok(Math.hypot(x-u,y-v)<.001);
      if(!n)assert.deepEqual([x,y],W.hafen(von));
    }
  }
});
