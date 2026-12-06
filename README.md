# Fernandez — The Birthday Edition

A premium-looking, one-page birthday surprise for Fernandez, designed for **Tuesday, December 8, 2026**. It includes a draggable CSS 3D gift, a live countdown, a scroll-led three-chapter story with a sticky animated cake, a canvas starfield, confetti bursts, and a “Make a wish” interaction.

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
