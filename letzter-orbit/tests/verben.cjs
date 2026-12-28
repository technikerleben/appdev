// Called by tests/spiel.cjs with the saved game just before the side door.
const assert=require('node:assert/strict'),vm=require('node:vm');
module.exports=function checkVerbs(context,doc){
 const game=vm.runInContext(`({
  start:JSON.stringify(s), state:()=>JSON.stringify(s), current:()=>s,
  prepare(room,log,flags){
   s={...JSON.parse(this.start),room,...flags};
   s.log.push(...log);
   s.bag=plan.inventory(new Set(log)).filter(id=>!fitted(id));
   Object.assign(person,{x:180,y:171,face:1,dest:null,transport:null});
   dialog.close();repairing=false;reset();quiet();ui();
   return rescueObjects()
  },
  finish:()=>advance(10000),rescueAction,rescueHint
 })`,context);
 const verbs=doc.verbs.children.map(b=>b.id);
 assert.deepEqual(verbs,['go','look','take','open','close','use','talk','push','pull']);
 // [tap action, explicit verbs in addition to "look", observable effect].
 const exit=room=>['go','open use','room:'+room];
 const matrix={
  wheel:['open','open use','III · Drei Plätze, zwei Anschlüsse'],
  patient:['talk','talk','Enna / Der dritte Sitz'],jona:['talk','talk','Jona / Der dunkle Flur'],
  cot:['use','use push','Außenschleuse'],list:['look',''],
  belt:['open','open','cover'],fuse:['use','open use push','cabinet'],
  locker:['open','open','Krankenstation / Schrank'],bed:['use','use push','Rettungsliege'],
  cart:['look','',''],monitor:['look',''],pipes:['use','use','Tankstand / Leitungstest'],
  lever:['pull','pull use','pumping'],tank:['look',''],
  hold:['open','open use','folded'],stern:['open','open','c2'],
  port:['push','push use','b4'],lift:['use','use pull','Ladeplattform / Noch offen'],
  cockpit:['use','use','Ladeplattform / Noch offen'],spare:['open','open use','spareOpen'],
  seats:['use','use','Cockpit / Sitzplan'],skyline:['look',''],
  tohangar:exit('hangar'),tohall:exit('hall'),tolock:exit('lock'),tomed:exit('med'),toengine:exit('engine')
 };
 const lit=['s1','s2','s3','s4'],parts=[...lit,'a1','a2'],bed=[...parts,'a3'];
 const fuel=[...lit,'c1','c2','c3'],air=[...lit,'b1','b2','b3'];
 const aboard=[...bed,'a0','a4','b1','b2','b3','b4','c1','c2','c3','c4','e1'];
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
    if(id==='stern'&&v==='look'){
     assert(game.current().log.includes('c2'),label);
     assert.match(doc.speech.textContent,/Drei Striche/,label);
     const previous=JSON.parse(before);
     if(!previous.log.includes('c2')){previous.log.push('c2');previous.face=-1}
     assert.deepEqual(JSON.parse(game.state()),previous,label);
     continue
    }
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
    }else if(effect==='cabinet'){
     assert(!doc.fuseArt.hidden&&doc.canvas.hidden,label);
     assert.equal(game.current().log.includes('s4'),log.includes('s4'),label);
     assert.equal(doc.points.children.some(x=>x.id==='obj-checkPower'),true,label);
    }else if(effect.startsWith('room:')){
     assert.equal(game.current().room,effect.slice(5),label)
    }else if(['cover','folded','spareOpen','pumping','a1','b2','b4','c2','c4'].includes(effect)){
     if(effect==='b4'||effect==='c4'){
      assert(doc.dialog.open&&doc.speech.hidden,label);
      const [title,status,call,reply]=doc.content.children;
      const ack=doc.content.children.at(-1);
      if(effect==='b4')assert.equal(reply.children[0].className,'enna',label);
      assert.equal(title.textContent,'Bordfunk / Startfenster',label);
      assert.match(status.children[1],effect==='b4'?/eigene Luft/:/Schläuche ab/,label);
      assert.equal(call.children[0].className,'radio',label);
      assert.match(call.children[1],/^Noch 31 Minuten/,label);
      assert.equal(ack.textContent,'Verstanden',label)
     }else assert(!doc.dialog.open&&!doc.speech.hidden&&doc.speech.textContent,label);
     const after=game.current();
     if(['cover','folded','spareOpen','pumping'].includes(effect))assert.equal(after[effect],true,label);
     else{
      const changed=v!=='open'||!['a1','b2'].includes(effect);
      assert.equal(after.log.includes(effect),changed,label);
      if(effect==='c4')assert.equal(after.pumping,false,label);
      if(effect==='a1')assert.equal(after.bag.includes('rail'),changed,label);
      if(effect==='b2')assert.equal(after.bag.includes('bottle'),changed,label)
     }
    }else if(effect==='blocked'){
     assert(!doc.dialog.open&&!doc.speech.hidden&&doc.speech.textContent,label)
    }else if(effect==='roll'){
     assert.equal(vm.runInContext('person.transport?.mode',context),false,label)
    }else{
     assert(doc.dialog.open,label);
     assert.equal(doc.content.children[0].textContent,id==='patient'&&v==='use'?'Enna / Untersuchung':effect,label);
     if(flags.bedOut&&room==='lock'){
      const options=doc.content.children.map(x=>x.textContent);
      assert.equal(options.includes('Gemeinsam zur MÖWE'),log.includes('a0'),label)
     }
     if(id==='pipes')assert(game.current().log.includes('c1'),label)
    }
   }
  }
 }
 scene('hangar',[],{},{hold:['open','open use','blocked']});
 scene('lock',['s1'],{},{tohall:['go','open use','blocked']});
 scene('hall',lit,{cover:true,linked:true},{belt:['open','open','blocked'],fuse:['use','open use push','cabinet']});
 scene('hall',['s1','s2'],{},{fuse:['use','open use push','cabinet'],tomed:['go','open use','blocked'],toengine:['go','open use','blocked']});
 scene('hall',['s1','s2','s3'],{cover:true,linked:true},{belt:['open','open','blocked'],tomed:['go','open use','blocked'],toengine:['go','open use','blocked']});
 scene('med',lit,{},{bed:['use','use push','Rettungsliege']});
 scene('med',parts,{},{locker:['open','open','blocked']});
 scene('med',bed,{}, {locker:['open','open','blocked'],bed:['push','push use','roll']});
 const consent=['talk','talk','Außenschleuse'];
 const unexamined=['talk','talk use','Außenschleuse'];
 scene('lock',['s1','s2'],{},{patient:unexamined,jona:consent});
 scene('lock',bed,{bedOut:true},{patient:unexamined,jona:consent});
 scene('lock',[...bed,'a0'],{bedOut:true},{patient:consent,jona:consent});
 scene('engine',lit,{}, {lever:['pull','pull use','blocked']});
 scene('engine',fuel);
 scene('engine',fuel,{pumping:true},{lever:['push','push use','c4']});
 scene('hangar',air,{connected:true},{wheel:exit('lock')});
 const waiting=['talk','talk','Ladeplattform / Noch offen'];
 scene('hangar',[...bed,'a0','a4'],{folded:true,bedOut:true},{wheel:exit('lock'),hold:['open','open use take pull','blocked'],port:['look','use push','blocked'],patient:waiting,jona:waiting});
 scene('hangar',air,{folded:true,connected:true},{wheel:exit('lock'),hold:['take','open use take pull','a1']});
 scene('canyon',lit);
 scene('canyon',lit,{spareOpen:true},{spare:['take','open take use','b2']});
 scene('pit',aboard);
 assert.deepEqual([...tested].sort(),Object.keys(matrix).sort());
 assert(customReplies.size>=12);
 console.log('Chapter III: '+tested.size+' targets, '+pairs+' verb checks, '+denied+' refusals without state changes OK');
 // The last ARI hint must follow substeps even between two log entries.
 for(const [id,room,flags,target,v,words] of [
  ['s3','hall',{},'belt','open',/Öffne.*Wartungsklappe/],
  ['s3','hall',{cover:true},'belt','tool',/Benutze das Multitool/],
  ['s4','hall',{linked:true},'fuse','open',/Öffne.*Sicherungskasten/],
  ['a1','hangar',{folded:true},'hold','take',/Nimm.*Haltegriff/],
  ['a3','med',{fitFirst:'rail'},'bed','splint',/Benutze die Beinschiene/],
  ['a3','med',{fitFirst:'splint'},'bed','rail',/Benutze den Haltegriff/],
  ['b2','canyon',{},'spare','open',/Öffne das Notfach/],
  ['b2','canyon',{spareOpen:true},'spare','take',/Nimm.*Ersatzflasche/],
  ['b4','hangar',{connected:true},'port','push',/Drücke.*Sauerstoffanschluss/],
  ['c1','engine',{},'pipes','use',/Benutze den Tankstand/],
  ['c2','hangar',{},'stern','look',/Sieh dir.*Tankklappe/],
  ['c4','engine',{},'lever','pull',/Ziehe.*Hebel/],
  ['c4','engine',{pumping:true},'lever','push',/Drücke.*Hebel/]
 ]){
  const log=id==='s3'?['s1','s2']:id==='s4'?['s1','s2','s3']:
   id==='a3'?parts:id==='b4'?air:id==='c4'?fuel:lit;
  const obj=game.prepare(room,log,flags).find(x=>x.id===target);
  assert.match(game.rescueHint(id),words);
  assert(obj.allowed.includes(v)||game.current().bag.includes(v),id);
  const choice=doc.verbs.children.find(b=>b.id===v)||doc.items.children.find(b=>b.dataset.item===v);
  choice.onclick();doc.points.children.find(b=>b.id==='obj-'+target).onclick();game.finish();
  if(id==='s4'){
   assert.match(game.rescueHint(id),/TEST/);
   doc.points.children.find(x=>x.id==='obj-checkPower').onclick()
  }
  if(id==='a3'){
   const scene=doc.content.children.find(n=>n.className==='cotScene');
   scene.children.find(n=>n.dataset.socket===v).onclick()
  }
  const after=game.current();
  if(id==='s3'&&!flags.cover)assert(after.cover);
  else if(id==='b2'&&!flags.spareOpen)assert(after.spareOpen);
  else if(id==='c4'&&!flags.pumping)assert(after.pumping);
  else assert(after.log.includes(id),id)
 }
 console.log('Chapter III: ARI hints lead to working actions OK');
 // The controls show the player's settings, never the answer from the stern.
 const pumpText=()=>doc.content.children.filter(n=>n.tagName==='p').map(n=>n.textContent).join(' ');
 const solution=/\b(?:III|drei Striche)\s+(?:zur|ins)|(?:einer|ein Strich|\bI) zurück/i;
 for(const inspected of [false,true]){
  const steps=inspected?[...lit,'c2']:lit;
  for(const [send,backflow,feedback] of [
   [0,0,/beide Richtungen/],[2,1,/Riss/],[1,1,/verschiedene Rohre/],
   [1,3,inspected?/rückwärts/:/Heck/],[3,1,inspected?null:/Heck/]
  ]){
   game.prepare('engine',steps,{send,backflow});
   doc.points.children.find(n=>n.id==='obj-pipes').onclick();game.finish();
   assert.doesNotMatch(pumpText(),solution);
   if(!inspected)assert.match(pumpText(),/Heck/);
   doc.content.children.find(n=>n.textContent==='Test').onclick();
   assert.equal(game.current().log.includes('c3'),!feedback);
   if(feedback){
    assert.match(pumpText(),feedback);
    assert.doesNotMatch(pumpText(),solution)
   }
  }
 }
 game.prepare('engine',[...lit,'c1','c2'],{});
 vm.runInContext("panel('log')",context);
 assert(doc.content.children.some(n=>n.children.some(row=>row.children.some(t=>solution.test(t.textContent)))));
 vm.runInContext('jobHelp()',context);
 doc.content.children.find(n=>n.textContent==='Treibstoff').onclick();
 assert.doesNotMatch(pumpText(),solution);
 doc.content.children.find(n=>n.textContent==='Was genau soll ich tun?').onclick();
 assert.match(pumpText(),solution);
 console.log('Tankstand: no spoilers, stern log and explicit ARI hint OK');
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
