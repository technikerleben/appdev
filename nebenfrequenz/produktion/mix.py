from scripts import program
import numpy as np,subprocess,json
from scipy import signal
from scipy.io.wavfile import read
S=22050
np.random.seed(66)
def band(x,lo,hi):return signal.sosfilt(signal.butter(3,[lo,hi],fs=S,btype='bandpass',output='sos'),x)
def sec(d):return int(d*S)
def tm(d):return np.arange(sec(d))/S
def norm(x,g):return x*(g/(np.mean(x*x)**.5+.00001))
def noise(d,l,h):return norm(band(np.random.randn(sec(d)),l,h),1)
def sin(t,f):return np.sin(2*np.pi*f*t)
def fade(x,a=.01,b=.035):
 x[:sec(a)]*=np.linspace(0,1,sec(a))
 x[-sec(b):]*=np.linspace(1,0,sec(b))
 return x
def add(x,at,y,g=1):
 a=sec(at);n=min(len(x)-a,len(y));x[a:a+n]+=y[:n]*g
def note(f,d,kind='bell'):
 t=tm(d)
 if kind=='bell':y=sin(t,f)+.42*sin(t,f*2.008)*np.exp(-5*t)+.18*sin(t,f*3.23)*np.exp(-9*t)
 if kind=='brass':y=np.sum([sin(t-.00032*(1-np.exp(-82*t)),f*i)/i**.8 for i in range(1,7)],0)
 return fade(y*np.exp(-t*(2.5 if kind=='bell' else 1.1)),.009,min(.06,d/3))
def jingle(k):
 if k=='funk':
  t=tm(.64);return fade(noise(.64,550,3400)*(.035+.054*np.exp(-12*t))+sin(t,1400)*.05*(t<.08))
 if k=='pause':
  x=tm(5)*0
  for i,n in enumerate([0,7,10,14,17,14,10,7]):
   add(x,i*.38,note(220*2**(n/12),2),.15)
   add(x,i*.38+.25,note(220*2**(n/12),2),.045)
  return x
 if k=='sport':
  x=tm(4.65)*0
  for i,(n,d) in enumerate([(0,2),(4,1),(7,1),(12,3),(7,1),(9,2),(11,2),(12,6)]):
   at=[0,2,3,4,7,8,10,12][i]*.22
   for m in [n,n-12,n-5]:add(x,at,note(392*2**(m/12),d*.2,'brass'),.058)
  for i,n in enumerate([0,7,0,4,5,7,0,0]):
   at=.44*i
   add(x,at,note(98*2**(n/12),.37,'brass'),.11)
   t=tm(.25);add(x,at,np.exp(-17*t)*(.32*sin(t,106-120*t) if i%2==0 else .19*noise(.25,280,6000)))
   add(x,at+.22,noise(.25,5000,9700)*np.exp(-26*t),.046)
  return fade(x+.16*np.roll(x,int(S*.121)))
 if k=='ton':return .17*note(915,.45)
 freqs={'signal':[523,659,784],'verkehr':[880,660,880,1175],'harfe':[330,494,588,740,988,1175]}[k]
 x=tm(1.85 if k!='harfe' else 3.2)*0
 for i,f in enumerate(freqs):
  add(x,i*(.17 if k=='harfe' else .23),note(f,2 if k=='harfe' else .6),.155)
 return fade(x)
def render(name,x,cap):
 x=band(x,120,6800);x=.87*np.tanh(x*1.6)
 print(name,len(x)/S,round(np.std(x),3))
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(S),'-ac','1','-i','-','-b:a','56k','../audio/'+name+'.mp3'],input=x.astype('<f4').tobytes(),check=True)
 captions[name]=cap
captions={}
for name,lines in program.items():
 parts=[];cap=[];at=0
 for i,v in enumerate(lines):
  if isinstance(v,tuple):
   x=read(f'cuts/{name}{i}.wav')[1].astype(float)
   ix=np.where(abs(x)>.012)[0]
   x=x[max(0,ix[0]-1400):ix[-1]+2600]
   if name in ['ruf','antwort']:x=band(x,350,3300)
   x=fade(norm(x,.135),.005,.014)
   x=np.r_[x,tm(.23)*0]
   title=v[2]
  elif isinstance(v,str):
   x=jingle(v);title=dict(sport='♪ Sportfanfare ♪',harfe='♪',signal='♪ Pausenzeichen ♪',verkehr='♪ Verkehrsfunk ♪',ton='[Piepton]',funk='[Funkrauschen]',pause='♪')[v]
  else:x=tm(v)*0;title=''
  end=at+len(x)/S
  if title:cap.append([round(at,2),round(end,2),title])
  at=end;parts.append(x)
 x=np.concatenate(parts)
 if name in ['ruf','antwort','nacht']:
  x+=noise(at+1,430,3300)[:len(x)]*(.016 if name!='nacht' else .005)
  x+=np.roll(x,sec(.165))*.105
 if name=='nachhall':
  for idx,f in enumerate([165,247,294,370,494]):
   for when in np.arange(idx*.6,at,4.35):add(x,when,note(f,2.4),.024)
 render(name,x,cap)
t=tm(33);ocean=np.zeros_like(t)
for i,(l,h) in enumerate([(72,480),(380,1800),(1400,6800)]):
 swell=(.5+.5*sin(t+i*1.4,4/33))*(.62+.38*sin(t,3/33))
 ocean+=noise(33,l,h)*(.021+.076*swell**2)/(1+i*.28)
for when in [5,10,15,25,30]:
 for j in range(17):
  t0=tm(.6);bell=(sin(t0,1170 if j%2 else 935)+.49*sin(t0,1830 if j%2 else 1480)+.31*sin(t0,2733))*np.exp(-t0*11)
  add(ocean,when+j*.057,fade(bell,.002),.128)
render('watt',ocean,[[i,i+1.4,'[Ein Telefon klingelt.]'] for i in [5,10,15,25,30]])
open('../texte.js','w').write('const captions = '+json.dumps(captions,ensure_ascii=False,indent=1)+';\n')
