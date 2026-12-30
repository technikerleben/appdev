'use strict';
// The close-up is transient. A reload always returns to a safe spot in the airlock.
let examining=false;
function askExam(){
 if(s.room!=='lock'||!ready('a0'))return;
 popup('Enna / Untersuchung',[
  ...(!singleTrip&&!seen('examStart')?[
   ['enna','Mir geht’s gut.'],
   ['suit','Das sagen meine Patienten meistens, kurz bevor es kompliziert wird.']
  ]:[]),
  ...(singleTrip&&s.bedOut&&!seen('examStart')?[['enna','Lass sie einen Moment stehen.']]:[]),
  ['suit',singleTrip&&seen('examStart')?'Darf ich weitermachen?':'Darf ich mir dein Bein ansehen?'],
  ['enna',singleTrip&&seen('examStart')?'Ja. Die Lampe ein bisschen tiefer, bitte.':'Ja. Sag mir, bevor du was anfasst.']
 ],[['Bein ansehen',openExam]],'Noch warten');
 dialog.className='conversation patient'
}
function openExam(){
 if(s.room!=='lock'||!ready('a0'))return;
 const first=!seen('examStart');
 examining=true;person.dest=null;quiet();reset();record('examStart');ui();center();
 if(singleTrip&&first)return examLines([['ari','Puls und Atmung unauffällig.'],['suit','Enna, kannst du die Zehen bewegen?'],['enna','Bewegen kann ich sie.']]);
 examLines(first?[['ari','Alle Werte normal.'],['enna','Gut.']]:[['enna','Ich halte still.']])
}
function leaveExam(){
 examining=false;$('examArt').classList.remove('returnTouch');$('examArt').dataset.pose='';quiet();reset();ui();center()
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
// Positions on the full 480 × 200 close-up, independent of subtitle height.
function examObjects(){
 const area=(id,name,box,def='look')=>obj(id,name,box,0,def,'');
 return [
  area('askEnna','Enna fragen',[180,0,120,40],'talk'),
  area('readout','Anzeige',[22,0,106,52]),
  area('knee','Knie',[0,54,104,121]),
  area('bandage','Verband',[104,65,188,104]),
  // The straps are on top of the gauze. After treatment they lie below it.
  area('ties',seen('a0')?'Reste':'Bänder',seen('a0')?[133,169,121,31]:[158,41,113,80]),
  area('ankle','Knöchel',[292,71,86,86]),
  area('toes','Zehen',[378,47,94,105]),
  area('examExit','‹ Zur Schleuse',[343,0,137,40],'go')
 ]
}
function examPose(pose){
 const art=$('examArt');
 art.dataset.pose='';
 void art.offsetWidth; // Restart the gesture even if the same spot is checked twice.
 art.dataset.pose=pose
}
// Either visual inspection or the pressure test can establish the colour change.
function missingFinding(){
 if(!seen('toeColor')&&!seen('toeTest'))return 'colour';
 if(!seen('toeFeeling'))return 'feeling';
 if(!seen('wrapping'))return 'wrap';
 return ''
}
function examHint(direct){
 if(!examining)return direct?'Wähle im Gespräch mit Enna „Zeig mir das Bein“ und dann „Bein ansehen“.':'Frag Enna, ob du dir ihr Bein ansehen darfst.';
 switch(missingFinding()){
  case 'colour':return direct?'Tippe auf die Zehen und wähle „Ansehen“ oder „Druck prüfen“.':'Welche Farbe hat die Haut am Ende des Fußes?';
  case 'feeling':return direct?'Wähle „Enna fragen“.':'Ich kann ihren Puls messen. Aber was spürt Enna selbst?';
  case 'wrap':return direct?'Sieh dir den Verband am Unterschenkel an.':'Wie hat Jona den Verband befestigt?';
  default:return direct?'Benutze das Multitool am Verband oder an den beiden Bändern.':'Was schnürt das Bein ein? Die weiße Binde kannst du dranlassen.'
 }
}
function examAction(id,v,item){
 quiet();
 if(id==='examExit')return leaveExam();
 const done=seen('a0'),wrap=id==='bandage'||id==='ties';
 function observe(key,line){
  if(!seen(key)){record(key);save()}
  say(line)
 }
 if(item==='tool'&&wrap){
  if(done)return say('Die Kabelbinder sind ab. Der Verband bleibt dran.');
  if(missingFinding())return say('Erst untersuchen, dann schneiden. So viel weiß ich noch aus der Ausbildung.');
  if(!complete('a0'))return;
  examPose('cut');
  if(singleTrip){
   $('examArt').classList.add('returnTouch');
   return examLines([['suit','Ich mach die beiden Binder ab. Der Verband bleibt.'],['enna','Der kleine.'],['suit','Was?'],['enna','Du bist gerade an meinen kleinen Zeh gekommen.']])
  }
  return examLines([
   ['suit','Enna, ich löse die beiden Kabelbinder.'],
   ['enna','Ich spüre meine Zehen wieder!'],
   ['ari','Meine Werte sind fast gleich geblieben.'],
   ['suit','Darum haben wir auf Station Fenster. Zum Hinschauen, ARI.']
  ])
 }
 if(item==='scanner')return say('Puls und Atmung sind normal. Mehr kann ich hier nicht messen.',true);
 if(item)return say(item==='tool'?'Der Verband ist ersetzbar. Enna nicht.':'Meine Ausbildung war kurz. Aber dafür reicht sie.');
 if((id==='askEnna'||id==='toes')&&v==='talk'){
  if(done)return examLines([['enna','Jetzt spüre ich die Zehen wieder. Alle fünf.']]);
  if(!seen('toeFeeling')){record('toeFeeling');save()}
  examPose('touch');
  if(singleTrip)return examLines([['suit','Ich berühr jetzt einen Zeh. Sagst du mir, welchen?'],['enna','… Machst du schon?']]);
  return examLines([
   ['suit','Ich berühre jetzt deine Zehen. Spürst du das?'],
   ['enna','Ja.'],['suit','Wie deutlich?'],['enna','… Kaum.']
  ])
 }
 if(id==='toes'){
  if(done)return say('Die Farbe ist zurück. Und Enna wackelt schon mit den Zehen.');
  if(v==='look')return observe('toeColor','Die Zehen sind viel blasser als die Haut über dem Verband.');
  if(v==='push'||v==='use'){
   if(!seen('toeTest')){record('toeTest');save()}
   examPose('press');
   return examLines([['suit','Ich drücke kurz auf einen Zeh.'],['enna','Mach ruhig.'],['suit','Die Farbe kommt nur langsam zurück.']])
  }
  return say('Die fünf bleiben, wo sie sind.')
 }
 if(wrap){
  if(done)return say(id==='ties'?'Zwei Kabelbinder. Jona hätte damit auch die MÖWE festmachen können.':'Der Verband hält auch ohne die beiden Kabelbinder.');
  if(['look','open','pull','use'].includes(v)){
   examPose('check');
   return observe('wrapping',v==='look'?
    'Zwei Kabelbinder. Die schneiden tief in den Verband ein.':
    'Die Kabelbinder geben keinen Millimeter nach. Mit den Fingern komme ich da nicht weiter.')
  }
  return say('Der Verband soll dranbleiben.')
 }
 if(id==='ankle')return say(done?'Am Knöchel sieht die Haut wieder rosig aus.':'Der Knöchel ist geschwollen. Am Rand des Verbands ist ein tiefer Abdruck.');
 if(id==='readout')return v==='look'||v==='use'?say('Puls und Atmung normal. Mehr zeigt der Anzug nicht an.'):say('Die Anzeige hat keine Beschwerden.');
 if(id==='knee')return say(v==='look'?'Das Knie liegt ruhig auf Jonas Jacke.':'Das Knie lasse ich in Ruhe. Ich möchte diesen Dienst überleben.');
 return say(v==='look'?'Enna schaut mich an. Und dann auf ihren Fuß.':'Ich könnte sie auch einfach fragen.')
}
