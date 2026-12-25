'use strict';
// Vollständige Suche über Mengen erledigter Rätsel, unabhängig von der UI.
const assert=require('node:assert/strict');
const {nodes,byId,available,inventory,places,objects}=require('./plan.js');
assert.equal(Object.keys(byId).length,nodes.length);
for(const n of nodes){
 assert(places[n.where]);
 for(const id of n.need)assert(byId[id]);
 for(const id of [...n.add,...n.use])assert(objects[id]);
 for(const key of ['action','miss','hint','clue','result'])assert(n[key].length);
}
const checked=new Map();
let max=0,transitions=0;
function visit(done){
 const key=[...done].sort().join();
 const bag=inventory(done);
 max=Math.max(max,bag.length);
 assert(bag.length<=6,key);
 if(checked.has(key)){
  assert.deepEqual(checked.get(key).bag,[...bag].sort());
  return checked.get(key).paths
 }
 const next=nodes.filter(n=>available(n,done));
 assert.equal(done.has('e2'),done.size===nodes.length);
 let paths=0;
 if(done.has('e2')){
  assert.deepEqual(bag,['tool','scanner']);
  paths=1;
 }else{
  assert(next.length,'Sackgasse bei '+key);
  for(const n of next){
   transitions++;
   for(const k of n.use)assert(bag.includes(k),n.id);
   for(const k of n.add)assert(!bag.includes(k),n.id);
   const more=new Set(done);more.add(n.id);
   paths+=visit(more)
  }
 }
 checked.set(key,{bag:[...bag].sort(),paths});
 return paths
}
const paths=visit(new Set());
assert(!available(byId.a0,new Set(['s1'])));
assert(available(byId.a0,new Set(['s1','s2'])));
const beforeTransport=new Set(['s1','s2','s3','s4','a1','a2','a3']);
assert(!available(byId.a4,beforeTransport));
beforeTransport.add('a0');
assert(available(byId.a4,beforeTransport));
assert(!available(byId.a4,new Set(['s1','s2','a0'])));
for(const order of ['abc','acb','bac','bca','cab','cba']){
 const done=new Set();
 for(const group of ['start',...order,'end']){
  for(const n of nodes.filter(n=>n.group===group)){
   assert(available(n,done),order+': '+n.id);
   done.add(n.id)
  }
 }
 assert(done.has('e2'))
}
console.log({nodes:nodes.length,states:checked.size,transitions,paths,inventoryPeak:max});
