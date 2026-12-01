"""
Startet die Website für die Abnahmetests – mit FESTEN Wetterdaten (test-data/open-meteo-response.json),
damit jeder Test jedes Mal dasselbe Ergebnis sieht (auch ohne Internet).

    python start_server.py              -> http://localhost:3000   (Strg+C beendet)
    python start_server.py --port 3100

Voraussetzung: einmal im Ordner main/web "npm install" ausgeführt.
"""
import argparse
import os
import shutil
import signal
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
WEB = HERE.parents[1] / "main" / "web"
FIXTURE = HERE / "test-data" / "open-meteo-response.json"


def start(port: int) -> subprocess.Popen:
    node = shutil.which("node")
    if not node:
        sys.exit("Node.js wurde nicht gefunden. Bitte Node.js 20+ installieren.")
    if not (WEB / "node_modules").exists():
        sys.exit(f"Bitte zuerst im Ordner {WEB} 'npm install' ausführen.")
    env = {**os.environ, "PORT": str(port), "WEATHER_FIXTURE": str(FIXTURE), "NODE_ENV": "production"}
    proc = subprocess.Popen([node, "server.js"], cwd=WEB, env=env)
    url = f"http://localhost:{port}/healthz"
    for _ in range(100):  # max. 20 Sekunden warten
        try:
            with urllib.request.urlopen(url, timeout=1) as res:
                if res.status == 200:
                    return proc
        except OSError:
            time.sleep(0.2)
        if proc.poll() is not None:
            sys.exit(f"Server konnte nicht starten (Port {port} schon belegt?).")
    proc.terminate()
    sys.exit("Server hat nicht rechtzeitig geantwortet.")


def stop(proc: subprocess.Popen) -> None:
    if proc.poll() is None:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--port", type=int, default=3000)
    args = parser.parse_args()
    server = start(args.port)
    print(f"\nWebsite läuft mit Testdaten auf http://localhost:{args.port}  –  Strg+C zum Beenden\n")
    try:
        signal.signal(signal.SIGTERM, lambda *_: sys.exit(0))
        server.wait()
    except (KeyboardInterrupt, SystemExit):
        pass
    finally:
        stop(server)
