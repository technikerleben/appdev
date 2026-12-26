/* Scoundrel • rules v1.0, Zach Gage and Kurt Bieg, 2011.
   Card IDs are suit + numeric strength. Room slots stay in place until the
   corresponding card is played. Stored moves are replayed through the rules. */
const Scoundrel = (() => {
  'use strict';
  const full = ['S','C','H','D'].flatMap(s =>
    Array.from({length: 'SC'.includes(s) ? 13 : 9}, (_,i) => s+(i+2)));
  const lesson = ['D5','S12','H4','C6','S10','S3','H7','C13','D9','H8','C14','S14','S13','D8','C4','H9','S7'];
  const power = id => Number(id.slice(1));
  const kind = id => ({H:'potion',D:'weapon'}[id[0]] || 'enemy');
  const rank = id => ({11:'B',12:'D',13:'K',14:'A'}[power(id)] || power(id));
  const name = id => ({H:'Herz',D:'Karo',S:'Pik',C:'Kreuz'}[id[0]]+' '+
    ({11:'Bube',12:'Dame',13:'König',14:'Ass'}[power(id)] || power(id)));
  function shuffle(training=false) {
    const prefix=training ? lesson : [];
    const cards=full.filter(c=>!prefix.includes(c));
    for(let i=cards.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [cards[i],cards[j]]=[cards[j],cards[i]];
    }
    return prefix.concat(cards);
  }
  function fill(g, fled=false) {
    g.number++;
    g.fled=fled;
    g.potion=false;
    g.used=0;
    g.room=g.room.map(c=>c || g.deck.shift() || null);
    g.target=Math.min(3,g.room.filter(Boolean).length);
  }
  function start(order=shuffle()){
    if(!Array.isArray(order)||order.length!==44||new Set(order).size!==44||!order.every(c=>full.includes(c)))throw Error('Ungültiger Stapel');
    const g={deck:order.slice(),room:Array(4).fill(null),life:20,discard:[],weapon:null,
      kills:[],number:0,over:null,score:null,last:null,bonus:0};
    fill(g);
    return g;
  }
  function limit(g){return g.kills.length ? power(g.kills.at(-1)) : 14}
  function canFlee(g){return !g.over && !g.used && !g.fled && g.room.every(Boolean) && g.deck.length>0}
  function choices(g,id){
    if(g.over || !id || !g.room.includes(id))return [];
    const p=power(id);
    if(kind(id)==='potion')return [{action:'drink',delta:g.potion?0:Math.min(20-g.life,p)}];
    if(kind(id)==='weapon')return [{action:'equip',delta:0}];
    const opts=[{action:'hand',delta:-p}];
    if(g.weapon && p<=limit(g))opts.unshift({action:'strike',delta:Math.min(0,power(g.weapon)-p)});
    return opts;
  }
  function play(g,id,action){
    if(action==='flee'){
      if(!canFlee(g))throw Error('Flucht nicht möglich');
      g.deck.push(...g.room);g.room.fill(null);
      g.last={action,room:g.number};fill(g,true);return;
    }
    const choice=choices(g,id).find(c=>c.action===action);
    if(!choice)throw Error('Ungültiger Zug');
    const {delta}=choice;
    g.room[g.room.indexOf(id)]=null;
    g.last={id,action,delta,wasted:action==='drink' && g.potion,room:g.number};
    g.life+=delta; g.used++;
    switch(action){
      case 'equip':
        if(g.weapon)g.discard.push(g.weapon,...g.kills);
        g.weapon=id;g.kills=[];break;
      case 'strike':g.kills.push(id);break;
      case 'drink':g.potion=true;g.discard.push(id);break;
      case 'hand':g.discard.push(id);break;
    }
    if(g.life<=0){
      g.over='lost';
      g.score=g.life-g.deck.reduce((sum,c)=>sum+(kind(c)==='enemy'?power(c):0),0);
    }else if(!g.room.some(Boolean) && !g.deck.length){
      g.over='won';
      if(g.life===20 && kind(id)==='potion')g.bonus=power(id);
      g.score=g.life+g.bonus;
    }else if(g.used===g.target)fill(g);
  }
  function replay(order,moves){
    const g=start(order);
    if(!Array.isArray(moves)||moves.length>60)throw Error('Ungültiger Verlauf');
    for(const [id,action] of moves)play(g,id,action);
    return g;
  }
  return {start,shuffle,limit,canFlee,choices,play,replay,kind,power,rank,name};
})();
if(typeof module!=='undefined')module.exports=Scoundrel;
