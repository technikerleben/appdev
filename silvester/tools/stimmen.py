"""Erzeugt lokale Stimmen für die beiden Figuren aus LINES. Aufruf siehe README."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import tempfile
import wave

from piper_tts import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets/audio/stimmen"
MODELS = {
    # Dateistamm, Tonhöhenfaktor, relative Sprechdauer
    "funki": ("de_DE-kerstin-medium", 1.145, 0.97),
    "pk": ("de_DE-thorsten-high", 1.105, 0.98),
}


def spoken(text):
    text = re.sub(r"\[[^\]]*\]\s*", "", text)
    text = text.replace("P, E, N, G", "Pe, Eh, Enn, Geh").replace("PENG", "Peng")
    text = text.replace("Tschühüss", "Tschüss").replace("Psst!", "Pssst!")
    for n, word in enumerate(["null", "eins", "zwei", "drei", "vier", "fünf"]):
        text = re.sub(rf"\b{n}\b", word, text)
    return text


def render(model, text, pitch, length, target):
    if re.search(r"\[(excited|giggles|shouts|cheerfully)\]", text):
        pitch *= 1.025
        length *= 0.96
    elif re.search(r"\[(whispers|pouting|nervous)\]", text):
        pitch *= 0.975
        length *= 1.06
    cfg = SynthesisConfig(length_scale=length, noise_scale=0.56, noise_w_scale=0.65, sentence_silence=0.115)
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "line.wav"
        with wave.open(str(wav), "wb") as w:
            model.synthesize_wav(spoken(text), w, syn_config=cfg)
        filters = (
            "highpass=f=85,"
            f"asetrate=22050*{pitch},aresample=24000,atempo={1/pitch},"
            "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-52dB:start_silence=0.045,"
            "loudnorm=I=-17:TP=-2.5:LRA=8,aresample=24000"
        )
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(wav), "-af", filters,
                        "-ac", "1", "-c:a", "libmp3lame", "-b:a", "72k", str(target)], check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("models", type=Path)
    parser.add_argument("ids", nargs="*", help="Nur diese Zeilen erstellen, sonst alle")
    args = parser.parse_args()
    lines = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", "import {LINES} from './js/texte.js';console.log(JSON.stringify(LINES))"],
        cwd=ROOT,
    ))
    if set(args.ids) - lines.keys():
        parser.error("Unbekannte Zeilen-ID")
    OUT.mkdir(parents=True, exist_ok=True)
    for who, (name, pitch, length) in MODELS.items():
        selected = [(key, text) for key, (speaker, text) in lines.items()
                    if speaker == who and (not args.ids or key in args.ids)]
        if not selected:
            continue
        model = PiperVoice.load(args.models / (name + ".onnx"))
        for key, text in selected:
            render(model, text, pitch, length, OUT / (key + ".mp3"))
            print(key, flush=True)
        del model


if __name__ == "__main__":
    main()
