#!/usr/bin/env python3
"""Serve the built CV locally for testing before deploying.

Usage:
    python3 scripts/Serve.py                 # serve dist/ on port 8000
    python3 scripts/Serve.py --port 3000     # choose another port
    python3 scripts/Serve.py --watch         # rebuild automatically on changes

The server binds to 127.0.0.1. Open http://127.0.0.1:PORT/ in a browser.
With --watch, edits to data/, templates/, assets/js, or assets/css trigger
a rebuild before the next request is served.
"""

import argparse
import functools
import http.server
import os
import threading

import Build

# Locate the project root and the dist output.
projectRoot = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
distPath = os.path.join(projectRoot, "dist")

# Folders watched for changes when --watch is enabled.
watchedFolders = [
    os.path.join(projectRoot, "data"),
    os.path.join(projectRoot, "templates"),
    os.path.join(projectRoot, "assets", "js"),
    os.path.join(projectRoot, "assets", "css"),
]


def CollectStamps():
    # Snapshot the modification times of every watched file.
    stamps = {}
    for folder in watchedFolders:
        if not os.path.isdir(folder):
            continue
        for root, dirs, files in os.walk(folder):
            for name in files:
                path = os.path.join(root, name)
                stamps[path] = os.path.getmtime(path)
    return stamps


class RebuildingHandler(http.server.SimpleHTTPRequestHandler):
    # Serve files from dist/ and rebuild first when sources changed.

    watchEnabled = False
    lastStamps = {}

    def __init__(self, *args, **kwargs):
        # Serve strictly from the dist directory.
        super().__init__(*args, directory=distPath, **kwargs)

    def do_GET(self):
        # Rebuild before serving when any watched file changed.
        if self.watchEnabled:
            self.MaybeRebuild()
        return super().do_GET()

    @classmethod
    def MaybeRebuild(cls):
        # Rebuild once when the watched snapshot changed.
        current = CollectStamps()
        if current != cls.lastStamps:
            print("[watch] change detected; rebuilding...")
            try:
                Build.MinifyAssets()
                Build.CopyAssets()
                siteData = Build.LoadJson("Site.json")
                scholarStats = Build.LoadJson("ScholarStats.json")
                fileName, html = Build.BuildView(siteData, scholarStats)
                Build.WriteFile(os.path.join(distPath, fileName), html)
                Build.PatchServiceWorker(distPath, ["index.html"])
                Build.GenerateSitemap(distPath, siteData, ["index.html", "modern/"])
                print("[watch] rebuild complete.")
            except Exception as error:
                print("[watch] rebuild FAILED:", error)
            cls.lastStamps = current

    def log_message(self, format, *args):
        # Prefix local request logs for easier reading.
        print("[serve] " + (format % args))


def main():
    # Parse the command line arguments.
    parser = argparse.ArgumentParser(description="Serve the built CV locally.")
    parser.add_argument("--port", type=int, default=8000, help="port to listen on")
    parser.add_argument("--watch", action="store_true", help="rebuild automatically on changes")
    args = parser.parse_args()

    # Fail fast with a helpful message when nothing was built yet.
    if not os.path.exists(os.path.join(distPath, "index.html")):
        raise SystemExit("dist/index.html not found. Run scripts/Build.py first.")

    # Prime the watch snapshot when watching is requested.
    RebuildingHandler.watchEnabled = args.watch
    RebuildingHandler.lastStamps = CollectStamps()

    # Serve until interrupted by the user.
    handler = functools.partial(RebuildingHandler)
    with http.server.ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        print("Serving dist/ at http://127.0.0.1:%d/ (Ctrl+C to stop)" % args.port)
        print("Modern app: http://127.0.0.1:%d/modern/" % args.port)
        if args.watch:
            print("Watch mode: edits to data/, templates/, assets/js, assets/css rebuild automatically.")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nStopped.")


if __name__ == "__main__":
    main()
