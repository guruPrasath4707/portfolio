# Guru Prasath N · Portfolio

Personal portfolio of **Guru Prasath N**, freelance web developer and CSE (AI & ML) student.

**Live:** https://guru-prasath-n.vercel.app

## What's in it

- **Hero:** name in large Clash Display type around a portrait, with handwritten notes.
- **Work (06):** a scroll-driven "viewfinder" on large screens. The active project's screenshot sits in a bracket frame with the previous and next ones tilted above and below, its name runs huge and blurred behind it, and an index list and counter track your place. On phones and tablets it becomes stacked cards.
- **Profile:** a short bio, a four-step process with hand-drawn icons, and the tools I use.
- **Connect:** a fill-in-the-blanks form, email, GitHub and live project links. The form has no server: it opens the visitor's email app with the message written out, with Gmail and copy as fallbacks.
- **Oasis case study (`/oasis`):** how the sample store works, with a live check that spots a processor, motherboard and memory that don't fit together.
- **Personal links:** `/?for=oasis` greets that client and fills in their details on the form. Add more in `CLIENTS` in `app.js`.
- **Small details:** a 0–100 loader (once per session), a live IST clock, scramble-on-hover labels, and a wobble filter that gives the line icons a hand-drawn feel.

Projects shown:
- Oasis IT Store sample (live)
- INNOV8 Club platform (live)
- AICTE complaint monitoring (SIH 2026 prototype)
- SkillRadar India (SIH 2026 prototype)
- MarineBioAI (interactive demonstrator)
- Pathlight (open-source prototype)

## Stack

Plain HTML, CSS and JavaScript. No framework and no build step.

- **Fonts:** Clash Display and Satoshi (Fontshare), JetBrains Mono and Caveat (Google Fonts).
- **Images:** WebP at two sizes, with `srcset`.
- **Accessibility:** respects `prefers-reduced-motion`, has visible keyboard focus, and the content works without JavaScript.

## Run locally

```bash
npx http-server . -p 4300
```

## Deploy

Every push to `main` deploys to Vercel automatically.

## Credits

Design inspired by eugenetkv.com, herasymenkox.com and the Streamline Freehand icon style. All icons here are drawn from scratch.

© 2026 Guru Prasath N. Photos are of the author and may not be reused.
