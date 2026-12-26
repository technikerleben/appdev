'use strict';
// A single target list for mouse, touch and keyboard. It uses exactly the same actions as the scene.
function displayTargets(visible){
 visible=visible&&prefs.hints;
 $('ari').hidden=!prefs.hints;
 $('detect').hidden=!prefs.hints;
 $('targets').hidden=!visible;
 $('points').classList.toggle('show',visible);
 $('points').classList.toggle('unaided',!prefs.hints);
 $('detect').setAttribute('aria-expanded',visible)
}
function targetButton(name,run){
 if(!prefs.hints)return;
 const b=document.createElement('button');
 b.textContent=name;b.onclick=run;
 $('targets').append(b)
}
function itemButton(id,label,run){
 const b=document.createElement('button');
 b.dataset.item=id;b.title=label;b.setAttribute('aria-label',label);
 b.append(itemArt(id));b.onclick=run;return b
}
function panButtons(){
 const el=$('world');
 $('west').hidden=!(el.scrollLeft>2);
 $('east').hidden=!(el.scrollLeft+el.clientWidth<el.scrollWidth-2)
}
function trackActor(x,center=false){
 const el=$('world');
 if(!(el.scrollWidth>el.clientWidth))return;
 const pos=x/480*el.scrollWidth-el.scrollLeft,margin=el.clientWidth*.37;
 if(center)el.scrollLeft+=pos-el.clientWidth*.5;
 else if(pos<margin)el.scrollLeft+=pos-margin;
 else if(pos>el.clientWidth-margin)el.scrollLeft+=pos-el.clientWidth+margin;
 panButtons()
}
$('world').onscroll=panButtons;
for(const [id,sign] of [['west',-1],['east',1]]){
 $(id).onclick=()=>$('world').scrollBy({left:sign*$('world').clientWidth*.66,behavior:'smooth'})
}
