"""Generate private offline MP3s from scripts/voice-lines.mjs on this machine."""
import base64
import json
import re
import sys
from pathlib import Path

import lameenc
import numpy as np
from supertonic import TTS

texts = json.load(sys.stdin)
recordings = json.loads(Path("src/lib/recordings.json").read_text())
output = Path(sys.argv[1] if len(sys.argv) > 1 else "class-audio.json")
previous = json.loads(output.read_text()) if output.exists() else {}
engine = TTS(model="supertonic-3", intra_op_num_threads=3)
styles = {key: engine.get_voice_style(voice_name=key) for key in ("M3", "F1")}


def synthesize(spoken, voice, speed):
    np.random.seed(42)
    audio, _ = engine.synthesize(spoken, voice_style=styles[voice], lang="ko",
                                 speed=speed, total_steps=9)
    pcm = audio.flatten()
    rate = engine.sample_rate
    pcm = pcm / np.max(np.abs(pcm)) * .87
    active = np.flatnonzero(np.abs(pcm) > .009)
    return pcm[max(0, active[0]-rate//10):active[-1]+rate//5]


def render(text):
    # Synthesize each alternative separately so the model cannot elide a particle.
    parts = re.split(r"[A-Za-z]+|[+/]", text.replace("ㄹ", "리을"))
    voice = "M3" if re.search("누나|^형| 형", text) else "F1"
    speed = 0.88 if len(parts) > 1 or text.endswith("?") or text.endswith("러 가요.") else 1.0
    pcm = np.concatenate([synthesize(part.strip(), voice, speed) for part in parts
                          if re.search("[가-힣]", part)])
    rate = engine.sample_rate
    encoder = lameenc.Encoder()
    encoder.set_in_sample_rate(rate)
    encoder.set_channels(1)
    encoder.set_bit_rate(64)
    encoder.set_quality(2)
    mp3 = encoder.encode((pcm * 32767).astype("<i2").tobytes()) + encoder.flush()
    return base64.b64encode(mp3).decode("ascii")


clips = {}
for i, word in enumerate(texts):
    if word.rstrip(".!") in recordings:
        continue
    clips[word] = previous.get(word) or render(word)
    if i % 20 == 0:
        print(i, "of", len(texts), flush=True)
        output.write_text(json.dumps({**previous, **clips}, ensure_ascii=False))
output.write_text(json.dumps(clips, ensure_ascii=False))
print(len(clips), "generated pronunciations")
