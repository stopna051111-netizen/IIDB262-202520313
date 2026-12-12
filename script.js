const data = [
  ["Savage", "2021.10.05", "3vyyDkvYWC36DwgZCYd3Wu", "#009dff", "savage"],
  ["Girls", "2022.07.08", "4w1dbvUy1crv0knXQvcSeY", "#b200ff", "girls"],
  ["MY WORLD", "2023.05.08", "69xF8jTd0c4Zoo7DT3Rwrn", "#00ffb3", "my-world"],
  ["Drama", "2023.11.10", "5NMtxQJy4wq3mpo3ERVnLs", "#ff1744", "drama"],
  ["Whiplash", "2024.10.21", "7J41hCLBI2kEwL6RVSxfNx", "#d9f5ff", "whiplash"],
  ["Rich Man", "2025.09.05", "7FxdJyW8SaXRMR9d7pdDv2", "#a64dff", "rich-man"],
  [
    "Armageddon",
    "2024.05.27",
    "4SboBpuYojDm02qS4iFeJC",
    "#a8cfff",
    "armageddon",
  ],
  ["LEMONADE", "2026.05.29", "2233LC6uuoi67lGcO2OaBm", "#c8ff00", "lemonade"],
  [
    "KISS N TELL",
    "2026.07.24",
    "5pwhf4kv2qX10i6k2uJsFp",
    "#ff00d4",
    "kiss-n-tell",
  ],
];

const $ = (id) => document.getElementById(id);
const stage = $("stage"),
  dots = $("dots"),
  N = data.length;
const views = document.querySelectorAll("[data-view]");
const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
const { sin, cos, abs, max, min, hypot, PI, exp, random, round, floor } = Math;
const T = PI * 2;
const clamp = (v, a, b) => max(a, min(b, v));
const mix = (a, b, e) => a + (b - a) * e;
const wrap = (v) => ((((v + N / 2) % N) + N) % N) - N / 2;
const array = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const url = (d) => `https://open.spotify.com/album/${d[2]}`;
const on = (name, fn, opt) => window.addEventListener(name, fn, opt);
const attr = (el, name, value) => el.setAttribute(name, value);
const style = (el, values) => Object.assign(el.style, values);
const arrow = '<i class="arrow-up" aria-hidden="true"></i>';

const types = ["1st", "2nd", "3rd", "4th", "5th", "6th"]
  .map((n) => `The ${n} Mini Album`)
  .concat("The 1st Album", "The 2nd Album", "Japan 1st Mini Album");

let current = 0,
  pos = 0,
  target = 0,
  view = 0,
  orbit = false,
  mx = 0,
  my = 0,
  px = 0,
  py = 0,
  down = null,
  drag = false,
  w,
  h,
  L,
  t = 0,
  paused = false,
  timer,
  previous = 0,
  drawn = 0,
  last = 0,
  X = 0,
  Y = 0,
  mouseX = 0,
  mouseY = 0,
  active = 0,
  power = 0,
  grab = null,
  held = false,
  sx = 0,
  sy = 0,
  vx = 0,
  vy = 0,
  paths = [],
  albumWidth = 0,
  limit = 0,
  ratio = 0,
  centerY = 0,
  neonTop = 0,
  layoutAlbumWidth = 0;

/* BACKGROUND */
const canvas = document.createElement("canvas");
const c = canvas.getContext("2d");
const stars = array(300, () => array(5, random));

const sizes = {
  290: [325, 1.15, 1.1, 300, 1],
  270: [300, 1.15, 1.1, 300, 1],
  190: [240, 1.15, 0.95, 220, 0.8],
  215: [240, 1.15, 0.95, 220, 0.8],
  180: [145, 0.85, 0.85, 130, 0.42],
};

style(canvas, {
  position: "absolute",
  top: "0",
  left: "0",
  display: "block",
  pointerEvents: "none",
  zIndex: -1,
});

attr(canvas, "aria-hidden", "true");
document.body.prepend(canvas);

/* RESPONSIVE */
function resize() {
  albums.forEach((a) => {
    a.style.width = "";
    a.style.height = "";
  });
  if (albums[0].offsetWidth === 190) {
    albums.forEach((a) => {
      a.style.width = "215px";
      a.style.height = "215px";
    });
  }
  albumWidth = albums[0].offsetWidth;
  L = sizes[albumWidth] || sizes[290];

  const main = stage.closest("main");
  const mobile = albumWidth === 180;
  const offset = (mobile ? 5 : L[0] * 0.15) + (albumWidth === 270 ? 10 : 0);
  const extent = L[0] + 24;
  const extra = max(0, extent - stage.clientHeight / 2 - offset);
  const motion = document.querySelector(".motion");
  const bottomMargin = motion
    ? parseFloat(getComputedStyle(motion).marginBottom) || 0
    : 0;
  main.style.paddingTop = `${12 + extra}px`;
  main.style.paddingBottom = `${12 + bottomMargin}px`;
  const d = min(devicePixelRatio || 1, 1.5),
    width = document.documentElement.clientWidth,
    height = max(innerHeight, document.body.scrollHeight),
    rect = stage.getBoundingClientRect(),
    header = document.querySelector("header");
  limit = max(0, (stage.clientHeight - albumWidth * 1.15) / 2 - 12);
  neonTop = (header?.getBoundingClientRect().bottom || 0) + scrollY + 12;
  centerY = rect.top + scrollY + rect.height / 2 + offset;
  layoutAlbumWidth = albumWidth;

  style(canvas, {
    width: `${width}px`,
    height: `${height}px`,
    left: "0",
    top: "0",
  });

  if (w !== width || h !== height || ratio !== d) {
    w = width;
    h = height;
    ratio = d;
    canvas.width = round(w * d);
    canvas.height = round(h * d);
    c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  }

  bg();
  render(0);
}

function handleResize() {
  const width = document.documentElement.clientWidth,
    nextWidth = albums[0].offsetWidth;

  if (width === w && nextWidth === albumWidth && !paused) {
    resize();
    return;
  }

  if (!paused) {
    paused = true;
    document.body.classList.add("resizing");
    mx = my = active = power = sx = sy = vx = vy = 0;
    grab = down = null;
    drag = false;
    target = pos + wrap(current - pos);
    release();
  }

  style(canvas, {
    width: `${w}px`,
    height: `${h}px`,
    left: `${(width - w) / 2}px`,
    top: "0",
  });

  if (albumWidth !== nextWidth) resize();

  clearTimeout(timer);
  timer = setTimeout(() => {
    resize();
    previous = drawn = performance.now();
    paused = false;
    document.body.classList.remove("resizing");
  }, 180);
}

/* DRAWING */
function paint(col, a = 1, b = 0) {
  c.globalAlpha = a;
  c.fillStyle = c.strokeStyle = c.shadowColor = col;
  c.shadowBlur = b;
}

function path(P, close = false) {
  c.beginPath();
  P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (close) c.closePath();
}

function glow(P, col, size = 1, edge = false) {
  for (const [color, width, a, b] of [
    [col, (edge ? 2.5 : 2) * size, edge ? 0.8 : 0.65, edge ? 14 : 12],
    ["#fff", (edge ? 0.65 : 0.6) * size, edge ? 0.85 : 0.8, edge ? 5 : 4],
  ]) {
    paint(color, a, b);
    c.lineWidth = width;
    path(P, edge);
    c.stroke();
  }
}

/* ELECTRIC PLASMA */
function plasma(point, col, size, id) {
  const n = 220,
    pull = hypot(sx, sy),
    grabbed = grab?.id === id;

  const P = array(n, (i) => {
    const a = (i / n) * T,
      [x, y] = point(a),
      f = max(0, 1 - hypot(X - x, Y - y) / 120) ** 2 * power,
      d = grabbed ? min(abs(i - grab.i), n - abs(i - grab.i)) : 999,
      p = exp(-((d / 19) ** 2)),
      u = x + (X - x) * f * 0.4 + sx * p,
      v = y + (Y - y) * f * 0.4 + sy * p,
      r =
        (size *
          (2 +
            8 * (0.5 + 0.5 * sin(a * 3 - t * 2 + id)) ** 3 +
            5 * (0.5 + 0.5 * sin(a * 7 + t * 2)) ** 4) *
          (1 + f * 1.8)) /
        (1 + p * pull * 0.003);

    paths.push({ id, i, x: u, y: v, bx: x, by: y });
    return [u, v, r, f];
  });

  const normals = P.map((_, i) => {
    const a = P[(i + n - 1) % n],
      b = P[(i + 1) % n],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = hypot(dx, dy) || 1;
    return [-dy / d, dx / d];
  });

  const edge = (m, side, jitter = false) =>
    P.map(([x, y, r, f], i) => {
      const [nx, ny] = normals[i],
        z =
          side *
          (jitter
            ? (r + 3 + sin(i * 19 + t * 38) * 4 + sin(i * 7 - t * 24) * 3) *
              (1 + f)
            : r * m * (1 + 0.12 * sin(i * 7 + t * 25)));

      return [x + nx * z, y + ny * z];
    });

  for (const [m, color, a, b] of [
    [2.4, col, 0.14, 35],
    [1.5, col, 0.5, 22],
    [1, col, 0.95, 12],
    [0.72, "#fff", 0.98, 5],
  ]) {
    paint(color, a, b);
    c.shadowColor = col;
    path([...edge(m, 1), ...edge(m, -1).reverse()], true);
    c.fill();
  }

  for (const side of [-1, 1]) glow(edge(1, side, true), col, size, true);

  for (let j = 0; j < 22; j++) {
    const i = (j * 37 + floor(t * 12)) % n,
      [x, y, , f] = P[i],
      a = i * 2.399 + t * 2,
      ca = cos(a),
      sa = sin(a),
      len = (8 + 18 * (0.5 + 0.5 * sin(j * 13 + t * 19))) * (1 + f * 2);

    glow(
      array(7, (k) => {
        const q = k / 6,
          z = sin(k * 17 + j * 8 + t * 42) * 5 * q;
        return [x + ca * len * q - sa * z, y + sa * len * q + ca * z];
      }),
      col,
    );
  }
}

function bg() {
  const [r, , , total, s] = L,
    col = data[current][3],
    x = w / 2,
    y = centerY,
    mobile = albumWidth === 180,
    g = c.createRadialGradient(x, y, 0, x, y, r * 1.8);

  paths = [];
  paint("#030305");
  c.fillRect(0, 0, w, h);

  stars.slice(0, total).forEach(([a, b, d, o, p]) => {
    paint("#fff", (0.15 + o * 0.65) * (0.7 + 0.3 * sin(t + p * T)));
    c.beginPath();
    c.arc(a * w, b * h, 0.2 + d * 1.3, 0, T);
    c.fill();
  });

  c.save();

  {
    c.beginPath();
    c.rect(0, neonTop, w, max(0, h - neonTop));
    c.clip();
  }

  paint(col);
  g.addColorStop(0, col + "15");
  g.addColorStop(1, "transparent");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);

  plasma(
    (a) => {
      const d = r + sin(a * 9 + t * 2) * 3 + sin(a * 53 - t * 9) * 2;
      return [x + cos(a) * d, y + sin(a) * d * (mobile ? 0.85 : 1)];
    },
    col,
    s * 0.35,
    0,
  );

  for (let j = 0; j < 3; j++) {
    const b = (j * PI) / 3 + t * 0.08,
      cb = cos(b),
      sb = sin(b);

    plasma(
      (a) => {
        const u = cos(a) * (r + sin(a * 9 - t * 2 + j) * 5),
          v = sin(a) * r * 0.36;

        return [x + u * cb - v * sb, y + u * sb + v * cb];
      },
      col,
      s,
      j + 1,
    );
  }

  c.restore();
  c.globalAlpha = 1;
  c.shadowBlur = 0;
}

/* NEON INTERACTION */
function nearest(x, y) {
  if (y < neonTop) return null;

  let p = null,
    d = 35;

  for (const a of paths) {
    if (a.y < neonTop) continue;
    const n = hypot(x - a.x, y - a.y);
    if (n < d) {
      d = n;
      p = a;
    }
  }

  return p;
}

const blocked = (e) => e.target.closest?.(".album,button,a,#synk-intro");

function cursor(value = "") {
  document.body.style.cursor = value;
  stage.style.cursor = value || "grab";
}

function release() {
  held = false;
  active = 0;
  cursor();
}

on("pointermove", (e) => {
  if (paused || reduced) return;

  mouseX = e.clientX;
  mouseY = e.pageY;
  active = 1;

  if (held && grab) {
    const dx = mouseX - grab.bx,
      dy = mouseY - grab.by,
      k = min(1, 320 / (hypot(dx, dy) || 1));

    sx = dx * k;
    sy = dy * k;
  }

  cursor(
    held ? "grabbing" : !blocked(e) && nearest(mouseX, mouseY) ? "grab" : "",
  );
});

on(
  "pointerdown",
  (e) => {
    if (paused || reduced || e.button !== 0 || blocked(e)) return;

    const p = nearest(e.clientX, e.pageY);
    if (!p) return;

    grab = p;
    held = true;
    down = null;
    drag = false;
    sx = p.x - p.bx;
    sy = p.y - p.by;
    vx = vy = 0;
    mouseX = X = e.clientX;
    mouseY = Y = e.pageY;
    active = 1;

    e.preventDefault();
    e.stopPropagation();
    e.target.setPointerCapture?.(e.pointerId);
  },
  true,
);

on("pointerup", (e) => {
  if (held || e.pointerType !== "mouse") release();
  if (down && drag) select(round(target));
  down = null;
});

on("pointercancel", () => {
  release();
  down = null;
  drag = false;
  select(current);
});

on("blur", release);

on(
  "scroll",
  () => {
    if (albumWidth === 180 && !held) {
      active = 0;
      mx = my = 0;
    }
  },
  { passive: true },
);

document.documentElement.addEventListener("pointerleave", () => {
  if (!held) active = 0;
});

/* ALBUMS */
const albums = data.map((d, i) => {
  const a = document.createElement("a"),
    b = document.createElement("button");

  Object.assign(a, {
    className: "album",
    href: url(d),
    target: "_blank",
    rel: "noopener",
  });

  attr(a, "aria-label", `${d[0]} on Spotify`);

  a.innerHTML = `
    <div class="fallback">${d[0]}</div>
    <img class="cover-front" alt="${d[0]} artwork">
    <img class="cover-back" alt="" aria-hidden="true">
    <span class="tag">${arrow} SPOTIFY</span>
  `;

  a.querySelectorAll("img").forEach((img) => {
    img.onerror = () => img.remove();
    img.src = `images/${d[4]}.png`;
  });

  attr(b, "aria-label", `Show ${d[0]}`);
  b.onclick = () => select(i);

  stage.append(a);
  dots.append(b);

  return a;
});

const poses = Array(N).fill(null),
  tags = albums.map((a) => a.querySelector(".tag")),
  info = ["title", "date", "num", "listen"].map($);

function select(i, step = 0) {
  current = ((i % N) + N) % N;
  target = step ? target + step : pos + wrap(current - pos);

  const d = data[current];

  [d[0], d[1], types[current].toUpperCase()].forEach((v, j) => {
    info[j].textContent = v;
  });

  info[3].href = url(d);
  info[3].innerHTML = `● OPEN ALBUM ON SPOTIFY ${arrow}`;

  tags.forEach((tag, j) => {
    const selected = j === current;
    dots.children[j].classList.toggle("active", selected);
    tag.innerHTML = selected ? `${arrow} SPOTIFY` : "SELECT";
  });
}

const move = (n) => select(current + n, n);

const spreadView = Number(
  [...views].find((b) => b.textContent.trim().toUpperCase() === "SPREAD")
    ?.dataset.view ?? 4,
);

/* ALBUM RENDER */
function render(e) {
  const [, fx, fy] = L,
    sw = orbit && !reduced ? sin(t / 0.85) : 0,
    turn = px * 12 + sw * 30,
    phase = sw * 0.3;

  albums.forEach((a, i) => {
    const k = wrap(i - pos),
      b = abs(k),
      f = max(0, 1 - b),
      th = (k * T) / N,
      s = sin(th),
      c = cos(th),
      os = sin(th + phase),
      oc = cos(th + phase);

    const p = [
      [
        k * 53,
        b * 12,
        -b * 145 + f * 45,
        -py * 12,
        -k * 38 + turn,
        k * 7,
        1 - min(b, 3) * 0.07,
        clamp(5.6 - b, 0, 1),
      ],
      [
        k * 38,
        k * 13,
        -b * 100,
        12,
        58 - k * 9 + turn,
        -12,
        0.88,
        max(0.35, 1 - b * 0.15),
      ],
      [
        s * 150,
        c * 95 - 30,
        c * 45 - 65 + f * 45,
        58 - f * 30,
        turn * 0.4 + s * 22,
        -18 + s * 15,
        0.72 + f * 0.23,
        1,
      ],
      [
        os * 150,
        oc * 75 - 15,
        oc * 90 - 100,
        18,
        os * 48 + turn,
        os * 12,
        0.72,
        1,
      ],
      [
        k * 34,
        b * 16 - 35,
        -b * 65 + f * 100,
        -py * 8,
        -k * 12 + turn * 0.3,
        k * 8,
        0.72 + f * 0.28,
        1,
      ],
    ][view];

    p.push(view === spreadView ? 20 : 0);
    poses[i] = poses[i] ? poses[i].map((v, j) => mix(v, p[j], e)) : p;

    const [x, y, z, rx, ry, rz, sc, op, offsetY] = poses[i],
      visible = op >= 0.2;

    style(a, {
      transform: `translate(-50%,-50%)
        translate3d(${x * fx}%,${clamp(y * fy, -limit, limit) + offsetY}px,${z * fx}px)
        rotateX(${rx}deg) rotateY(${ry}deg)
        rotateZ(${rz}deg) scale(${sc})`,
      zIndex: 500 + round(z),
      opacity: op,
      pointerEvents: visible ? "auto" : "none",
    });

    a.tabIndex = visible ? 0 : -1;
    a.style.setProperty("--shine", min(0.65, abs(ry) / 90));
  });
}

/* ANIMATION */
function frame(now) {
  requestAnimationFrame(frame);

  const dt = previous ? min((now - previous) / 1000, 0.05) : 1 / 60;
  previous = now;

  if (paused) return;

  const e = reduced ? 1 : 1 - exp(-dt * 9);

  if (!reduced) t += dt;

  pos = mix(pos, target, e);
  if (abs(pos - target) < 0.001) pos = target;

  px = mix(px, mx, 0.2);
  py = mix(py, my, 0.2);
  X = mix(X, mouseX, 0.15);
  Y = mix(Y, mouseY, 0.15);
  power = mix(power, active, 0.12);

  if (!held && grab) {
    sx += vx = (vx - sx * 0.065) * 0.87;
    sy += vy = (vy - sy * 0.065) * 0.87;

    if (hypot(sx, sy, vx, vy) < 0.5) {
      grab = null;
      sx = sy = vx = vy = 0;
    }
  }

  render(e);

  if (now - drawn > 33) {
    bg();
    drawn = now;
  }
}

/* CONTROLS */
["prev", "next"].forEach((id, i) => {
  $(id).onclick = () => move(i ? 1 : -1);
});

$("orbit").onclick = () => attr($("orbit"), "aria-pressed", (orbit = !orbit));

views.forEach(
  (b) =>
    (b.onclick = () => {
      view = +b.dataset.view;
      views.forEach((c) => attr(c, "aria-pressed", c === b));
    }),
);

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft")
    move(e.key === "ArrowRight" ? 1 : -1);
});

stage.onpointerdown = (e) => {
  if (paused || held) return;
  down = [e.clientX, target];
  drag = false;
};

stage.onpointermove = (e) => {
  if (paused || held) return;

  const r = stage.getBoundingClientRect();
  mx = ((e.clientX - r.left) / r.width) * 2 - 1;
  my = ((e.clientY - r.top) / r.height) * 2 - 1;

  if (!down) return;

  const dx = e.clientX - down[0];

  if (abs(dx) > 4) drag = true;
  if (drag) target = down[1] - dx / (albumWidth * 0.38);
};

stage.onpointerleave = () => (mx = my = 0);
stage.ondragstart = (e) => e.preventDefault();

stage.addEventListener(
  "click",
  (e) => {
    if (drag) {
      e.preventDefault();
      drag = false;
      return;
    }

    const i = albums.indexOf(e.target.closest(".album"));

    if (i >= 0 && i !== current) {
      e.preventDefault();
      select(i);
    }
  },
  true,
);

stage.addEventListener(
  "wheel",
  (e) => {
    if (
      document.documentElement.scrollHeight > innerHeight + 5 &&
      abs(e.deltaY) > abs(e.deltaX)
    )
      return;

    e.preventDefault();

    if (Date.now() - last > 200) {
      move((e.deltaX || e.deltaY) > 0 ? 1 : -1);
      last = Date.now();
    }
  },
  { passive: false },
);

/* INITIALIZE */
resize();
on("resize", handleResize);

new ResizeObserver(() => {
  if (albumWidth !== albums[0].offsetWidth) resize();
}).observe(albums[0]);

select(0);
requestAnimationFrame(frame);

/* INTRO */
(() => {
  const intro = $("synk-intro"),
    noise = $("metal-noise"),
    d = $("metal-displace"),
    content = document.querySelectorAll("body>header,body>main,body>footer");

  if (!intro) return;

  const lock = (value) => {
    content.forEach((e) => (e.inert = value));
    document.body.classList.toggle("intro-lock", value);
  };

  lock(true);

  let done = false,
    raf,
    timer,
    start = performance.now();

  function finish() {
    if (done) return;

    done = true;
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    intro.classList.add("exit");

    setTimeout(
      () => {
        intro.remove();
        lock(false);
        resize();
      },
      reduced ? 0 : 1850,
    );
  }

  function animate(now) {
    if (done) return;

    const t = (now - start) / 1000;

    attr(
      noise,
      "baseFrequency",
      `${0.009 + 0.003 * sin(t * 2.4)} ${0.023 + 0.007 * cos(t * 2)}`,
    );

    attr(d, "scale", max(0, 1 - t / 3.5) * (65 + 22 * sin(t * 5)));
    raf = requestAnimationFrame(animate);
  }

  const skip = intro.querySelector("button");
  if (skip) skip.onclick = finish;

  intro.onkeydown = (e) => {
    if (e.key === "Escape") finish();
  };

  if (!reduced && noise && d) raf = requestAnimationFrame(animate);

  timer = setTimeout(finish, reduced ? 650 : 3600);
})();
