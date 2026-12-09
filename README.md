# Sundarban Trails — Bangladesh Nature Travel & Community Platform

A pure **HTML5**, **CSS3**, and **Vanilla JavaScript** web application for **Sundarban Trails**, featuring 12 curated Bangladesh nature destinations, live trip cost estimation, bilingual Bangla/English switching, an interactive **Tour Cancel Keno?** 1080×1080 Canvas poster studio, an Instagram-style **Tour Cancel Department** timeline, and a password-protected admin moderation panel backed by **Neon Postgres**.

## Folder Structure

```text
project-root/
├── index.html                          # Main landing page
├── pages/
│   ├── about.html                      # Brand story & values
│   ├── destinations.html               # Filterable 12-destination catalog
│   ├── packages.html                   # 3 tour packages & comparison table
│   ├── booking.html                    # Validated booking form & live estimate
│   ├── contact.html                    # Direct phone, WhatsApp, email, form & FAQ
│   ├── tour-cancel.html                # 1080x1080 Canvas WANTED poster generator
│   ├── tour-cancel-department.html     # Public timeline, comments & guidelines
│   ├── admin_joy.html                  # Password-protected admin panel
│   └── destinations/                   # 12 individual destination field guides
│       ├── bandarban.html
│       ├── cox.html
│       ├── kuakata.html
│       ├── madhab.html
│       ├── rangamati.html
│       ├── ratargul.html
│       ├── saint.html
│       ├── sajek.html
│       ├── sreemangal.html
│       ├── sundarbans.html
│       ├── sylhet.html
│       └── tanguar.html
├── css/
│   ├── style.css                       # Main responsive stylesheet
│   └── tour-cancel.css                 # Poster Studio & Timeline stylesheet
├── js/
│   ├── main.js                         # Shared navigation, i18n, filters & forms
│   └── tour-cancel.js                  # Modular 11-layer HTML5 Canvas generator
├── assets/
│   ├── icons/
│   │   ├── logo.svg                    # Sundarban Trails emblem & favicon
│   │   └── default-avatar.svg          # Default timeline profile avatar
│   └── images/                         # Local verified Bangladesh nature photos
├── api/                                # Vercel Serverless Functions (Neon Postgres)
│   ├── _db.js
│   ├── admin.js
│   ├── site.js
│   ├── tcd.js
│   └── tcd/image.js
├── server.py                           # Local development server
├── vercel.json                         # Clean URLs & API rewrites
├── package.json
└── README.md
```

## Preserved Technologies & Features

- **Core Frontend:** Pure HTML5, CSS3, Vanilla JavaScript, and HTML5 Canvas API (no React, Bootstrap, jQuery, or build step).
- **Typography:** Google Fonts (`Hind Siliguri`, `Manrope`, `Permanent Marker`, `Caveat`).
- **Backend & Storage:** Vercel Serverless Node.js functions + `@neondatabase/serverless` (Neon Postgres), plus `server.py` for local JSON development.
- **Interactive Features:**
  - Bangla/English one-click toggle (`বাং | EN`) with persisted preference.
  - 4-slide hero carousel, 9:16 Successful Tour Shorts section, region/style/budget destination filters.
  - Live trip estimator with add-ons and 10% group discount (5+ travellers).
  - 1080×1080 Canvas WANTED poster generator with drag-and-drop photo crop/zoom, Bengali captions, PNG download, Web Share, and 50KB–1MB upload optimizer.
  - Instagram-style community timeline with persistent `Tour Planner` (editable) comments.

## Local Development

```bash
python server.py
```

Open `http://localhost:5500/` in your browser.
