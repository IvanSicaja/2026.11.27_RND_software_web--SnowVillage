"""
Führt die Abnahmetests (Acceptance Testing) aller 5 Werkzeuge nacheinander aus.
Startet dafür selbst die Website mit festen Testdaten und beendet sie danach.

    python run_all.py                       # alle Werkzeuge
    python run_all.py pytest selenium       # nur bestimmte Werkzeuge

Jedes Werkzeug ist unabhängig – man kann es auch einzeln starten (siehe README im jeweiligen Ordner).
"""
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

from start_server import start, stop

HERE = Path(__file__).resolve().parent
PORT = int(os.environ.get("ACCEPTANCE_PORT", "3100"))
BASE_URL = f"http://localhost:{PORT}"
NPM = shutil.which("npm") or "npm"
NPX = shutil.which("npx") or "npx"
PY = sys.executable

# Werkzeug -> (Ordner, Befehl)
SUITES = {
    "pytest": ("pytest", [PY, "-m", "pytest"]),
    "playwright": ("playwright", [NPX, "playwright", "test"]),
    "selenium": ("selenium", [PY, "-m", "unittest", "-v", "test_acceptance.py"]),
    "robot-framework": ("robot-framework", [PY, "-m", "robot", "--outputdir", "results", "--variable", f"BASE_URL:{BASE_URL}", "acceptance.robot"]),
    "gherkin": ("gherkin", [PY, "-m", "behave"]),
}


def main(selected):
    unknown = [s for s in selected if s not in SUITES]
    if unknown:
        sys.exit(f"Unbekannt: {', '.join(unknown)}. Möglich: {', '.join(SUITES)}")
    names = selected or list(SUITES)
    env = {**os.environ, "BASE_URL": BASE_URL}
    server = start(PORT)
    results = {}
    try:
        for name in names:
            folder, cmd = SUITES[name]
            cwd = HERE / folder
            print(f"\n{'=' * 70}\n  {name}  ({cwd.relative_to(HERE.parent.parent)})\n{'=' * 70}", flush=True)
            if name == "playwright" and not (cwd / "node_modules").exists():
                subprocess.run([NPM, "install", "--no-audit", "--no-fund"], cwd=cwd, check=True)
            t0 = time.time()
            code = subprocess.run(cmd, cwd=cwd, env=env).returncode
            results[name] = (code, time.time() - t0)
    finally:
        stop(server)

    print(f"\n{'=' * 70}\n  ERGEBNIS ABNAHMETESTS\n{'=' * 70}")
    for name, (code, secs) in results.items():
        print(f"  {'PASSED' if code == 0 else 'FAILED':7}  {name:16} {secs:6.1f} s")
    return 0 if all(code == 0 for code, _ in results.values()) else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
