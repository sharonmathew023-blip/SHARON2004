# Sharon Mathew | Creative Portfolio

A personal portfolio bringing together video editing, graphic design, selected web projects, and creative learning.

**Live portfolio:** https://sharonmathew023-blip.github.io/SHARON2004/

## About the site

The portfolio introduces Sharon Mathew and showcases selected creative work, web projects, education, and contact links.

## What's included

- Personal introduction and about section.
- Selected web project.
- Video-editing and graphic-design profiles.
- Creative work and contact information.
- Responsive layouts and light/dark presentation.

## Built with

- HTML
- CSS
- Vanilla JavaScript
- Lenis smooth scrolling
- GSAP + ScrollTrigger + SplitType motion
- Vanta.js NET field in the hero (three.js, loaded on demand)
- React Bits-style effects written in plain JavaScript: RotatingText, ClickSpark, Magnet
- Google Fonts
- SnapWidget for embedded social content

## Run locally

Serve the repository root so relative asset paths resolve correctly:

```bash
python -m http.server 8000
```

Open http://localhost:8000.

## Project structure

- `index.html`: page structure and content.
- `style.css`: layout, responsive rules, and visual styles.
- `assets/`: images, icons, and supporting assets.
- `assets/motion.js`: smooth scrolling and scroll-triggered motion.
- `assets/react-bits.js`: RotatingText, ClickSpark and Magnet effects.
- `assets/vanta.js`: the hero background field, loaded only when it can be seen.

All motion is skipped when the visitor asks for reduced motion. The Vanta field
loads only on wide, dark-theme screens, so small screens keep a light page.

## Deployment

The site is published through GitHub Pages. Keep asset paths relative to the repository so the project also works at the `/SHARON2004/` project-site path.

## License

No license is currently specified. All rights remain with the repository owner unless a license is added.
