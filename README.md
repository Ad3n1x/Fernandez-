# Fernandez — The Birthday Edition

A premium-looking, one-page birthday surprise for Fernandez, designed for **Tuesday, December 8, 2026**. It includes a draggable CSS 3D gift, a live countdown, a scroll-led three-chapter story with a sticky animated cake, a canvas starfield, confetti bursts, and a “Make a wish” interaction.

## Animation & messages

Every stage of the page has its own message and its own motion (`motion.css` + `script.js`):

- **Stage 00 — Loader:** panel-lift intro with rotating status messages (“Setting the scene… Polishing the stars…”).
- **Stage 01 — Arrival (hero):** masked word-by-word title reveal, staggered section reveals, countdown digit ticks, magnetic buttons, mouse-parallax scene, orbiting light nodes, shooting stars, breathing aura/shadow, floating gift (with real 3D perspective).
- **Stage 02–04 — The story:** each chapter announces itself in a floating **stage messenger**, the sticky stage swaps in its own **stage message**, the stage number rolls over, progress line shimmers, and headings cascade in per word.
- **Stage 05 — The toast:** wish button with underline sweep, star spin, confetti + spark particles, and a running wish counter (“Wish №3…”).
- **Stage 06 — Finale (footer):** closing message, rotating marks, arrow nudges.
- **Extras:** glowing cursor follower, page scroll-progress bar, ambient aurora drift, infinite birthday marquee, click-the-cake easter egg (blow out the candle → “Wish granted”), gift-card staggered reveal, chapter hover states.

- **The surprise itself:** “Open your surprise” now triggers a dramatic sequence — full-scene light burst, spinning god-rays, screen impact shake, spring-loaded lid launch, gift pop, and a **triple-wave confetti storm** — then a **5-card birthday letter** cascades out of the box as a fanned deck:
  1. **Happy Birthday, Fernandez!** (title card)
  2. *To a dear friend* — the friendship note
  3. *A prayer for the year ahead* — health, peace, success, happiness
  4. *Remember this* — you deserve to be celebrated
  5. *And finally* — “Happy Birthday, my dear friend!” with a *Read again* option

  Each card has a counter (01/05) and a **Next card** control; unread cards fan behind the front card, read cards toss out of frame, and the deck reassembles when reopened.

All motion respects `prefers-reduced-motion`.

## Responsive & touch

The layout adapts from large desktops down to small phones (including landscape and notched devices):

- `viewport-fit=cover` with `env(safe-area-inset-*)` padding for the stage messenger, wish toast, and page edges.
- Gift **drag-to-rotate works with touch** (`touch-action: pan-y` keeps page scroll intact); tap opens/nudges.
- Larger invisible tap targets for links and the wish button, `:active` press feedback, no double-tap zoom, no sticky `:hover` freezes.
- The story stage collapses into a compact sticky bar on phones with its own message line; hero actions wrap on very narrow screens; the stage scales down in short landscape viewports.

## Run it locally

This is a static, dependency-free site. From this directory, run:

```bash
python3 -m http.server 4173
```

Then open <http://localhost:4173>.

## Make it yours

- Edit the birthday note and page copy in `index.html`.
- The countdown date is set in `script.js` with the browser’s local timezone.
- Colors, layout, and the 3D gift are in `styles.css`.

No paid APIs, fonts, image services, or JavaScript packages are used. Everything needed to render the page is in this repo.

## Publish on GitHub

For free GitHub Pages hosting, open the repository’s **Settings → Pages**, select **Deploy from a branch**, and choose `main` / `/ (root)`. The site is plain static HTML/CSS/JS, so it needs no build step.
