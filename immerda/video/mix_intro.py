"""Mix the independently generated Sound stems at the cue points.
Usage: python mix_intro.py FX NARRATION HENRIKE KUCKUCK DISCOVERY OUT.wav
"""
import sys, subprocess, numpy as np, wave
FX,NARR,HEN,BIRD,END,OUT=sys.argv[1:]
SR=48000
def read(p):
    data=subprocess.check_output(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'])
    return np.frombuffer(data,dtype='<f4').reshape(-1,2).copy()
def fade(x,secs=.05):
    n=min(round(secs*SR),len(x)//2)
    if n: x[:n]*=np.linspace(0,1,n)[:,None];x[-n:]*=np.linspace(1,0,n)[:,None]
    return x
def normalize(x,peak):
    return x*(peak/max(1e-6,float(np.abs(x).max())))
mix=np.zeros((40*SR,2),dtype=np.float32)
def add(x,t):
    s=round(t*SR);n=min(len(x),len(mix)-s)
    mix[s:s+n]+=x[:n]
# Preserve the original ambient track, lift quiet passages without overdriving the three effects.
fx=read(FX)
# gentle time-domain compressor, preserve the stereo panorama
fx=np.tanh(fx*7)*.30
add(fade(fx,.3),0)
for p,pos,a,b in [(NARR,.85,0,7.0),(HEN,14.9,0,5.25),(BIRD,21.4,0,3.55),(END,33.3,1.95,6.35)]:
    speech=read(p)[round(a*SR):round(b*SR)]
    add(fade(normalize(speech,.62)),pos)
# Avoid clipping while retaining the natural gaps in the dialogue.
mix*=min(1,.95/max(.001,float(np.abs(mix).max())))
with wave.open(OUT,'wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
    w.writeframes((mix*32767).astype('<i2').tobytes())
