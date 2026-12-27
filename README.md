# Readier website

Public product, privacy, support and terms pages for https://readierapp.com.
Static HTML and CSS, with no application JavaScript, form uploads, analytics or
browser storage.

`dist/` is the published site. Every push to `main` runs `node check-site.mjs`
and, if it passes, publishes `dist/` with GitHub Pages
(`.github/workflows/pages.yml`).

Only approved logo exports and the synthetic Profile screenshot are used. Never
copy real profiles, diagnostic exports, résumé files or the extension ZIP into
this site.

GitHub Pages does not apply `dist/_headers`; it is kept for reference and for a
host that supports it.

Support: Readierofficial@outlook.com
