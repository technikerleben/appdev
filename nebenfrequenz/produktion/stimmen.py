"""Lädt nur die beiden hier verwendeten Stimmen. Aus diesem Ordner starten."""
from pathlib import Path
import urllib.request
import hashlib

CHECKSUMS = {
    "de_DE-kerstin-medium.onnx.json": "cf620f4fa16400f7e49d16b08fda3979d50f12d245870c0657e3b2e7ebf05081",
    "de_DE-thorsten-high.onnx": "9df1c43c61149ef9b39e618e2b861fbe41e1fcea9390b2dac62e8761573ea4f1",
    "de_DE-kerstin-medium.onnx": "c56d70475fb99248a20e60dafbcd107475e60d7e01deec18ba65201d288d015d",
    "de_DE-thorsten-high.onnx.json": "6de734444e4c3f9e33b7ebe2746dbc19b71e85f613e79c65acf623200b99a76a"
}

root = "https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/"
voices = Path("voices")
voices.mkdir(exist_ok=True)
for name, quality in [("thorsten", "high"), ("kerstin", "medium")]:
    for ext in [".onnx", ".onnx.json"]:
        file = f"de_DE-{name}-{quality}{ext}"
        dest = voices/file
        if not dest.is_file():
            print("Lade", file)
            urllib.request.urlretrieve(f"{root}{name}/{quality}/{file}", dest)
        if hashlib.sha256(dest.read_bytes()).hexdigest() != CHECKSUMS[file]:
            raise RuntimeError(f"Unerwartete Version von {file}. Bitte vor der Produktion prüfen.")
