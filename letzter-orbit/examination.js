'use strict';
// The close-up is transient. A reload always returns to a safe spot in the airlock.
let examining=false;
function askExam(){
 if(s.room!=='lock'||!ready('a0'))return;
 popup('Enna / Untersuchung',[
  ['suit','Darf ich mir dein Bein ansehen? Ich lasse es liegen, wie es ist.'],
  ['enna','Ja. Sag mir, bevor du was anfasst.']
 ],[['Bein ansehen',openExam]],'Noch warten')
}
function openExam(){
 if(s.room!=='lock'||!ready('a0'))return;
 const first=!seen('examStart');
 examining=true;person.dest=null;quiet();reset();record('examStart');ui();center();
 examLines(first?[['ari','Alle Werte normal.'],['enna','Gut.']]:[['enna','Ich halte still.']])
}
function leaveExam(){
 examining=false;quiet();reset();ui();center()
}
function examLines(lines){
 const output=$('examLines');output.replaceChildren();
 for(const [role,text] of lines){
  const row=document.createElement('div'),name=document.createElement('b');
  name.textContent={suit:'Ich',ari:'ARI',enna:'Enna'}[role];name.className=role;
  row.append(name,text);output.append(row)
 }
 speech.speak(lines)
}
function examObjects(){
 const area=(id,name,box,def='look')=>obj(id,name,box,0,def,'');
 return [
  area('askEnna','Enna',[10,4,92,30],'talk'),
  area('readout','Anzeige',[6,48,90,90]),
  area('knee','Knie',[99,48,86,90]),
  area('bandage','Verband',[188,48,134,90]),
  area('toes','Zehen',[325,48,149,90]),
  area('examExit','‹ Zur Schleuse',[335,4,139,30],'go')
 ]
}
function examAction(id,v,item){
 quiet();
 if(id==='examExit')return leaveExam();
 const done=seen('a0');
 function observe(key,line){
  if(!seen(key)){record(key);save()}
  say(line)
 }
 if(item==='tool'&&id==='bandage'){
  if(done)return say('Die Kabelbinder sind ab. Der Verband bleibt dran.');
  if(!complete('a0'))return;
  return examLines([
   ['suit','Ich löse die Kabelbinder. Die Farbe kommt zurück.'],
   ['enna','Oh. Das war wohl nicht gut.'],
   ['suit','ARI, „Gut“ heißt bei Enna „Frag noch mal“.']
  ])
 }
 if(item==='scanner')return say('Puls und Atmung sind normal. Damit bin ich am Ende meiner Möglichkeiten.',true);
 if(item)return say(item==='tool'?'Der Verband ist ersetzbar. Enna nicht.':'Meine Ausbildung war kurz. Aber dafür reicht sie.');
 if((id==='askEnna'||id==='toes')&&v==='talk'){
  if(done)return examLines([['enna','Jetzt spüre ich die Zehen wieder. Alle fünf.']]);
  if(!seen('toeFeeling')){record('toeFeeling');save()}
  return examLines([
   ['suit','Enna, ich berühre jetzt deine Zehen. Spürst du das?'],
   ['enna','Ja.'],['suit','Wie deutlich?'],['enna','… Kaum.']
  ])
 }
 if(id==='toes'){
  if(done)return say('Beide Füße haben wieder dieselbe Farbe.');
  if(v==='look')return observe('toeColor','Die Zehen sind blasser als am anderen Fuß.');
  if(v==='push'||v==='use'){
   if(!seen('toeTest')){record('toeTest');save()}
   return examLines([['suit','Ich drücke kurz auf einen Zeh.'],['suit','Die Farbe kommt nur langsam zurück.']])
  }
  return say('Die fünf bleiben, wo sie sind.')
 }
 if(id==='bandage'){
  if(done)return say('Der Verband hält auch ohne die beiden Kabelbinder.');
  if(['look','open','pull','use'].includes(v))return observe('wrapping',v==='look'?
   'Jona hat den Verband mit zwei Kabelbindern gesichert. Sehr gründlich.':
   'Die Kabelbinder geben keinen Millimeter nach. Mit den Fingern komme ich da nicht weiter.');
  return say('Der Verband soll dranbleiben.')
 }
 if(id==='readout')return v==='look'||v==='use'?say('Puls und Atmung normal. Mehr zeigt der Anzug nicht an.'):say('Die Anzeige hat keine Beschwerden.');
 if(id==='knee')return say(v==='look'?'Das Knie liegt ruhig auf Jonas Jacke.':'Das Knie lasse ich in Ruhe. Ich möchte diesen Dienst überleben.');
 return say(v==='look'?'Enna schaut mich an. Und dann auf ihren Fuß.':'Ich könnte sie auch einfach fragen.')
}
