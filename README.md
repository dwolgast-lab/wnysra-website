# WNYSRA Dashboard

Static wireframe of the Western New York State Referee Association dashboard. No back end: all data is placeholder.

- `index.html`, `css/`, `js/app.js`: the page
- `assets/logos`, `assets/images`, `assets/icons`: fixed visual assets
- `assets/data/`
  - `Members.json`, `Matches.json`, `Classes.json`: supplied sample data
  - `Evaluations.json`: invented sample evaluation requests
  - `Organization.json`: registration and finance figures
  - `Requirements.json`: license requirement labels and course links
  - `Demo.json`: demo date, "expiring" window, name aliases, extra demo user

Run locally with `python -m http.server 8080`; opening `index.html` directly will not load the data.

Use relative paths (`assets/logos/x.png`, not `/assets/...`); GitHub Pages serves the site from a subfolder.

Pushing to `main` publishes to https://dwolgast-lab.github.io/wnysra-website/
