"""Generate the four original German lines with public Hugging Face Piper models.
Usage: python synth_intro.py MODEL_DIRECTORY WAV_DIRECTORY
Install piper-tts>=1.5 (tested 1.9.2); download both .onnx and .onnx.json files
from https://huggingface.co/rhasspy/piper-voices (see README).
"""
from pathlib import Path
import subprocess, sys
models, out = map(Path, sys.argv[1:])
out.mkdir(parents=True, exist_ok=True)
K = models / 'de_DE-kerstin-medium.onnx'
T = models / 'de_DE-thorsten_emotional-medium.onnx'
lines = [
    ('narration', K, None, 1.05, 'Dienstagabend. Ein Anruf ohne Namen, eine Adresse: Haus Immerda.'),
    ('henrike', K, None, 1.03, 'Jetzt. Kommissarin Henrike Jetzt. Ist hier jemand?'),
    ('kuckuck', T, 0, 1.25, 'Kommt darauf an … wann.'),
    ('discovery', K, None, 1.10, 'Da liegt jemand vor der Standuhr. Den sehe ich mir zuerst an.'),
]
for name, model, speaker, speed, words in lines:
    cmd = [sys.executable, '-m', 'piper', '-m', str(model), '-f', str(out / (name+'.wav')),
           '--length-scale', str(speed), '--sentence-silence', '0.12']
    if speaker is not None: cmd += ['--speaker', str(speaker)]
    subprocess.run(cmd, input=words+'\n', text=True, check=True)
