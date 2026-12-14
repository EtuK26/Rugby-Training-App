"""Run the Rugby Training Week app on your own computer.

Keep this file in the same folder as index.html, style.css and app.js.
"""
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PORT = 8000  # change this if the port is already in use
folder = Path(__file__).resolve().parent
handler = partial(SimpleHTTPRequestHandler, directory=str(folder))

# Stop with a clear message if any app file is missing or misnamed.
missing = [n for n in ("index.html", "style.css", "app.js", "targets.js", "plan.js", "save.js") if not (folder / n).is_file()]
if missing:
    print("Can't find:", ", ".join(missing))
    print("Looked in:", folder)
    print("Files in that folder:")
    for item in sorted(folder.iterdir()):
        print("  ", item.name)
    input("Press Enter to close.")
    raise SystemExit(1)

with ThreadingHTTPServer(("127.0.0.1", PORT), handler) as server:
    url = f"http://127.0.0.1:{PORT}/index.html"
    print(f"App running at {url}")
    print("Press Ctrl+C to stop.")
    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
