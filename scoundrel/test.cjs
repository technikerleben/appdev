// Run with node test.cjs. No additional dependencies.
const assert=require('node:assert/strict');
const S=require('./engine.js');
const deck=S.shuffle();
function ordered(first){return first.concat(deck.filter(id=>!first.includes(id)))}
function inventory(g){
  const cards=[...g.deck,...g.room.filter(Boolean),...g.discard,...g.kills];
  if(g.weapon)cards.push(g.weapon);
  assert.equal(cards.length,44);
  assert.equal(new Set(cards).size,44);
  assert.ok(g.life<=20);
}
assert.equal(deck.filter(c=>S.kind(c)==='enemy').length,26);
for(const k of ['weapon','potion'])assert.equal(deck.filter(c=>S.kind(c)===k).length,9);
assert.throws(()=>S.start(Array(44).fill('H5')));
let g=S.start(S.shuffle(true));
const pick=(id,act)=>{S.play(g,id,act);inventory(g)};
const equipped=()=>{pick('D5','equip');pick('S12','strike');pick('H4','drink')};
equipped();
assert.equal(g.life,17);assert.equal(S.limit(g),12);
assert.deepEqual(g.room,['S10','S3','H7','C6']);
pick('C6','strike');
assert.throws(()=>pick('S10','strike'));
assert.throws(()=>pick(null,'flee'));
pick('S10','hand');assert.equal(g.life,6);assert.equal(S.limit(g),6);
g=S.start(S.shuffle(true));equipped();
pick('S10','strike');pick('C6','strike');pick('S3','strike');
assert.equal(g.life,11);assert.equal(S.limit(g),3);
pick('H7','drink');pick('D9','equip');assert.equal(S.limit(g),14);assert.equal(g.discard.length,7);
pick('C13','strike');assert.equal(g.life,14);
assert.deepEqual(g.room,['C14','S14','S13','H8']);
const room=g.room.slice();pick(null,'flee');assert.deepEqual(g.deck.slice(-4),room);
assert.deepEqual(g.room,['D8','C4','H9','S7']);
assert.throws(()=>pick(null,'flee'));
pick('H9','drink');assert.equal(g.life,20);
pick('S7','strike');pick('C4','strike');assert.ok(S.canFlee(g));
g=S.start(ordered(['D5','S6','C6','S11']));
pick('D5','equip');pick('S6','strike');pick('C6','strike');assert.equal(g.life,18);
g=S.start(ordered(['S9','H3','H8','S5']));
pick('S9','hand');pick('H3','drink');pick('H8','drink');
assert.equal(g.life,14);assert.equal(g.number,2);
g=S.start(ordered(['D5','S11','H10','H6']));
pick('D5','equip');pick('S11','strike');assert.equal(g.life,14);pick('H10','drink');assert.equal(g.life,20);
g=S.start(ordered(['C14','S10','C13','H6']));
const penalty=g.deck.filter(id=>S.kind(id)==='enemy').reduce((s,c)=>s+S.power(c),0);
pick('C14','hand');pick('S10','hand');assert.equal(g.score,-4-penalty);
assert.throws(()=>pick('C13','hand'));
g=S.start(ordered(['S14','C6','H2','H4']));pick('S14','hand');pick('C6','hand');assert.equal(g.over,'lost');
const order=['D10',...Array.from({length:13},(_,n)=>['C'+(14-n),'S'+(14-n)]).flat(),...Array.from({length:8},(_,n)=>['D'+(n+2),'H'+(n+2)]).flat(),'H10'];
order.splice(7,0,order.splice(42,1)[0]);
g=S.start(order);
const auto=id=>S.choices(g,id)[0].action;
for(const c of order.slice(0,42))pick(c,auto(c));
assert.equal(g.target,2);assert.equal(g.deck.length,0);assert.equal(S.canFlee(g),false);
pick('D9','equip');pick('H10','drink');assert.equal(g.over,'won');assert.equal(g.score,30);
for(let n=0;n<1500;n++){
  const order=S.shuffle();g=S.start(order);const history=[];
  while(!g.over){
    const cards=g.room.filter(Boolean);
    const id=cards[Math.floor(Math.random()*cards.length)];
    const move=(S.canFlee(g)&&Math.random()<.42)?[null,'flee']:[id,auto(id)];
    history.push(move);pick(...move);assert.ok(history.length<=59);
  }
  assert.deepEqual(S.replay(order,history),g);
}
console.log('Rules, complete 44-card win, loss, 1500 round trips and card conservation OK');
