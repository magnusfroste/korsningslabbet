"""omni.py – voice lines from Shipholm's voice "omni" (OmniVoice, CC BY-NC) for the generators.

Needs an API token of the account in the environment: SHIPHOLM_API_KEY=... python3 <generator>
Never put the key in the repository. The file name (the id) is the caller's; the text is read
exactly as given.
"""
import json
import os
import time
import urllib.request

API = "https://api.shipholm.com/mcp"
TENANT = "wm7w6gke"
SPEED = 0.95  # about the pace of the old lines


def _post(body, key, sid=None):
    head = {"Content-Type": "application/json", "Accept": "application/json, text/event-stream",
            "Authorization": "Bearer " + key}
    if sid:
        head["Mcp-Session-Id"] = sid
    req = urllib.request.Request(API, json.dumps(body).encode("utf-8"), head)
    with urllib.request.urlopen(req, timeout=300) as r:
        text = r.read().decode("utf-8")
        sid = r.headers.get("Mcp-Session-Id") or sid
    if text.lstrip().startswith(("event:", "data:")):
        text = [l[5:] for l in text.splitlines() if l.startswith("data:")][-1]
    return json.loads(text), sid


def _call(key, args):
    _, sid = _post({"jsonrpc": "2.0", "id": 1, "method": "initialize",
                    "params": {"protocolVersion": "2025-06-18", "capabilities": {},
                               "clientInfo": {"name": "skolappar-voice", "version": "1"}}}, key)
    res, _ = _post({"jsonrpc": "2.0", "id": 2, "method": "tools/call",
                    "params": {"name": "speak", "arguments": args}}, key, sid)
    res = res.get("result") or res
    out = res.get("structuredContent") or json.loads((res.get("content") or [{}])[0].get("text") or "{}")
    if res.get("isError") or "files" not in out:
        raise RuntimeError(str(out)[:300])
    return out


def speak(text, path, tries=6):
    """Read text with omni into path (mp3). True when the file is there and omni read it."""
    key = os.environ.get("SHIPHOLM_API_KEY")
    if not key:
        raise SystemExit("SHIPHOLM_API_KEY is not set (an API token of the account)")
    fid = os.path.splitext(os.path.basename(path))[0]
    for n in range(tries):
        if n:
            time.sleep(60)  # one GPU: wait for omni rather than take another voice
        try:
            out = _call(key, {"tenant": TENANT, "voice": "omni", "speed": SPEED,
                              "lines": [{"id": fid, "text": text}]})
        except Exception as e:  # noqa: BLE001 - try again
            print("omni:", e)
            continue
        f = out["files"][0]
        if (f.get("read_by") or f.get("voice") or out.get("voice")) != "omni":
            print("omni did not answer; another voice read it, trying again")
            continue
        urllib.request.urlretrieve(f["url"], path)
        if os.path.getsize(path) > 400:
            return True
    if os.path.exists(path):
        os.remove(path)
    return False
