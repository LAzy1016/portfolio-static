# Portfolio (static)

Plain HTML/CSS/JS. No build step, no server.

- **Edit content:** `data/projects.json` (array order = display order) and `data/skills.json`. About text and name are in `index.html`.
- **Contact form:** create a form at https://formspree.io, then replace `YOUR_FORM_ID` in the `<form action>` in `index.html`.
- **Deploy:** push to GitHub and import the repo in Vercel (Framework Preset: Other, no build command, output = root). Or run `vercel` in this folder.
- **Preview locally:** `python3 -m http.server 8000` (needed because the JSON is loaded with `fetch`).
