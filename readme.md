# Personal Website

Personal portfolio website of Jabez Ian Chris Penalver, with About, Resume, Portfolio, and Contact sections.

Live site: <https://jipenalver.github.io>

## Tech Stack

- HTML, CSS, and JavaScript, with no build step
- [Bootstrap](https://getbootstrap.com/) 5.3.2
- Icons: Bootstrap Icons, Boxicons, and Remix Icon
- UI libraries: GLightbox, PureCounter, Swiper, Three.js, Typed.js, and Parallax.js

All libraries are stored in `assets/vendor/`, except Google Fonts, which load from a CDN.

## Project Structure

```text
.
├── index.html       # All page content
├── tools/           # Icon build script
└── assets/
    ├── css/style.css  # Site styles
    ├── js/            # Site scripts and the 3D contact scene
    ├── img/           # Images
    └── vendor/        # Third-party libraries
```

## Run Locally

Serve the project folder. Opening `index.html` directly also works, but the Contact section then shows a still image instead of the 3D animation.

```bash
python3 -m http.server 8000
```

Then go to <http://localhost:8000>.

## Keep It Fast

**Icons:** the site loads only the icons it uses, from `assets/vendor/icons/`. After you add a new icon to the page, rebuild that folder:

```bash
npm install --no-save subset-font && node tools/build-icons.mjs
```

**Images:** use WebP. Each portfolio project needs two files in `assets/img/portfolio/`:

- `name-thumb.webp`, 1280px wide, for the card
- `name.webp`, 2400px wide, for the full-screen view

## Seasonal Decor

The background is decorated for Christmas in December, the new year in January, and Valentine's in February. To preview a month at any time, add `?season=12`, `?season=1`, or `?season=2` to the address. The decor is in `assets/js/season.js`.
