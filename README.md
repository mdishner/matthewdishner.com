# Matthew Dishner – personal site

A one-page personal website. Plain HTML, CSS and a small script in a single file. There is no framework and no build step, so anyone can own and run it.

## What's here

| File | What it is |
|---|---|
| `index.html` | The whole site: content, styles and script. Comments mark each section. |
| `claude-limits/` | A 56-second cartoon that explains Claude's usage limits. One self-contained page. |
| `strumble/` | Strumble, the interactive guitar chord chart. jsPDF is served from the same folder. |
| `strumble-sync/` | The small server that keeps Strumble settings the same on every device, with setup steps. Off until `SYNC_URL` in `strumble/index.html` is filled in. |
| `wanderlick/` | Forwards old links to `strumble/`. The app used that name and address from Dec 24 to Dec 27, 2026. Keep it so old bookmarks work. |
| `brand/` | The brand sheet: inspiration, color directions, approved palette, contrast tests and sign-off. If you change a site color, update the `SCHEMES` list in its script too. |
| `img/` | Photos. All are resized, and location data is stripped. |
| `README.md` | This guide. |

## Preview it on your computer

1. Open a terminal in this folder.
2. Run `python3 -m http.server 8000`.
3. Open http://localhost:8000 in a browser.

Opening `index.html` by double-clicking also works for a quick look.

## Common changes

- **Words:** find the section's `<!-- SECTION: ... -->` comment in `index.html` and edit the text under it.
- **How I work steps:** edit the `steps` list near the bottom of `index.html`.
- **Colors:** edit the variables in the `COLOR SCHEMES` block at the top of the styles. After a change, check contrast with any WCAG checker. Body text needs 4.5:1, and large text needs 3:1.
- **Name, role, skills or links:** also update the `STRUCTURED DATA` block near the top of `index.html`, so search engines read the same facts people see.
- **Photos:** put the image in `img/`, resize it to 1200–2000px wide, save it as JPEG at quality 70–80, and write alt text that describes it.

## Before going live

- Remove the review bar (the `REVIEW BAR` comment in the HTML and its script block).
- Use one color scheme. The approved one (Turquoise and red clay) is the first `:root` block. Remove any block marked `REVIEW ONLY`.
- Add contact links in the footer. Never publish a phone number or street address.
- Add `<meta name="robots" content="noindex">` if the site should stay out of search engines for now.

## Deploy to GitHub Pages with a custom domain

1. Create a GitHub repository and upload `index.html` and `img/`.
2. In the repository, open Settings, then Pages. Under Source, choose "Deploy from a branch", then pick `main` and `/ (root)`.
3. Under Custom domain, enter your domain, for example `nomadicdesigns.org`. GitHub adds a `CNAME` file.
4. At your DNS provider (Porkbun), point the domain at GitHub Pages. For the root domain, add the four GitHub Pages A records. For a subdomain, add a CNAME record to `<username>.github.io`. The GitHub Pages docs list the current addresses.
5. Once the certificate is ready, tick "Enforce HTTPS".

The pages need no server. The one exception is optional: Strumble sync (see `strumble-sync/README.md`).
