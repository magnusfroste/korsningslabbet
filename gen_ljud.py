#!/usr/bin/env python3
"""Genererar mp3 för varje mening appen faktiskt säger (ur genetik.js), plus lines.js.

    python3 gen_ljud.py

Meningarna byggs i genetik.js (meningar()) – inte ur strängliteraler i app.js – så att
ihopsatta fraser som "Mamma har stort G och litet g." också får en fil.
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")
LJUD = os.path.join(PUB, "ljud")
VOICE = "sv-SE-SofieNeural"
ROSTEN = "/opt/data/projects/skolappar-next/tools/rosten.js"

os.makedirs(LJUD, exist_ok=True)

raw = subprocess.check_output(["node", "-e",
    "const G=require('./public/genetik.js');console.log(JSON.stringify(G.meningar()))"],
    cwd=HERE)
meningar = json.loads(raw)
print(f"{len(meningar)} meningar")


def hash_id(t):
    return hashlib.md5(t.encode("utf-8")).hexdigest()[:10]


def tala(text):
    hid = hash_id(text)
    out = os.path.join(LJUD, hid + ".mp3")
    if os.path.exists(out) and os.path.getsize(out) > 800:
        return hid
    import time
    for försök in range(4):
        p = subprocess.run([sys.executable, "-m", "edge_tts", "--voice", VOICE, "--rate=-4%",
                            "--text", text, "--write-media", out], capture_output=True)
        if p.returncode == 0 and os.path.exists(out) and os.path.getsize(out) > 800:
            return hid
        time.sleep(2 + försök * 3)
    raise RuntimeError("edge-tts nekade: " + text + " :: " + p.stderr.decode()[-200:])


for t in meningar:          # en i taget: tjänsten stänger av vid för många parallella
    tala(t)

lines = {t: hash_id(t) for t in meningar}
with open(os.path.join(LJUD, "lines.js"), "w", encoding="utf-8") as f:
    f.write("/* Genererad av gen_ljud.py – en mp3 per mening appen säger. */\n")
    f.write("window.__ROST = " + json.dumps(lines, ensure_ascii=False, indent=1) + ";\n")

shutil.copy(ROSTEN, os.path.join(LJUD, "rosten.js"))
print(f"{len(lines)} filer i {LJUD}")