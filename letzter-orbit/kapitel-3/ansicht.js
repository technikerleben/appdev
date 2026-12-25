'use strict';
const el=id=>document.getElementById(id);
const {places,objects,groups,nodes,byId,available,inventory}=plan;
const done=new Set(),buttons={},counts={};
let active='s1';
function make(parent,tag,cls,txt){
 const item=document.createElement(tag);item.className=cls;
 if(txt!==undefined)item.textContent=txt;
 parent.append(item);return item
}
for(const [id,title,sub] of groups){
 const root=el(id);
 const header=make(root,'div','group');
 counts[id]=make(header,'div','kicker');
 make(header,'h2','',title);
 make(header,'p','',sub);
 const pair=!['start','end'].includes(id);
 const items=nodes.filter(n=>n.group===id);
 for(const [index,n] of items.entries()){
  // A0 can be done from S2 onward, independently of A1–A3.
  const i=id==='a'?index-1:index;
  if(i>0&&!(pair&&i===1))make(root,'div','arrow',n.id==='a4'?'A0 + A3 ↓':'↓');
  if(i===1&&pair)make(root,'div','both','in beliebiger Reihenfolge');
  const btn=make(root,'button','node');
  const label=make(btn,'span','node-label');
  const number=make(label,'span','code',n.id.toUpperCase());
  const status=make(label,'span','state');
  make(btn,'strong','',n.name);
  make(btn,'span','where',places[n.where]);
  buttons[n.id]={btn,status,number};
  btn.onclick=()=>inspect(n.id)
  if(n.id==='a0')make(root,'div','both','ab S2 · unabhängig von A1–A3')
 }
}
function inspect(id){
 active=id;paint();
 if(matchMedia('(max-width: 860px)').matches) {
  el('inspector').classList.add('open');el('close').focus({preventScroll:true})
 }
}
function closeDetails(){
 el('inspector').classList.remove('open');
 buttons[active].btn.focus({preventScroll:true})
}
el('close').onclick=closeDetails;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&el('inspector').classList.contains('open'))closeDetails()});
function paint(){
 for(const n of nodes){
  const {btn,status}=buttons[n.id],checked=done.has(n.id),ready=available(n,done);
  status.textContent=checked?'✓ Erledigt':ready?'Offen':'Wartet';
  btn.classList.toggle('ready',ready);
  btn.classList.toggle('checked',checked);
  btn.setAttribute('aria-pressed',active===n.id)
 }
 for(const [id] of groups){
  const list=nodes.filter(n=>n.group===id);
  const title=id==='start'?'Einstieg':id==='end'?'Gemeinsam':'Weg '+id.toUpperCase();
  counts[id].textContent=title+'  ·  '+list.filter(n=>done.has(n.id)).length+' / '+list.length
 }
 el('score').textContent=done.size===nodes.length?'Drei von drei · Kapitel abgeschlossen':done.size+' / '+nodes.length+' Stationen';
 el('progress').max=nodes.length;el('progress').value=done.size;
 el('clear').disabled=el('undo').disabled=!done.size;
 const n=byId[active],box=el('detail');
 box.replaceChildren();
 make(box,'div','kicker',active.toUpperCase()+'   /   '+places[n.where]);
 make(box,'h2','',n.name);
 const missing=n.need.filter(id=>!done.has(id));
 if(missing.length){
  make(box,'div','micro','Noch erforderlich');
  for(const id of missing)make(box,'button','req','↖ '+byId[id].name).onclick=()=>inspect(id)
 }
 make(box,'p','',n.clue);
 for(const [name,value] of [['Handlung',n.action],['Sichtbare Folge',n.result]]){
  make(box,'div','micro',name);make(box,'p','',value)
 }
 const more=make(box,'details','');
 make(more,'summary','','Fehlversuch und ARIs Hinweis');
 make(more,'p','',n.miss);make(more,'p','hint','ARI · „'+n.hint+'“');
 const bag=inventory(done);
 make(box,'div','micro','Inventar · '+bag.length+' / 6');
 const tags=make(box,'div','bag');
 for(const k of bag)make(tags,'span',n.use.includes(k)&&available(n,done)?'used':'',objects[k]);
 if(available(n,done)){
  const mark=make(box,'button','mark','✓ Station abschließen');
  mark.onclick=()=>{
   done.add(n.id);
   const options=nodes.filter(x=>available(x,done));
   active=(options.find(x=>x.group===n.group)||options[0]||n).id;
   paint();
   if(!el('inspector').classList.contains('open'))buttons[active].btn.scrollIntoView({block:'nearest'});
  }
 }else make(box,'p','notice',done.has(n.id)?(done.has('e2')?'Drei von drei. Bereit für Kapitel IV.':'✓ In diesem Durchlauf erledigt.'):'Du kannst die Lösung vorab lesen. Die markierten Vorgänger müssen zuerst abgeschlossen sein.');
 if(done.size&&done.size<nodes.length){
  const next=nodes.filter(x=>available(x,done)&&x.id!==n.id);
  if(next.length){
   make(box,'div','micro','Auch möglich');
   for(const x of next)make(box,'button','req',x.id.toUpperCase()+' · '+x.name).onclick=()=>inspect(x.id)
  }
 }
 el('inspector').scrollTop=0
}
el('undo').onclick=()=>{active=[...done].pop();done.delete(active);paint()};
el('clear').onclick=()=>{done.clear();active='s1';paint()};
for(const id of ['tree','map'])el(id+'Tab').onclick=()=>{
 closeDetails();
 for(const t of ['tree','map']){
  el(t).hidden=t!==id;
  el(t+'Tab').setAttribute('aria-pressed',id===t)
 }
 el(id+'Tab').focus({preventScroll:true});
 window.scrollTo({top:0})
};
paint();
