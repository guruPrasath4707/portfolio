# Signboard redesign

Status: waiting for approval.

## Intent

Guru wants a portfolio that visitors play with, not just scroll. The idea comes from a line already on the site: "I build working websites, not mockups." Every page starts as a pencil sketch and becomes a finished painted sign.

The look is a hand-painted Chennai shop sign, because the people Guru wants to hear from run local businesses.

## Goals

1. A shop owner understands what Guru does, sees a real store and can write to him, without having to work out an effect first.
2. Each project is remembered by something the visitor did.
3. It works as well by touch on a cheap phone as it does with a mouse.

## Non-goals

- No new backend. The form still opens the visitor's own email app.
- No 3D scenes, sound, film or separate phone site.
- No new claims, numbers, clients or testimonials.

## What would make this a failure

- Text that can't be read until something is painted.
- Anything that looks copied from another portfolio. No page peel, paper plane, dotted portrait or self-writing letter.
- A slower site than today's.

## Approaches considered

| Approach | Trade-off |
|---|---|
| **Extend the plain HTML, CSS and JavaScript site (chosen)** | Keeps it fast and keeps every address. Each effect is written by hand. |
| Rebuild in Next.js with an animation library | Easier page transitions, but heavier on phones, with a build step and a full migration for the same result. |
| Repaint the current single page only | Quickest, but projects get no room for anything to try. |

Guru picked the Signboard look from three mockups. The technical approach is the builder's call.

## Look

| Name | Hex | Used for |
|---|---|---|
| Enamel yellow | `#FFC20E` | Main ground, main button |
| Sign red | `#D3221B` | Large lettering |
| Bottle green | `#0D5A3D` | Bands, second ground, headings on light |
| Shadow | `#10231B` | Letter shadows, outlines, body text |
| Lime wash | `#EFECE4` | The unpainted wall |
| Pencil | `#4B5560` | Sketch lines and sketch text |

- **Lettering:** Shrikhand, for names and section titles only. Solid offset shadow, no blur.
- **Everything else:** Mukta Malar, 500 and 700. It also covers Tamil.
- Both fonts are served from the site itself, replacing the four outside families.
- Red on yellow is for large lettering only. Body text is Shadow on light grounds and cream on green.

## Home page

```
+--------------------------------------------------+
| Guru Prasath N              Work  Profile  Connect|
|                                                  |
|  Guru                                  ( photo ) |
|  Prasath                               (  oval ) |
|                                                  |
|==================================================|
| I build working websites...   [See a store] [Write]|
+--------------------------------------------------+
```

**Opening**
- The sketch lies over the finished page. Moving the cursor or a finger paints it away, and paint stays.
- The first name paints itself on load. If the visitor does nothing for 4 seconds, the rest paints itself. "Paint it all" does it at once.
- Buttons and links work from the first moment, painted or not.
- Once painted, it stays painted for that visit.
- With reduced motion or no JavaScript, the page is simply finished.

**Work**
- Six boards, one at a time on large screens, stacked on phones. The project list stays beside them.
- Each title acts out its project once as it arrives, and again on hover or tap:

| Project | Title |
|---|---|
| Oasis IT Store | Letters slot in like parts |
| INNOV8 Club | Letters gather from scattered dots |
| AICTE Monitor | Two overlapping copies line up into one |
| SkillRadar India | A radar sweep paints the letters |
| MarineBioAI | The lower half sits under a moving waterline |
| Pathlight | A beam of light crosses the letters |

**Profile**
- The current bio, then "How I work with a business" as a wall of four panels. Each panel paints as it scrolls into view: look, build a sample, launch, hand over.
- Tools are painted as small shop-window labels.

**Connect**
- The fill-in-the-blanks form is printed on an order slip. Dragging the slip down, or pressing Send, tears it off and opens the email app with the message written out.
- Checks, Gmail and copy fallbacks stay as they are. A failed check never tears the slip.

## Project pages

One page per project in the same lettering, with its own two colours and one small thing to try. `/oasis` keeps its address and content.

| Page | Try it |
|---|---|
| `/oasis` | The parts check that exists today |
| `/innov8` | Choose Film or Gaming Technology and see how the registration journey changes |
| `/aicte` | Compare two made-up complaints, see why they match, then accept or reject; the decision joins a history list |
| `/skillradar` | Move demand and supply for a made-up district and see the gap |
| `/marinebioai` | Drag a depth line to compare a surface-only view with a subsurface-aware one |
| `/pathlight` | Answer three questions and get careers to look at |

- Every demo except Oasis says that it is a simplified version with made-up data.
- Project facts come from the current site. Private repositories stay marked as private.
- Each page ends with the next project and "Write to me".

## Moving between pages

A wide brush stroke crosses the screen and the next page is underneath. It lasts under half a second and uses the browser's own page transitions. Browsers without them change page normally.

## What must survive

- All current text, photos, project links, the email address and GitHub link
- `/?for=oasis` greeting and form filling
- Search and sharing details, sitemap (with the new pages added) and the 404 page (repainted)
- The IST clock and "Open to projects"
- Keyboard use, visible focus, the skip link and reduced motion

New sharing pictures are needed for the home page and `/oasis`, because the current ones show the old look.

## Quality bar

- Lighthouse on mobile: accessibility and SEO 100, performance 90 or more.
- Less than 60 KB of script, compressed, on any page. Nothing animates while the page is idle or off screen.
- Checked at 360, 390, 768, 1440 and 1920 pixels wide, with mouse, touch and keyboard.
- No sideways scrolling, and no text smaller than 16 pixels in paragraphs.

## Order of work

1. Home page, 404 page, fonts and sharing pictures, with `/oasis` repainted so that both pages match.
2. The five new project pages and the brush-stroke transition.

Each stage is shown on a preview link before it goes to the live site. `main` deploys automatically, so nothing merges without Guru's yes.

`docs/` is added to `.vercelignore` so that these notes are not served on the site.

## Left to the builder

How each title effect is drawn, the two colours per project page, panel illustrations, and file layout.

## Optional, from Guru

A short true story of how Guru started could become a fifth group of wall panels in Profile. The design is complete without it, and nothing will be invented to fill it.
