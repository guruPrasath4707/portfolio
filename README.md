# Guru Prasath N · Portfolio

Personal portfolio of **Guru Prasath N**, freelance web developer and CSE (AI & ML) student.

**Live:** https://guru-prasath-n.vercel.app

## What's in it

The site is a sea chart. Plan and progress: `docs/superpowers/specs/2027-01-02-sea-chart-design.md`.

- **Home (`/`):** a chart with a coast, contours and soundings. Move over it for a sonar ping. Pull the waterline up to see how the page is built.
- **Work (`/work`):** eight projects. Each name acts out what its project does (`letters.js`).
- **About (`/about`):** a short bio, a four-step process and the tools I use.
- **Contact (`/contact`):** a fill-in-the-blanks form. It has no server: it opens the visitor's email app with the message written out, with Gmail and copy as fallbacks.
- **Case studies (`/nautical`, `/oasis`, `/innov8`, `/aicte`, `/skillradar`, `/pathlight`, `/anatomy`, `/moon`):** each has a cross-section from the screens down to the data, the hard parts, what it can't do yet, and something to try (`case.js`). The AICTE, NautiCal Blue, SkillRadar and Pathlight demos use the projects' own rules.
- **Travel:** every page has a place on the chart, and a ship sails between them when you follow a link (`travel.js`). Routes come from `tools/make_routes.py`, which keeps them in deep water. Click to skip a trip.
- **Personal links:** `/?for=oasis` greets that client and fills in their details on the form. Add more in `CLIENTS` in `app.js`.
- **Night mode:** red on dark, like a ship's bridge.

## Stack

Plain HTML, CSS and JavaScript. No framework and no build step.

- **Fonts:** Besley and Cabin (SIL Open Font License), served from `/fonts`.
- **Chart:** drawn by `tools/make_chart.py`. To redraw it: `pip install numpy contourpy`, then `python tools/make_chart.py img`.
- **Images:** WebP at two sizes, with `srcset`.
- **Accessibility:** respects `prefers-reduced-motion`, works by keyboard, and the content works without JavaScript.

## Run locally

```bash
npx http-server . -p 4300
```

## Deploy

Every push to `main` deploys to Vercel automatically.

## Credits

Map data in the NautiCal Blue screenshot © OpenStreetMap contributors. The heart in the AnatomyVerse picture is based on the Human Reference Atlas.

© 2027 Guru Prasath N. Photos are of the author and may not be reused.
