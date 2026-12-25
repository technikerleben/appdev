// Called by tests/spiel.cjs with the saved game just before the side door.
const assert=require('node:assert/strict'),vm=require('node:vm');
module.exports=function checkVerbs(context,doc){
 const game=vm.runInContext(`({
  start:JSON.stringify(s), state:()=>JSON.stringify(s), current:()=>s,
  prepare(room,log,flags){
   s={...JSON.parse(this.start),room,...flags};
   s.log.push(...log);
   s.bag=plan.inventory(new Set(log));
   Object.assign(person,{x:180,y:171,face:1,dest:null,transport:null});
   dialog.close();reset();quiet();ui();
   return rescueObjects()
  },
  finish:()=>advance(10000),rescueAction
 })`,context);
 const verbs=doc.verbs.children.map(b=>b.id);
 assert.deepEqual(verbs,['go','look','take','open','close','use','talk','push','pull']);
 // [old tap action, explicit verbs in addition to "look", observable effect].
 const exit=room=>['go','open use','room:'+room];
 const matrix={
  wheel:['open','open use','III · Drei Plätze, zwei Anschlüsse'],
  patient:['talk','talk','Enna / Der dritte Sitz'],jona:['talk','talk','Jona / Der dunkle Flur'],
  cot:['use','use push','Außenschleuse'],list:['look',''],
  belt:['open','open','Gepäckband'],fuse:['use','use push','Sicherungskasten'],
  locker:['open','open','Krankenstation / Schrank'],bed:['use','use push','Krankenstation / Liege'],
  cart:['use','',''],monitor:['look',''],pipes:['use','use','Maschinenraum / Tankstand'],
  lever:['pull','pull use','Treibstoff / MÖWE'],tank:['look',''],
  hold:['open','open use','MÖWE / Sitz drei'],stern:['open','open','Heck / Tankklappe'],
  port:['use','push use','Plattform / Sauerstoff'],lift:['use','use pull','Ladeplattform / Noch offen'],
  cockpit:['use','use','Ladeplattform / Noch offen'],spare:['open','open take use','Kapsel 07 / Notfach'],
  seats:['use','use','Cockpit / Sitzplan'],skyline:['look',''],
  tohangar:exit('hangar'),tohall:exit('hall'),tolock:exit('lock'),tomed:exit('med'),toengine:exit('engine')
 };
 const lit=['s1','s2','s3','s4'],parts=[...lit,'a1','a2'],bed=[...parts,'a3'];
 const fuel=[...lit,'c1','c2','c3'],air=[...lit,'b1','b2','b3'];
 const aboard=[...bed,'a4','b1','b2','b3','b4','c1','c2','c3','c4','e1'];
 const tested=new Set(),customReplies=new Set();
 let pairs=0,denied=0;
 function scene(room,log,flags={},overrides={}){
  for(const entry of game.prepare(room,log,flags)){
   const id=entry.id;
   const expected=overrides[id]||matrix[id];
   assert(expected,'Missing test for '+id);
   tested.add(id);
   const [tap,allowed,effect]=expected;
   assert.equal(entry.default,tap,id);
   for(const button of doc.verbs.children){
    const o=game.prepare(room,log,flags).find(x=>x.id===id);
    const v=button.id==='go'?tap:button.id;
    const label=[room,id,button.id,JSON.stringify(flags)].join(' ');
    const before=game.state();
    const permitted=v==='go'||v==='look'||allowed.split(' ').includes(v);
    assert.equal(o.allowed.includes(v),permitted,label);
    // Exercise the real two clicks, including default verb selection and walk-to.
    button.onclick();
    doc.points.children.find(x=>x.id==='obj-'+id).onclick();
    game.finish();
    pairs++;
    if(v==='look'||!permitted){
     assert(!doc.dialog.open,label);
     assert.equal(game.state(),before,label);
     assert(!doc.speech.hidden&&doc.speech.textContent,label);
     if(v==='look'){assert.equal(doc.speech.textContent,o.look,label);continue}
     denied++;
     const line=doc.speech.textContent;
     assert.notEqual(line,o.look,label);
     if(o.replies[v]===line)customReplies.add(id);
     if(id==='fuse'&&v==='talk')assert.match(line,/Sicherung verloren/);
     if(id==='patient'&&v==='take')assert.match(line,/Tragen darf ich sie nicht/);
     if(id==='cart'&&v==='use')assert.match(line,/Multitool/);
     // A direct call must be safe too, even if the click guard is bypassed.
     doc.speech.hidden=true;
     game.rescueAction({...o,action:()=>assert.fail(label)},'',v);
     assert.equal(game.state(),before,label);
     assert(!doc.speech.hidden&&!doc.dialog.open,label);
     assert.equal(doc.speech.textContent,line,label);
    }else if(effect.startsWith('room:')){
     assert.equal(game.current().room,effect.slice(5),label)
    }else if(effect==='blocked'){
     assert(!doc.dialog.open&&!doc.speech.hidden&&doc.speech.textContent,label)
    }else if(effect==='roll'){
     assert.equal(vm.runInContext('person.transport?.mode',context),false,label)
    }else{
     assert(doc.dialog.open,label);
     assert.equal(doc.content.children[0].textContent,effect,label)
    }
   }
  }
 }
 scene('hangar',[],{},{hold:['open','open use','blocked']});
 scene('lock',['s1'],{},{tohall:['go','open use','blocked']});
 scene('hall',lit,{cover:true,linked:true},{belt:['open','open','blocked'],fuse:['use','use push','blocked']});
 scene('hall',['s1','s2'],{},{fuse:['use','use push','blocked'],tomed:['go','open use','blocked'],toengine:['go','open use','blocked']});
 scene('hall',['s1','s2','s3'],{cover:true,linked:true},{belt:['open','open','blocked'],tomed:['go','open use','blocked'],toengine:['go','open use','blocked']});
 scene('med',lit,{},{bed:['use','use push','blocked']});
 scene('med',parts,{},{locker:['open','open','blocked']});
 scene('med',bed,{}, {locker:['open','open','blocked'],bed:['push','push use','roll']});
 const consent=['talk','talk','Außenschleuse'];
 scene('lock',bed,{bedOut:true},{patient:consent,jona:consent});
 scene('engine',lit,{}, {lever:['pull','pull use','blocked']});
 scene('engine',fuel,{}, {pipes:['use','use','Treibstoff / MÖWE']});
 scene('engine',fuel,{pumping:true},{pipes:['use','use','Treibstoff / MÖWE'],lever:['push','push use','Treibstoff / MÖWE']});
 scene('hangar',air,{connected:true},{wheel:exit('lock')});
 const waiting=['talk','talk','Ladeplattform / Noch offen'];
 scene('hangar',[...bed,'a4'],{folded:true,bedOut:true},{wheel:exit('lock'),hold:['open','open use take pull','blocked'],port:['use','use push','blocked'],patient:waiting,jona:waiting});
 scene('hangar',air,{folded:true,connected:true},{wheel:exit('lock'),hold:['open','open use take pull','MÖWE / Sitz drei']});
 scene('canyon',lit);
 scene('pit',aboard);
 assert.deepEqual([...tested].sort(),Object.keys(matrix).sort());
 assert(customReplies.size>=12);
 console.log('Chapter III: '+tested.size+' targets, '+pairs+' verb checks, '+denied+' refusals without state changes OK');
 // The shared fallback must not override earlier one-off jokes or start a journey.
 for(const [room,id,v,reply] of [
  ['land','planet','take',/Rucksack/],['ridge','plant','talk',/Gruß/],
  ['ridge','down','talk',/Echo/],['bridge','falls','take',/Bild davon/],
  ['hangar','engine','talk',/bedankt/]
 ]){
  game.prepare(room,[],{plotted:false});
  doc.verbs.children.find(b=>b.id===v).onclick();
  doc.points.children.find(b=>b.id==='obj-'+id).onclick();
  game.finish();
  assert.equal(game.current().room,room);
  assert(!doc.dialog.open&&!doc.speech.hidden);
  assert.match(doc.speech.textContent,reply)
 }
 console.log('Chapters I and II: specific jokes and shared replies OK');
};
