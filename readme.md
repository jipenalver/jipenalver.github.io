# Personal Website

Personal portfolio website of Jabez Ian Chris Penalver, with About, Resume, Portfolio, and Contact sections.

Live site: <https://jipenalver.github.io>

## Tech Stack

- HTML, CSS, and JavaScript, with no build step
- [Bootstrap](https://getbootstrap.com/) 5.3.2
- Icons: Bootstrap Icons, Boxicons, and Remix Icon
- UI libraries: GLightbox, PureCounter, Swiper, Three.js, Typed.js, and Parallax.js

All libraries are stored in `assets/vendor/`, except Parallax.js and Google Fonts, which load from a CDN.

## Project Structure

```text
.
├── index.html       # All page content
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
