# Local Setup (Termux)

`termux.py` is the main launcher for the Termux/local version.

- Start: `python3 termux.py`
- Local service: `pages/notinwebsite/local.py` (a separate developer-only tool, bound to a loopback interface)
- Public GitHub Pages site does not execute Python; it only links to the local service where appropriate.
- Admin access is protected and validated server-side by the local service.
