"""Run from repository root after npm ci and Python setup."""
import subprocess
import sys
import time
from urllib.error import HTTPError, URLError
from urllib.request import urlopen

api = subprocess.Popen([sys.executable, "-m", "uvicorn", "main:app"])
processes = [api]
try:
    processes.append(subprocess.Popen(
        ["node", "node_modules/vite/bin/vite.js", "--strictPort"], cwd="frontend"))
    for attempt in range(30):
        try:
            with urlopen("http://127.0.0.1:8000/api/health", timeout=2):
                break
        except URLError:
            if attempt == 29:
                raise
            time.sleep(.3)
    for path in ["/", "/main.tsx", "/api/health", "/api/ready"]:
        for attempt in range(30):
            assert all(p.poll() is None for p in processes)
            try:
                result = urlopen("http://127.0.0.1:5173" + path, timeout=20)
            except HTTPError as exc:
                result = exc
            except URLError:
                if attempt == 29:
                    raise
                time.sleep(.3)
                continue
            with result:
                print(path, result.status, result.read(90))
                if result.status == 500 and attempt < 29:
                    time.sleep(.3)
                    continue
                assert result.status == 200 or (path == "/api/ready" and result.status == 503)
            break
finally:
    for process in processes:
        process.terminate()
        process.wait()
