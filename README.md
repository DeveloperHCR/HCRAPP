# DeveloperHCR

<p align="center">
  <img src=".backend/Main/data.png" alt="DeveloperHCR logo" width="180">
</p>

**Independent software development and technology**

[![GitHub stars](https://img.shields.io/github/stars/DeveloperHCR/HCRAPP?style=for-the-badge&logo=github&label=GitHub%20stars)](https://github.com/DeveloperHCR/HCRAPP/stargazers)
[![README views](https://visitor-badge.laobi.icu/badge?page_id=DeveloperHCR.HCRAPP-README&left_text=README%20views&logo=github&right_color=0891b2)](https://visitor-badge.laobi.icu/)
[![Commits applied](https://img.shields.io/badge/commits_applied-97-0891b2?style=for-the-badge&logo=git&logoColor=white)](#commits-applied)

DeveloperHCR designs premium digital experiences across web, Android, AI-assisted tools, and developer-first software. This repository contains the official static website, DevX OS release information, visual assets, and supporting documentation for the project ecosystem.

## About

DeveloperHCR focuses on practical software and accessible digital experiences with a polished, product-first style. Core areas include:

- AI-assisted applications and developer workflows
- Android software and virtual desktop experiences
- Premium responsive web design and product storytelling
- Productivity tools and software experimentation

The website includes responsive project pages, a local-first search interface, defensive browser tools, and an installable offline shell. Static hosting does not provide authenticated cloud accounts, AI services, or server control.

## Website

The site is a static HTML and JavaScript project served by GitHub Pages. The root URL opens the DeveloperHCR Engine search page; Home remains available from navigation. No build step or package installation is required.

| Page | What it contains |
| --- | --- |
| Home | DeveloperHCR platform dashboard, featured projects, engine/tools/download/documentation links, and configured production-service status |
| Engine | External web search with Private Session and no local history by default; local answer snippets are not a cloud AI service |
| Projects | HCRAPP, DevX OS, DevX Billing, and Engine project details, release links, and demos |
| Tools | Browser-local creative, system, and defensive security utilities, including local JSON, URL, hash, and regex tools |
| Gallery | Filterable published artwork with an accessible image viewer; project screenshots appear when supplied |
| DevX Billing | Local invoice workspace with browser-only saving, export/import, print, and fullscreen support |
| Contact | Email, public location, Google Map, and a message form that opens a prefilled email in the visitor's email app |
| Downloads | Direct links to official release assets with version/platform information; no client-side password gate |
| Settings, Status, Changelog, About, Services, AI & API, Documentation, Gallery | Local preferences, in-browser resource checks, release notes, and company/project information |
| Privacy, Terms | Website privacy and usage information |

### Local Gemini and server integration

The optional local service in `pages/notinwebsite/local.py` can connect to Google Gemini when `GEMINI_API_KEY` (or `GOOGLE_API_KEY`) is present in the environment used to start the service. The public local status endpoint reports configuration, and the protected dashboard test remains the primary connection check. The localhost Gemini chat endpoint is intended only for the DeveloperHCR origin and local use; never commit API keys.

When the local service is running on `127.0.0.1:3383`, the Engine can report its Gemini status and send chat prompts through that service. If Gemini is not configured or the service is unreachable, the Engine continues to use its local/case-insensitive answer training and web search rather than silently claiming cloud AI is available.

Home and About include an estimated full-update countdown targeting 1 May 2027 (00:00 UTC). Home includes a searchable defensive-security tip library with more than 1000 generated tips; the material is limited to authorized defensive and privacy practices.

The site supports English, Hindi, and Hinglish. Navigation, language selection, page-view badge display, and copyright year use lightweight JavaScript.

The Home and Status pages make a real health request only when `js/config.js` contains a production `serviceHealthEndpoint`. The checked endpoint must be a public HTTPS health URL that allows browser CORS requests; HTTP success indicates availability, while a failing response, explicit unhealthy JSON body, timeout, or network error is shown as unavailable. This repository does not currently configure that endpoint, so the interface displays **SERVER STATUS — NOT CONFIGURED**. GitHub Pages serves static files and is not represented as a backend.

Tools process input in the browser by default. The header checker sends a browser `HEAD` request only after the user enters a URL, and QR generation sends its text to the named external QR service only after explicit opt-in. Browser CORS and network policies are not bypassed.

The contact form uses a `mail to:` link to open the visitor's configured email app with the message addressed to `developerhcr@gmail.com`. The visitor must review and send the email; the website itself does not transmit or store form submissions.

The hosted site's Admin area is marked not configured because no production authentication backend is connected. A separate local developer utility remains available through the Termux launcher; it is not used by the public website.

Private Session is enabled by default and prevents the Engine from saving search queries locally. Search requests still go to the selected external provider, which may process them. The Account page is a convenience profile only, not a login or authentication system. Local preferences may be stored in browser storage; passwords and API secrets are not.

### DevX OS browser demo

The DevX OS browser demo is an interactive website simulation with Files, Notes, Settings, a sample System Overview, Calculator, Calendar, a local-only sample Browser, a simulated safe Terminal, a sample System Monitor, and About. It is not the Android application or a real operating system; nothing is persisted or sent, and system resources are not accessed. The Android release remains available from the [DevX OS stable release](https://github.com/DeveloperHCR/HCRAPP/releases/tag/DevXOS-3.0(stable)).

### DevX Billing demo safety

The HCRAPP invoice workspace (`pages/devx-billing.html`) saves invoices only in browser storage when you select **Save invoice**; use export/backup to keep a separate copy. It does not send invoices to a server. Browser storage is not encrypted and is available to pages on the same origin, so avoid real customer or payment information on shared devices.

The separate [DevX_Billing repository](https://github.com/DeveloperHCR/DevX_Billing) also publishes a hosted demo. It is a different application with its own behavior and privacy details; review that project's source before entering any data. Do not assume the separate demo and this local HCRAPP workspace share the same features or storage guarantees.

### Stars, views, and commits

The GitHub stars badge is live. Website views count page loads through the visitor-badge service; repeated loads by the same person count separately, and counts may include automated traffic. The README has a separate counter. Commits applied shows the all-time total commits in this repository and is also surfaced on the GitHub Pages site. These are not GitHub repository traffic statistics. GitHub makes repository traffic views available to repository owners in [Insights → Traffic](https://github.com/DeveloperHCR/HCRAPP/graphs/traffic).

## Project links

- **Repository:** [github.com/DeveloperHCR/HCRAPP](https://github.com/DeveloperHCR/HCRAPP)
- **DeveloperHCR website:** [developerhcr.github.io/HCRAPP](https://developerhcr.github.io/HCRAPP/)
- **DevX OS browser demo:** [Try the interactive desktop preview](https://developerhcr.github.io/HCRAPP/pages/devx-os-demo.html)
- **DevX Billing demo:** [Try the live demo](https://developerhcr.github.io/DevX_Billing/)
- **DevX Billing repository:** [github.com/DeveloperHCR/DevX_Billing](https://github.com/DeveloperHCR/DevX_Billing)
- **DevX Billing release:** [DevX_billing_1.3.2](https://github.com/DeveloperHCR/DevX_Billing/releases/tag/DevX_billing_1.3.2)
- **GitHub release/tag:** [DevXOS-3.0(stable)](https://github.com/DeveloperHCR/HCRAPP/releases/tag/DevXOS-3.0(stable))
- **Public location:** Phuljori, Giridih, Jharkhand, India ([Google Maps](https://maps.app.goo.gl/qQdrrygNBAHfPKD16))
- **YouTube:** [DeveloperHCR](https://youtube.com/@developerhcr)
- **Email:** [developerhcr@gmail.com](mailto:developerhcr@gmail.com)
- **Stable DevX OS APK:** [Download](<https://github.com/DeveloperHCR/HCRAPP/releases/download/DevXOS-3.0(stable)/DevXOS3.0.apk>)

## Run the website locally

No package installation is required. From the repository root, run:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). For a more polished preview, refresh once the page is loaded and explore the page motion and UI details.

### Termux / local launcher

`termux.py` is the **only** main launcher for the Termux/local version. Do not use `.backend/Main/Data/backend.py`; the Termux/local architecture runs through `termux.py` and `pages/notinwebsite/local.py`.

Run it from the repository root:

```bash
python3 termux.py
```

On startup, `termux.py` shows a professional centered terminal interface, completes first-time/local setup initialization, and initializes the localhost-only service when needed.

**Terminal startup shows:**
- `DeveloperHCR™`
- `First Time Setup`
- `Name: USER`
- `Admin password: must be configured before access`
- `Admin: Protected`

The local Python service is a separate developer tool in `pages/notinwebsite/local.py`. It runs only when explicitly started with Termux/local Python; it is not the production service checked by the website, and GitHub Pages does not execute it.

#### Launcher options (`termux.py`)

```bash
python3 termux.py            # show startup interface and initialize/start local service
python3 termux.py --show     # show interface/status without starting the service
python3 termux.py --setup    # run setup and initialize/start the local service
python3 termux.py --no-start # show/setup without starting the local service
python3 termux.py --name "USER"
```

#### Local service (`pages/notinwebsite/local.py`)

The local service provides an optional localhost-only admin/setup dashboard and API. It is a separate developer/deployment option, not part of the hosted site's runtime.

```bash
python3 pages/notinwebsite/local.py --status
python3 pages/notinwebsite/local.py --set-admin-password
```

- The service binds to a loopback interface for admin safety.
- Admin authentication is validated server-side by the local service. It fails closed until an admin password is configured; no public/default password is shipped.
- Configure the password interactively on the developer machine before starting the service. It must be at least 12 characters and is stored locally as a salted PBKDF2 hash. Disabling authentication is not supported.
- The hosted About page does not connect to this local developer service.
- Local runtime/config/state files are stored under user config/state directories (for example under `$XDG_CONFIG_HOME` / `$XDG_STATE_HOME` or `~/.config` / `~/.local/state`).

## Deployment

The GitHub Actions workflow in [`.github/workflows/static.yml`](.github/workflows/static.yml) deploys the repository to GitHub Pages whenever changes are pushed to `main`. The Pages build source should be set to **GitHub Actions** in the repository settings.

## Repository structure

```text
.
├── .backend/Main/       # Logo image and local setup notes
│   ├── Setup.md
│   └── data.png         # DeveloperHCR logo
├── .github/workflows/   # GitHub Pages deployment workflow
├── assets/images/       # Website logo and artwork
├── data/web/            # Nested static backend-status page
├── js/                  # Site navigation and small UI behaviors
├── pages/               # Site pages and local Termux service assets
│   ├── notinwebsite/
│   │   └── local.py     # Localhost-only Termux/local service and admin dashboard
│   └── ...              # Public website pages
├── About.md             # About DeveloperHCR and project overview (served at /HCRAPP/About.md)
├── index.html           # Website homepage
└── termux.py            # Main Termux/local launcher and first-time setup initializer
```


## Commits applied

**Total commits applied (all time): 97** — tracked alongside GitHub stars and README/website views. Latest: `afa4e0a` (2026-11-23) — Add local web setup backend and post-setup URL prompt.

<details>
<summary>All commits applied over time (chronological, 97 commits)</summary>

- `9edfc87` (2026-10-07) — Initial commit
- `5a06690` (2026-10-07) — Create README.md
- `4b27865` (2026-10-07) — /data/
- `55415c6` (2026-10-07) — Create About.md
- `bc08e37` (2026-10-07) — Update README.md
- `fd4fb67` (2026-10-07) — Update README.md
- `ed290c0` (2026-10-07) — Update README.md
- `5c2375c` (2026-10-08) — Update README.md
- `e5011b9` (2026-10-08) — Update README.md
- `c76ce46` (2026-10-08) — Update README.md
- `b95c3a6` (2026-10-08) — Update README.md
- `4858149` (2026-10-08) — Update README.md
- `922293a` (2026-10-08) — Update README.md
- `661aa39` (2026-10-12) — Unzip
- `ae86c14` (2026-10-16) — Add files via upload
- `2ab5773` (2026-10-16) — Merge pull request #2 from DeveloperHCR/DevHCR
- `8c46d7a` (2026-10-16) — Create static.yml
- `1ecb7bf` (2026-10-16) — Delete DevX OS.apk
- `4137bf7` (2026-10-16) — Delete DevX-OS-2.0.1-BETA-FIXED.zip
- `063e6ff` (2026-10-16) — Delete DevX-OS-V3.5-RELEASE-FULL-FIX-1.zip
- `06bc987` (2026-10-16) — Delete HCRAPP-main.zip
- `47c9ed9` (2026-10-16) — Add files via upload
- `7742a51` (2026-10-16) — Delete .github/workflows directory
- `118cf6e` (2026-10-16) — Create static.yml
- `e03ec2c` (2026-10-16) — Update index.html
- `16421ca` (2026-10-16) — Create Backend.html
- `4867600` (2026-10-16) — Update index.html
- `e9b9dcc` (2026-10-16) — Update index.html
- `9553358` (2026-10-16) — Update index.html
- `e66b85d` (2026-10-16) — Update index.html
- `20a7270` (2026-10-16) — Update index.html
- `84ce43f` (2026-10-16) — Update index.html
- `2c2a018` (2026-10-17) — Update index.html
- `49d3b59` (2026-10-17) — Add files via upload
- `fe75347` (2026-10-17) — Delete index.html
- `435c994` (2026-10-17) — Rename hcrapp-portal-v3.html to Index.html
- `0fac556` (2026-10-17) — Rename Index.html to index.html
- `9893a0e` (2026-10-18) — Delete index.html
- `1ff4bc8` (2026-10-18) — Delete .github/workflows directory
- `192a651` (2026-10-18) — Create static.yml
- `7b26fac` (2026-10-18) — Create index.html
- `483d953` (2026-10-18) — Create index.html
- `b7d7f94` (2026-10-18) — Delete index.html
- `ffd669d` (2026-10-18) — Create index.html
- `11aeb8a` (2026-10-19) — Update index.html
- `42b5f59` (2026-10-19) — Update index.html
- `720142d` (2026-10-19) — Update index.html
- `3d97f1a` (2026-10-19) — Update index.html
- `8135e76` (2026-10-19) — Create backend.html
- `7196636` (2026-10-20) — Create data.png
- `4992260` (2026-10-20) — Delete .backend /main /data.png
- `66b9fd1` (2026-10-20) — Create Setup.md
- `2820f5b` (2026-10-20) — Add files via upload
- `3afad8d` (2026-10-20) — Update README.md
- `362ff2b` (2026-11-12) — Update index.html
- `2045586` (2026-11-15) — Prepare DeveloperHCR site for GitHub Pages
- `de3c3bc` (2026-11-15) — Initial commit
- `d253bbc` (2026-11-15) — Initial commit
- `c665ee1` (2026-11-15) — Improve GitHub Pages metrics and documentation
- `f7dece4` (2026-11-15) — Separate website and README view counts
- `c3593a0` (2026-11-15) — Update README.md
- `eb1f58a` (2026-11-15) — Feature DevX Billing project demo
- `65bde92` (2026-11-15) — Initial commit
- `cfe255d` (2026-11-15) — Add unlocked DevX OS admin demo
- `cbb5cf1` (2026-11-15) — Enhance website experience and contact email flow
- `31bc2a2` (2026-11-15) — Make advanced mode and email options visible
- `192e5e6` (2026-11-16) — Create SECURITY.md for security policy
- `78e6c95` (2026-11-16) — Create dependabot.yml
- `ca9370d` (2026-11-15) — Update README attribution
- `a2e04ce` (2026-11-16) — Refresh GitHub Pages content and status dashboard
- `5ebdf6e` (2026-11-16) — Improve homepage layout and add theme switch
- `8a7456e` (2026-11-16) — Refresh shared script cache version
- `59b26f7` (2026-11-16) — Update public map location
- `f50d09e` (2026-11-16) — Expand About admin dashboard
- `7196735` (2026-11-16) — Center admin server status
- `bf5d270` (2026-11-16) — Add DeveloperHCR search engine page
- `6648600` (2026-11-21) — Enhance DeveloperHCR Engine and add commit stats
- `f748533` (2026-11-21) — Clarify unlimited web search and 12-search AI limit in Engine
- `033ce5d` (2026-11-21) — Fix engine logo, add on-site results, and improve settings/login UI
- `84ce21f` (2026-11-21) — Enhance engine with admin login, on-site results, and downloads
- `69004ec` (2026-11-21) — Show web results on page and add profile/device features
- `4b76c77` (2026-11-21) — Redirect engine searches to Google and add multi-style links
- `d5637c2` (2026-11-21) — Fix admin login and add fullscreen, cookies, and extensions
- `6afd8c8` (2026-11-21) — Show full-screen web results on-site without other tabs
- `4f23451` (2026-11-21) — Hide engine navigation and controls in overflow menu
- `8204ce0` (2026-11-21) — Refresh About page and README project overview
- `6ac2994` (2026-11-21) — Simplify engine hero and show account in header
- `ced3f75` (2026-11-21) — Simplify search page with Google-like layout
- `3821599` (2026-11-21) — Move device account to dedicated Engine page
- `c503dba` (2026-11-21) — Improve engine full-screen web results and source opening
- `5073e9a` (2026-11-21) — Set Google as default engine search and improve full-screen results
- `7069531` (2026-11-21) — Improve docs and About and refine Engine UI and AI limits
- `f881020` (2026-11-21) — Add APK download passwords and make AI searches unlimited
- `2a3cd9c` (2026-11-21) — Improve header alignment, mobile comfort, and repo updates
- `1bd5912` (2026-11-21) — Update commit stats and latest repo snapshot after recent changes
- `3bbc9ab` (2026-11-23) — Add Termux/Linux terminal setup helper and update README
- `afa4e0a` (2026-11-23) — Add local web setup backend and post-setup URL prompt

</details>

## License

This project is released under the [Unlicense](LICENSE).

> THE WORLD IS BLIND. **(DeveloperHCR - Abhimanyu Verma)**
