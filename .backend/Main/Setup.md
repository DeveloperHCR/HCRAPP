# Local Setup (Termux)

`termux.py` is the main launcher for the Termux/local version.

- Start: `python3 termux.py`
- Local service: `pages/notinwebsite/local.py` (localhost-only; connection settings remain local to the developer environment)
- Public GitHub Pages site does not execute Python; it only links to the local service where appropriate.
- Admin access is protected and validated server-side by the local service.
