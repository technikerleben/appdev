// Klang ohne Dateien: tiefes Pumpen, Sturm und Wasser aus gefiltertem Rauschen.
let ac,g={},an=false,ziel={};
function bau(){ac=new(window.AudioContext||window.webkitAudioContext)();const n=ac.sampleRate*4,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.2}for(let i=0;i<8000;i++){const k=i/8000;d[i]=d[i]*k+d[n-8000+i]*(1-k)}
 const h=ac.createGain();h.gain.value=.8;h.connect(ac.destination);
 const spur=(name,art,f,q,mod,tief)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=(n-8000)/ac.sampleRate;const fi=ac.createBiquadFilter();fi.type=art;fi.frequency.value=f;fi.Q.value=q;const v=ac.createGain();v.gain.value=0;s.connect(fi).connect(v).connect(h);s.start();const o=ac.createOscillator(),og=ac.createGain();o.frequency.value=mod;og.gain.value=tief;o.connect(og).connect(fi.frequency);o.start();g[name]=v.gain};
 spur('sturm','bandpass',520,.6,.17,260);spur('wasser','lowpass',240,.4,.09,70);spur('luft','bandpass',900,.4,.05,120);
 const pu=ac.createGain();pu.gain.value=0;pu.connect(h);for(const [f,k] of [[47,.5],[70.6,.16],[94.3,.07]]){const o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f;v.gain.value=k;o.connect(v).connect(pu);o.start()}g.pumpe=pu.gain}
export function mische(z){ziel=z;if(!an)return;for(const k in g)g[k].setTargetAtTime(z[k]||0,ac.currentTime,.35)}
export function schalte(){an=!an;if(an&&!ac)bau();if(ac)an?ac.resume():ac.suspend();if(an)mische(ziel);return an}
document.addEventListener('visibilitychange',()=>{if(ac&&an)document.hidden?ac.suspend():ac.resume()});
