/**
 * Contact section: a developer at a desk, shipping web, Android and iOS apps.
 * Three.js loads only when the section is first seen. Without WebGL, the
 * fallback image in the markup stays.
 */
const stage = document.querySelector("#contact-scene");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const observer = new IntersectionObserver(async ([entry]) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  try {
    const [THREE] = await Promise.all([
      import("../vendor/three/three.module.min.js"),
      document.fonts.load("48px boxicons", "\ue90e"),
      document.fonts.load("600 48px Poppins"),
    ]);
    start(THREE);
  } catch (error) {
    console.warn("Contact scene unavailable, showing the image.", error);
  }
});
observer.observe(stage);

function start(THREE) {
  const COLORS = {
    green: "#18d26e",
    darkGreen: "#009a6e",
    hair: "#00795f",
    teal: "#46a9c2",
    skin: "#f0c8b0",
    shirt: "#f4f7f6",
    pants: "#5f6361",
    ink: "#0d1f1a",
  };

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
  scene.add(new THREE.HemisphereLight("#ffffff", "#2a5a4a", 2.2));
  const sun = new THREE.DirectionalLight("#ffffff", 2.2);
  sun.position.set(3, 6, 6);
  scene.add(sun);

  /* ---------- Helpers ---------- */
  const material = (color) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.65 });

  function add(parent, geometry, color, position = [0, 0, 0], scale) {
    const mesh = new THREE.Mesh(geometry, material(color));
    mesh.position.set(...position);
    if (scale) mesh.scale.set(...scale);
    parent.add(mesh);
    return mesh;
  }

  function group(parent, position = [0, 0, 0]) {
    const object = new THREE.Group();
    object.position.set(...position);
    parent.add(object);
    return object;
  }

  // Rounded slab, centred on x/y, with its front face at z = 0
  function slab(width, height, depth, radius) {
    const x = width / 2;
    const y = height / 2;
    const shape = new THREE.Shape()
      .moveTo(-x + radius, -y)
      .lineTo(x - radius, -y)
      .quadraticCurveTo(x, -y, x, -y + radius)
      .lineTo(x, y - radius)
      .quadraticCurveTo(x, y, x - radius, y)
      .lineTo(-x + radius, y)
      .quadraticCurveTo(-x, y, -x, y - radius)
      .lineTo(-x, -y + radius)
      .quadraticCurveTo(-x, -y, -x + radius, -y);
    return new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
    }).translate(0, 0, -depth);
  }

  // Capsule from point a to point b
  function limb(parent, a, b, radius, color) {
    const from = new THREE.Vector3(...a);
    const to = new THREE.Vector3(...b);
    const direction = to.clone().sub(from);
    const mesh = add(
      parent,
      new THREE.CapsuleGeometry(radius, direction.length(), 6, 16),
      color
    );
    mesh.position.copy(from).add(to).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize()
    );
    return mesh;
  }

  // Flat picture drawn on a 2D canvas, 200 px per unit
  function picture(parent, width, height, position, draw) {
    const canvas = document.createElement("canvas");
    canvas.width = width * 200;
    canvas.height = height * 200;
    const context = canvas.getContext("2d");
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ map: texture, transparent: true })
    );
    mesh.position.set(...position);
    parent.add(mesh);
    const redraw = (...args) => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      draw(context, canvas.width, canvas.height, ...args);
      texture.needsUpdate = true;
    };
    redraw();
    return redraw;
  }

  function box(context, x, y, width, height, radius, fill) {
    context.fillStyle = fill;
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
    context.fill();
  }

  function text(context, value, x, y, size, fill, font = "600 {}px Poppins") {
    context.font = font.replace("{}", size);
    context.fillStyle = fill;
    context.textBaseline = "middle";
    context.fillText(value, x, y);
  }

  const icon = (context, glyph, x, y, size, fill) =>
    text(context, glyph, x, y, size, fill, "{}px boxicons");

  function label(parent, y, glyph, value) {
    picture(parent, 1.7, 0.36, [0, y, 0.06], (context, width, height) => {
      context.font = "600 34px Poppins";
      const total = 46 + 10 + context.measureText(value).width;
      const x = (width - total) / 2;
      box(context, x - 22, 2, total + 44, height - 4, 34, COLORS.ink);
      icon(context, glyph, x, height / 2, 46, COLORS.green);
      text(context, value, x + 56, height / 2 + 3, 34, "#ffffff");
    });
  }

  /* ---------- Room ---------- */
  const floor = add(
    scene,
    new THREE.CylinderGeometry(2.6, 2.6, 0.06, 64),
    COLORS.teal,
    [0, -0.05, -0.3]
  );
  floor.material.transparent = true;
  floor.material.opacity = 0.35;

  add(scene, new THREE.BoxGeometry(4.2, 0.12, 1.3), COLORS.teal, [0, 1.3, -1.3]);
  [-1.9, 1.9].forEach((x) =>
    add(scene, new THREE.BoxGeometry(0.12, 1.25, 1.1), "#2f7f95", [x, 0.62, -1.3])
  );
  add(scene, new THREE.BoxGeometry(1.1, 0.05, 0.36), "#d9e4e0", [0, 1.39, -1]);

  const plant = group(scene, [-2.6, 0, 0.3]);
  add(plant, new THREE.CylinderGeometry(0.3, 0.22, 0.45, 24), "#ece8e3", [0, 0.22, 0]);
  [
    [0.18, 0.95, -0.4, 0.62],
    [-0.2, 0.8, 0.45, 0.48],
    [0, 1.05, 0.05, 0.6],
  ].forEach(([x, y, tilt, length]) => {
    const leaf = add(
      plant,
      new THREE.SphereGeometry(1, 20, 14),
      "#c4a866",
      [x, y, 0],
      [0.17, length, 0.05]
    );
    leaf.rotation.z = tilt;
  });

  /* ---------- Monitor ---------- */
  const monitor = group(scene, [0, 2.75, -1.6]);
  add(monitor, slab(3.5, 2.2, 0.1, 0.1), COLORS.darkGreen);
  add(monitor, new THREE.BoxGeometry(0.3, 0.6, 0.08), "#0b6b50", [0, -1.2, -0.1]);
  add(monitor, new THREE.BoxGeometry(1.1, 0.05, 0.5), "#0b6b50", [0, -1.37, 0]);

  // [indent, bar widths...]
  const CODE = [
    [0, 90], [0, 60, 170, 110], [1, 80], [2, 100, 80], [2, 70, 150],
    [1, 60, 120], [0, 40], [0, 90, 130], [1, 120, 70], [2, 60, 90, 60],
    [2, 140], [1, 50], [0, 70, 60],
  ];
  const BAR_COLORS = ["#ffffff", COLORS.green, "#8fd8ea"];
  const drawCode = picture(
    monitor,
    3.3,
    2,
    [0, 0, 0.01],
    (context, width, height, typed = 0, command = "") => {
      box(context, 0, 0, width, height, 14, COLORS.ink);
      box(context, 0, 0, width, 50, [14, 14, 0, 0], "#17352c");
      ["#ff5f57", "#febc2e", "#28c840"].forEach((fill, i) =>
        box(context, 20 + i * 26, 18, 14, 14, 7, fill)
      );
      text(context, command, 120, 27, 24, COLORS.green);

      const rows = 9;
      const current = Math.floor(typed);
      const first = Math.max(0, current - rows + 1);
      for (let row = first; row <= current; row++) {
        const [indent, ...bars] = CODE[row % CODE.length];
        const y = 76 + (row - first) * 35;
        let left = bars.reduce((sum, bar) => sum + bar, 0);
        if (row === current) left *= typed - current;
        let x = 28 + indent * 40;
        bars.forEach((bar, i) => {
          const visible = Math.min(bar, left);
          if (visible > 0) {
            box(context, x, y, visible, 13, 4, BAR_COLORS[(row + i) % 3]);
            x += visible + 14;
          }
          left -= bar;
        });
        if (row === current) box(context, x, y - 5, 10, 23, 2, "#ffffff");
      }
    }
  );

  /* ---------- Developer, seen from behind ---------- */
  const round = new THREE.SphereGeometry(1, 32, 24);
  const chair = group(scene);
  add(chair, slab(1.25, 0.95, 0.12, 0.16), COLORS.darkGreen, [0, 1.75, 0.62]);
  add(chair, new THREE.BoxGeometry(0.12, 0.85, 0.08), "#e8eeec", [0, 1.3, 0.68]);
  add(chair, new THREE.BoxGeometry(1.3, 0.16, 1.1), "#0b6b50", [0, 0.92, 0.1]);
  add(chair, new THREE.CylinderGeometry(0.07, 0.07, 0.75, 16), "#e8eeec", [0, 0.5, 0.1]);
  for (let i = 0; i < 5; i++) {
    const angle = Math.PI / 2 + (i * Math.PI * 2) / 5;
    const x = Math.cos(angle) * 0.6;
    const z = 0.1 + Math.sin(angle) * 0.6;
    limb(chair, [0, 0.2, 0.1], [x, 0.14, z], 0.04, "#e8eeec");
    add(chair, round, "#ffffff", [x, 0.08, z], [0.09, 0.09, 0.09]);
  }

  [-1, 1].forEach((side) => {
    limb(scene, [side * 0.26, 1.1, 0.1], [side * 0.36, 1.05, -0.75], 0.19, COLORS.pants);
    limb(scene, [side * 0.36, 1, -0.75], [side * 0.42, 0.25, -0.55], 0.14, COLORS.pants);
    add(scene, round, COLORS.darkGreen, [side * 0.42, 0.1, -0.62], [0.15, 0.11, 0.28]);
  });

  const body = group(scene);
  add(body, new THREE.CapsuleGeometry(0.48, 0.6, 10, 28), COLORS.shirt, [0, 1.75, 0.1], [1.05, 1, 0.72]);
  limb(body, [0, 2.4, 0.1], [0, 2.65, 0.08], 0.14, COLORS.skin);

  const head = group(body, [0, 2.98, 0.06]);
  add(head, round, COLORS.skin, [0, -0.03, -0.05], [0.35, 0.42, 0.36]);
  add(head, round, COLORS.hair, [0, 0.06, 0.03], [0.39, 0.44, 0.38]);
  [-1, 1].forEach((side) =>
    add(head, round, COLORS.skin, [side * 0.39, -0.08, 0], [0.07, 0.12, 0.08])
  );

  const forearms = [-1, 1].map((side) => {
    limb(body, [side * 0.5, 2.15, 0.08], [side * 0.8, 1.6, -0.1], 0.16, COLORS.shirt);
    const forearm = group(body, [side * 0.8, 1.6, -0.1]);
    limb(forearm, [0, 0, 0], [-side * 0.42, -0.08, -0.72], 0.11, COLORS.skin);
    add(forearm, round, COLORS.skin, [-side * 0.46, -0.09, -0.82], [0.13, 0.08, 0.15]);
    return forearm;
  });

  /* ---------- Leader and educator cards ---------- */
  function roleCard(position, turn, glyph, name, draw) {
    const card = group(scene, position);
    card.rotation.y = turn;
    add(card, slab(1.6, 1.15, 0.06, 0.1), "#14523f");
    picture(card, 1.5, 1.05, [0, 0, 0.01], draw);
    label(card, -0.8, glyph, name);
    return card;
  }

  const leader = roleCard([-2.75, 2.55, -0.5], 0.3, "\uedd6", "Leader", (context, width) => {
    const person = (x, y, fill) => {
      box(context, x - 13, y, 26, 26, 13, fill);
      box(context, x - 24, y + 30, 48, 26, [20, 20, 6, 6], fill);
    };
    context.strokeStyle = "#8fd8ea";
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(width / 2, 80);
    context.lineTo(width / 2, 105);
    [55, width / 2, width - 55].forEach((x) => {
      context.moveTo(width / 2, 105);
      context.lineTo(x, 105);
      context.lineTo(x, 126);
    });
    context.stroke();
    person(width / 2, 18, COLORS.green);
    [55, width / 2, width - 55].forEach((x) => person(x, 134, "#ffffff"));
  });

  const educator = roleCard([2.75, 2.55, -0.5], -0.3, "\uedd3", "Educator", (context, width) => {
    icon(context, "\uedd3", width / 2 - 65, 78, 130, COLORS.green);
    [[40, 220], [40, 160], [40, 190]].forEach(([x, bar], i) =>
      box(context, x, 146 + i * 20, bar, 9, 4, "#ffffff")
    );
  });

  /* ---------- Shipped apps ---------- */
  function webApp() {
    const app = group(scene);
    add(app, slab(2.1, 1.35, 0.07, 0.09), COLORS.teal);
    picture(app, 2, 1.25, [0, 0, 0.01], (context, width, height) => {
      box(context, 0, 0, width, height, 12, "#f4f9f7");
      box(context, 0, 0, width, 40, [12, 12, 0, 0], "#dbe9e4");
      ["#ff5f57", "#febc2e", "#28c840"].forEach((fill, i) =>
        box(context, 14 + i * 20, 14, 12, 12, 6, fill)
      );
      box(context, 90, 9, 280, 22, 11, "#ffffff");
      box(context, 14, 54, 70, 182, 8, "#bfe3d5");
      box(context, 98, 54, 288, 74, 8, COLORS.darkGreen);
      box(context, 114, 72, 130, 12, 6, "#ffffff");
      box(context, 114, 96, 80, 12, 6, COLORS.green);
      [50, 80, 62, 92, 74].forEach((bar, i) =>
        box(context, 104 + i * 27, 236 - bar, 18, bar, 4, COLORS.teal)
      );
      box(context, 252, 142, 134, 42, 8, "#dbe9e4");
      box(context, 252, 194, 134, 42, 8, "#dbe9e4");
    });
    label(app, -0.92, "\ueaf8", "Web App");
    return app;
  }

  function phone(frame, accent, glyph, name, drawCamera, radius) {
    const app = group(scene);
    add(app, slab(0.86, 1.62, 0.1, radius), frame);
    picture(app, 0.78, 1.54, [0, 0, 0.01], (context, width, height) => {
      const corner = radius * 170;
      box(context, 0, 0, width, height, corner, "#f4f9f7");
      box(context, 0, 0, width, 124, [corner, corner, 0, 0], accent);
      drawCamera(context, width);
      icon(context, glyph, width / 2 - 28, 78, 56, "#ffffff");
      [0, 1, 2].forEach((i) => {
        box(context, 14, 138 + i * 42, width - 28, 34, 8, "#dbe9e4");
        box(context, 21, 145 + i * 42, 20, 20, 6, accent);
        box(context, 50, 150 + i * 42, 66 - i * 12, 9, 4, "#8aa69c");
      });
      box(context, width / 2 - 26, height - 16, 52, 5, 3, COLORS.ink);
    });
    label(app, -1.05, glyph, name);
    return app;
  }

  const android = phone("#26332f", "#2fa866", "\ue90e", "Android App",
    (context, width) => box(context, width / 2 - 6, 14, 12, 12, 6, COLORS.ink), 0.09);
  const ios = phone("#c9d3d8", "#3b82c4", "\ue910", "iOS App",
    (context, width) => box(context, width / 2 - 24, 12, 48, 15, 8, COLORS.ink), 0.16);

  const CYCLE = 15; // seconds from one release of an app to the next
  const source = new THREE.Vector3(0, 2.9, -1.3);
  const apps = [
    { object: webApp(), slot: [-2.1, 5, -0.9], turn: 0.2, command: "$ build web" },
    { object: android, slot: [0.4, 5.25, -0.9], turn: -0.05, command: "$ build android" },
    { object: ios, slot: [2.3, 5.05, -0.9], turn: -0.25, command: "$ build ios" },
  ].map((app, i) => ({
    ...app,
    slot: new THREE.Vector3(...app.slot),
    offset: 1.5 + (i * CYCLE) / 3,
  }));

  const ease = (x) => 1 - (1 - THREE.MathUtils.clamp(x, 0, 1)) ** 3;

  function update(time) {
    apps.forEach(({ object, slot, turn, offset }) => {
      const age = time - offset;
      object.visible = age > 0;
      if (!object.visible) return;
      const phase = age % CYCLE;
      const enter = ease(phase / 1.6);
      const leave = ease((phase - CYCLE + 0.8) / 0.8);
      object.position.lerpVectors(source, slot, enter);
      object.position.z += Math.sin(enter * Math.PI) * 1.4;
      object.position.y += Math.sin(age * 1.3) * 0.06 + leave * 0.5;
      object.rotation.y = turn + (1 - enter) * Math.PI * 2;
      object.scale.setScalar(Math.max(enter * (1 - leave), 0.001));
    });

    // The command on screen is for the app that ships next
    const next = Math.floor(Math.max(0, time - 1.5 + CYCLE / 3) / (CYCLE / 3)) % 3;
    drawCode(time * 1.6, apps[next].command);

    forearms.forEach((forearm, i) => {
      forearm.rotation.x = Math.sin(time * 13 + i * Math.PI) * 0.045;
    });
    head.rotation.y = Math.sin(time * 0.5) * 0.18;
    head.rotation.x = Math.sin(time * 1.1) * 0.04;
    leader.position.y = 2.55 + Math.sin(time) * 0.05;
    educator.position.y = 2.55 + Math.sin(time + 2) * 0.05;
    camera.position.set(Math.sin(time * 0.3) * 0.7, 3.6, 9.6);
    camera.lookAt(0, 2.6, -0.5);
    renderer.render(scene, camera);
  }

  /* ---------- Run only while visible ---------- */
  const STILL = 13; // all three apps are out at this second
  let time = 0;
  let last;
  let visible = true;

  function frame(now) {
    time += Math.min((now - (last ?? now)) / 1000, 0.1);
    last = now;
    update(time);
  }

  function play() {
    last = undefined;
    renderer.setAnimationLoop(visible && !reducedMotion.matches ? frame : null);
    if (reducedMotion.matches) update(STILL);
  }

  new ResizeObserver(() => {
    if (!stage.clientWidth) return;
    renderer.setSize(stage.clientWidth, stage.clientHeight);
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.updateProjectionMatrix();
    update(reducedMotion.matches ? STILL : time);
  }).observe(stage);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    play();
  }).observe(stage);

  reducedMotion.addEventListener("change", play);
  stage.replaceChildren(renderer.domElement);
}
