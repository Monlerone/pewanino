Piano PWA — Minimal

Run locally:
1) Unzip this folder.
2) Start a static server in this directory:
   python3 -m http.server 5173
3) Open http://localhost:5173 in your browser.
4) On iPhone (same Wi‑Fi): open http://<your-mac-ip>:5173 in Safari, then Share → Add to Home Screen.

Notes:
- First tap/keypress initializes audio on iOS (normal).
- If you change any file, bump the CACHE version in sw.js (e.g., v1 → v2) to refresh the service worker cache.
- Your keys.svg must have each key as a separate shape with id like C, C#, D... or C4, C#4...
  This app will map 'C' → 'C4' automatically.
