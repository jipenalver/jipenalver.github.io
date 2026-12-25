/**
 * Seasonal decor between the background photo and the content:
 * Christmas in December, the new year in January, Valentine's in February.
 * Add ?season=12, ?season=1 or ?season=2 to the address to preview a month.
 */
(function () {
  "use strict";

  const GREEN = "#18d26e";
  const WHITE = "#f4f7f6";
  const GOLD = "#e8c37a";
  const ROSE = "#e8788f";

  const STAR = "M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z";
  const HEART =
    "M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7.5-10 13z";

  // The garland is drawn once, wide enough for large screens, and centered.
  const WIDTH = 3600;
  const SWAG = 360;
  const DROP = 110;

  const now = new Date();
  const thisMonth = now.getMonth() + 1;
  const month =
    Number(new URLSearchParams(window.location.search).get("season")) ||
    thisMonth;

  const random = (min, max) => min + Math.random() * (max - min);

  const shape = (path, color, size, outline = false) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><path d="${path}" ${
      outline
        ? `fill="none" stroke="${color}" stroke-width="1.5"`
        : `fill="${color}"`
    }/></svg>`;

  const bauble = (color) =>
    `<svg viewBox="0 0 24 28" width="26" height="30"><path d="M9.5 1h5v4h-5z" fill="${GOLD}"/><circle cx="12" cy="16" r="11" fill="${color}"/><path d="M1.5 14q10.5 5 21 0v4q-10.5 5-21 0z" fill="#040404" opacity="0.25"/><circle cx="8" cy="11" r="2.5" fill="#fff" opacity="0.6"/></svg>`;

  /** One ornament on a thread, `x` pixels from the center of the screen */
  const hang = (x, length, ornament) =>
    `<div class="season-hang" style="left: calc(50% + ${x}px); --length: ${length}px; --delay: ${random(-6, 0).toFixed(1)}s">${ornament}</div>`;

  const layer = (content, className = "") =>
    `<svg class="season-garland ${className}" viewBox="0 0 ${WIDTH} 120" width="${WIDTH}" height="120">${content}</svg>`;

  /** A wire in even swags. `draw(x, y, index)` returns what sits on it. */
  const garland = (perSwag, draw) => {
    let wire = "M0 0";
    const spots = [];
    for (let start = 0; start < WIDTH; start += SWAG) {
      wire += ` Q${start + SWAG / 2} ${DROP} ${start + SWAG} 0`;
      for (let i = 1; i <= perSwag; i++) {
        const t = i / (perSwag + 1);
        spots.push(draw(start + SWAG * t, 2 * t * (1 - t) * DROP, spots.length));
      }
    }
    return { wire: `<path d="${wire}" class="season-wire"/>`, spots };
  };

  /** Ornaments where the swags meet */
  const hangAtJoints = (ornaments) =>
    [-4, -3, -2, -1, 0, 1, 2, 3, 4]
      .map((joint, i) =>
        hang(joint * SWAG, i % 2 ? 58 : 84, ornaments[i % ornaments.length])
      )
      .join("");

  // Keep drifting pieces off the face in the photo: far left on phones,
  // left of center on wider screens.
  const portrait = window.matchMedia(
    "(max-width: 768px) and (orientation: portrait)"
  ).matches;
  const driftLeft = () => {
    if (portrait) return random(38, 100);
    return Math.random() < 0.3 ? random(0, 23) : random(46, 100);
  };

  const drift = (count, className, piece) =>
    Array.from({ length: count }, (_, i) => {
      const seconds = random(14, 26);
      return `<span class="season-drift ${className}" style="left: ${driftLeft().toFixed(1)}%; --sway: ${random(-60, 60).toFixed(0)}px; animation-duration: ${seconds.toFixed(1)}s; animation-delay: ${random(-seconds, 0).toFixed(1)}s">${piece(i)}</span>`;
    }).join("");

  const christmas = () => {
    const colors = [GREEN, GOLD, WHITE];
    const { wire, spots } = garland(
      8,
      (x, y, i) =>
        `<circle cx="${x}" cy="${y + 6}" r="13" fill="${colors[i % 3]}" opacity="0.22"/><circle cx="${x}" cy="${y + 6}" r="4.5" fill="${colors[i % 3]}"/>`
    );
    // One layer per color, so each can twinkle on its own.
    const lights = colors
      .map((_, color) =>
        layer(
          spots.filter((_, i) => i % 3 === color).join(""),
          "season-twinkle"
        )
      )
      .join("");
    return {
      top:
        layer(wire) +
        lights +
        hangAtJoints([
          bauble(GREEN),
          shape(STAR, GOLD, 30),
          bauble(WHITE),
          shape(STAR, GREEN, 30),
        ]),
      drifting: drift(28, "season-fall", () => {
        const size = random(3, 9).toFixed(1);
        return `<i class="season-snow" style="width: ${size}px; height: ${size}px"></i>`;
      }),
    };
  };

  const newYear = () => {
    // Outside January this is a preview, so show the year that comes next.
    const year = now.getFullYear() + (thisMonth === 1 ? 0 : 1);
    const digits = [...String(year)]
      .map(
        (digit, i) =>
          `<span class="season-digit" style="--length: ${i % 2 ? 62 : 40}px; --delay: ${-i * 1.5}s">${digit}</span>`
      )
      .join("");
    const stars = [
      [-1150, 70], [-980, 110], [-820, 60], [-660, 120], [-520, 64],
      [-380, 96], [-150, 40], [125, 40], [600, 96], [740, 56],
      [880, 110], [1040, 64], [1200, 100],
    ]
      .map(([x, length], i) =>
        hang(x, length, shape(STAR, [GOLD, WHITE, GREEN][i % 3], i % 2 ? 16 : 24))
      )
      .join("");
    return {
      top: `${stars}<div class="season-year">${digits}</div>`,
      drifting: drift(
        28,
        "season-fall",
        (i) =>
          `<i class="season-confetti" style="background: ${[GREEN, WHITE, GOLD][i % 3]}"></i>`
      ),
    };
  };

  const valentines = () => {
    const colors = [GREEN, WHITE, ROSE];
    const { wire, spots } = garland(
      6,
      (x, y, i) =>
        `<path d="${HEART}" fill="${colors[i % 3]}" transform="translate(${x} ${y + 8}) rotate(${i % 2 ? 10 : -10}) scale(0.85) translate(-12 -12)"/>`
    );
    return {
      top:
        layer(wire + spots.join("")) +
        hangAtJoints([
          shape(HEART, ROSE, 34),
          shape(HEART, GREEN, 30, true),
          shape(HEART, WHITE, 26),
          shape(HEART, ROSE, 30, true),
        ]),
      drifting: drift(24, "season-rise", (i) =>
        shape(HEART, colors[i % 3], Math.round(random(12, 26)), i % 2 === 0)
      ),
    };
  };

  const season = { 12: christmas, 1: newYear, 2: valentines }[month];
  if (!season) return;

  const { top, drifting } = season();
  const decor = document.createElement("div");
  decor.id = "season";
  decor.setAttribute("aria-hidden", "true");
  decor.innerHTML = `${drifting}<div class="season-top">${top}</div>`;
  document.body.append(decor);
})();
