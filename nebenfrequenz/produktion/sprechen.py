import os
from scripts import program
from piper_tts import PiperVoice,SynthesisConfig
from scipy.io.wavfile import write
import numpy as np,onnxruntime as ort
def opts(make=ort.SessionOptions):
 o=make();o.intra_op_num_threads=4;o.inter_op_num_threads=1;return o
ort.SessionOptions=opts
os.makedirs('cuts',exist_ok=True)
voices={k:PiperVoice.load('voices/de_DE-'+n+'.onnx') for k,n in [('k','kerstin-medium'),('t','thorsten-high')]}
for name,lines in program.items():
 for i,l in enumerate(lines):
  if not isinstance(l,tuple):continue
  file=f'cuts/{name}{i}.wav'
  if os.path.isfile(file):continue
  k,s,txt=l
  out=np.concatenate([a.audio_float_array for a in voices[k].synthesize(txt,SynthesisConfig(length_scale=s,noise_scale=.53,noise_w_scale=.40,sentence_silence=.15))])
  print(file,round(len(out)/22050,2),txt,flush=True)
  write(file,22050,out)
