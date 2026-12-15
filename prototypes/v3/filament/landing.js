import { createFilament } from "./scene.js";
import { startMotion, frameMeter } from "../shared/motion.js";

const { gsap, lenis, reduced } = startMotion();
const canvas = document.querySelector("[data-sky]");
const hud = document.querySelector("[data-hud]");
const hudTitle = document.querySelector("[data-hud-title]");
const hudLine = document.querySelector("[data-hud-line]");
const hudBar = document.querySelector("[data-hud-bar]");

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (a, b, t) => {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};

const narrowQuery = matchMedia("(max-aspect-ratio: 9/10)");
let sky;
try {
  sky = createFilament(canvas, {
    vertical: narrowQuery.matches,
    dust: narrowQuery.matches ? 350 : 700,
  });
} catch {
  document.documentElement.classList.add("no-webgl");
}
if (sky) run();

function run() {
  const { THREE, camera, nodes } = sky;
  const labelEls = new Map(
    [...document.querySelectorAll("[data-label]")].map((el) => [
      el.dataset.label,
      el,
    ]),
  );
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const vertical = narrowQuery.matches;

  let anchors = [0];
  let afterTop = Infinity;
  let viewport = { w: 1, h: 1 };
  let textRight = 0;
  let labelWidths = new Map();
  function measure() {
    viewport = sky.resize();
    labelWidths = new Map(
      [...labelEls].map(([id, el]) => [id, el.offsetWidth + 36]),
    );
    textRight = vertical
      ? 0
      : document.querySelector(".caption").getBoundingClientRect().right + 16;
    const y = window.scrollY;
    anchors = [0];
    for (const step of document.querySelectorAll(".step")) {
      const r = step.getBoundingClientRect();
      anchors.push(r.top + y + r.height / 2 - innerHeight / 2);
    }
    afterTop = document.querySelector(".after").getBoundingClientRect().top + y;
  }
  function progressAt(y) {
    for (let k = 1; k < anchors.length; k++) {
      if (y <= anchors[k]) {
        const f = (y - anchors[k - 1]) / (anchors[k] - anchors[k - 1]);
        return k - 1 + smooth(0.12, 0.88, f);
      }
    }
    return anchors.length - 1;
  }

  // Camera states: orbit distance, where on screen the graph sits, and
  // what it looks at (the whole map, or chapter 1 up close).
  const center = sky.center;
  const arraysPos = ["arrays", "two-pointers", "stacks"]
    .reduce(
      (sum, id) => sum.add(byId.get(id).group.position),
      new THREE.Vector3(),
    )
    .divideScalar(3);
  const views = vertical
    ? [
        { target: center, dist: 38, cx: 0.5, cy: 0.34, pitch: 0.15 },
        { target: center, dist: 36, cx: 0.5, cy: 0.38, pitch: 0.12 },
        { target: center, dist: 36, cx: 0.5, cy: 0.38, pitch: 0.12 },
        { target: arraysPos, dist: 11, cx: 0.5, cy: 0.3, pitch: 0.3 },
      ]
    : [
        { target: center, dist: 19, cx: 0.7, cy: 0.5, pitch: 0.2 },
        { target: center, dist: 17.5, cx: 0.7, cy: 0.5, pitch: 0.15 },
        { target: center, dist: 17.5, cx: 0.7, cy: 0.5, pitch: 0.15 },
        { target: arraysPos, dist: 8, cx: 0.7, cy: 0.5, pitch: 0.28 },
      ];

  const pointer = { x: 0, y: 0, px: -1, py: -1, sx: 0, sy: 0, inside: false };
  const drag = {
    active: false,
    yaw: 0,
    pitch: 0,
    lastX: 0,
    lastY: 0,
    moved: 0,
  };
  let hovered = null;
  let mode = "ambient";
  let liveStart = null;
  let liveRegion = 0;
  let clock = 0;
  let nextAmbient = 1.2;
  let current = 0;
  let needsRender = true;

  addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / innerHeight) * 2 + 1;
    pointer.px = e.clientX;
    pointer.py = e.clientY;
    pointer.inside = e.pointerType === "mouse";
    if (drag.active) {
      drag.yaw -= (e.clientX - drag.lastX) * 0.005;
      drag.pitch = clamp(
        drag.pitch + (e.clientY - drag.lastY) * 0.003,
        -0.5,
        0.5,
      );
      drag.moved +=
        Math.abs(e.clientX - drag.lastX) + Math.abs(e.clientY - drag.lastY);
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
    }
    needsRender = true;
  });
  addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button, .caption, .after, .hud")) return;
    drag.moved = 0;
    if (e.pointerType !== "mouse") return;
    drag.active = true;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    document.body.classList.add("is-dragging");
  });
  addEventListener("pointerup", (e) => {
    drag.active = false;
    document.body.classList.remove("is-dragging");
    if (drag.moved > 6 || e.target.closest("a, button, .caption, .after, .hud"))
      return;
    const hit = pick(e.clientX, e.clientY, e.pointerType === "mouse" ? 28 : 40);
    if (hit) startLive(hit.id);
  });

  const v = new THREE.Vector3();
  function screenOf(n) {
    v.copy(n.group.position).project(camera);
    return {
      x: (v.x * 0.5 + 0.5) * viewport.w,
      y: (-v.y * 0.5 + 0.5) * viewport.h,
      front: v.z < 1,
    };
  }
  function pick(x, y, radius) {
    let best = null;
    let bestD = radius;
    for (const n of nodes) {
      const s = screenOf(n);
      const d = Math.hypot(s.x - x, s.y - y);
      if (s.front && d < bestD) {
        best = n;
        bestD = d;
      }
    }
    return best;
  }

  let maxLevel = 0;
  let liveFrom = null;
  function startLive(id) {
    mode = "live";
    liveFrom = id;
    liveRegion = Math.round(current);
    maxLevel = sky.runBfs(id, clock, { instant: reduced });
    liveStart = clock;
    needsRender = true;
  }

  function updateHud(p) {
    const from = mode === "scroll" ? "arrays" : liveFrom;
    if (!from) {
      hudTitle.textContent = "Breadth-first search";
      hudLine.textContent = "Click any star to search from it.";
      hudBar.style.transform = "scaleX(0)";
      return;
    }
    const levels =
      mode === "scroll"
        ? sky.time.value
        : reduced
          ? maxLevel
          : (clock - liveStart) / 0.55;
    const reached = nodes.filter((n) => sky.time.value >= n.litAt).length;
    const level = Math.max(0, Math.min(maxLevel, Math.floor(levels + 0.1)));
    hudTitle.textContent = `Breadth-first from ${byId.get(from).chapter.title}`;
    hudLine.textContent = `Level ${level} of ${maxLevel} · ${reached} of 16 chapters reached`;
    hudBar.style.transform = `scaleX(${reached / 16})`;
  }

  function updateLabels(p) {
    const showAll = clamp(1 - Math.abs(p - 1) * 2.5);
    const landmarks = vertical
      ? new Set(["arrays", "trees", "graphs", "dp", "bits"])
      : null;
    const neighbours =
      p > 2.6 ? new Set(["arrays", "two-pointers", "stacks"]) : null;
    for (const n of nodes) {
      const el = labelEls.get(n.id);
      const s = screenOf(n);
      const lit = n.level !== null && sky.time.value >= n.litAt;
      const listed = !landmarks || landmarks.has(n.id);
      let opacity = Math.max(listed ? showAll * 0.8 : 0, n === hovered ? 1 : 0);
      if (neighbours?.has(n.id))
        opacity = Math.max(opacity, clamp((p - 2.6) * 3));
      if (listed && lit && p > 1.3 && p < 2.6) opacity = Math.max(opacity, 0.9);
      if (listed && mode === "live" && lit) opacity = Math.max(opacity, 0.85);
      if (mode === "live" && n.id === liveFrom) opacity = 1;
      // Labels never sit on top of the caption column.
      opacity *= clamp((s.x - textRight) / 48);
      opacity *= clamp((viewport.w - 8 - s.x - labelWidths.get(n.id)) / 24);
      el.style.opacity = s.front ? opacity.toFixed(3) : 0;
      el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
      el.classList.toggle("is-hot", n === hovered || (lit && n.level === 0));
      el.querySelector("[data-level]").textContent = lit ? `L${n.level}` : "";
    }
  }

  const meter = frameMeter();
  window.__quality = () => ({ dpr: sky.renderer.getPixelRatio() });
  window.__studio = {
    get shown() {
      return current;
    },
  };

  function frame(seconds, dt) {
    const y = lenis ? lenis.animatedScroll : window.scrollY;
    const visible = y < afterTop + 8;
    hud.classList.toggle(
      "is-hidden",
      !visible ||
        current > 2.5 ||
        (vertical && mode !== "live" && mode !== "scroll"),
    );
    if (!visible) return;
    meter.tick();
    const target = progressAt(y);
    current = reduced ? Math.round(target) : lerp(current, target, 0.12);
    if (Math.abs(current - target) < 0.0005) current = target;

    if (mode === "live" && Math.round(current) !== liveRegion) mode = "ambient";
    const inBfsStep = current > 1.05 && current < 2.6;
    if (mode !== "live") mode = inBfsStep ? "scroll" : "ambient";

    if (mode === "scroll") {
      maxLevel = 6;
      sky.scrubBfs("arrays", clamp(current - 1) * 6.6);
    } else {
      clock += reduced ? 0 : dt;
      if (mode === "ambient") {
        if (current < 0.6 && !reduced && clock > nextAmbient) {
          const starts = ["arrays", "trees", "graphs", "heap", "dp"];
          liveFrom = starts[Math.floor(clock / 7) % starts.length];
          maxLevel = sky.runBfs(liveFrom, clock);
          liveStart = clock;
          nextAmbient = clock + 7;
        } else if (current >= 0.6 && current < 1.05) {
          sky.clearBfs();
          liveFrom = null;
          nextAmbient = clock + 1.2;
        } else if (current >= 2.6) {
          maxLevel = 6;
          sky.runBfs("arrays", clock, { instant: true });
          liveFrom = "arrays";
        }
      }
      sky.time.value = clock;
    }

    if (!reduced) {
      pointer.sx = lerp(pointer.sx, pointer.inside ? pointer.x : 0, 0.05);
      pointer.sy = lerp(pointer.sy, pointer.inside ? pointer.y : 0, 0.05);
    }
    const k = Math.min(Math.floor(current), views.length - 2);
    const t = ease(clamp(current - k));
    const a = views[k];
    const b = views[k + 1];
    const focus = new THREE.Vector3().lerpVectors(a.target, b.target, t);
    const drift = reduced ? 0 : Math.sin(seconds * 0.12) * 0.3;
    const yaw = 0.3 + drift + drag.yaw + pointer.sx * 0.22;
    const pitch = lerp(a.pitch, b.pitch, t) + drag.pitch + pointer.sy * 0.12;
    const dist = lerp(a.dist, b.dist, t);
    sky.setViewDistance(dist);
    camera.position.set(
      focus.x + Math.sin(yaw) * Math.cos(pitch) * dist,
      focus.y + Math.sin(pitch) * dist,
      focus.z + Math.cos(yaw) * Math.cos(pitch) * dist,
    );
    camera.lookAt(focus);
    camera.setViewOffset(
      viewport.w,
      viewport.h,
      -(lerp(a.cx, b.cx, t) - 0.5) * viewport.w,
      -(lerp(a.cy, b.cy, t) - 0.5) * viewport.h,
      viewport.w,
      viewport.h,
    );
    camera.updateMatrixWorld();
    if (sky.dust && !reduced) sky.dust.rotation.y = seconds * 0.01;

    const next =
      pointer.inside && !drag.active ? pick(pointer.px, pointer.py, 28) : null;
    if (next !== hovered) hovered = next;
    document.body.classList.toggle("is-pointing", Boolean(hovered));

    sky.updateNodes(sky.time.value, hovered?.id, reduced ? 1 : dt);
    updateLabels(current);
    updateHud(current);
    sky.render();
  }

  measure();
  addEventListener("resize", measure);
  document.fonts.ready.then(measure);
  let last = performance.now();
  gsap.ticker.add((time) => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (
      reduced &&
      !needsRender &&
      Math.round(progressAt(window.scrollY)) === current
    )
      return;
    frame(time, dt);
    needsRender = false;
  });

  if (!reduced) {
    gsap.from(".hero-inner > *", {
      y: 24,
      opacity: 0,
      duration: 1.2,
      ease: "expo.out",
      stagger: 0.08,
      delay: 0.2,
    });
    gsap.to(".hero-inner", {
      y: -60,
      opacity: 0,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom 30%",
        scrub: true,
      },
    });
    for (const caption of document.querySelectorAll(".caption")) {
      gsap.fromTo(
        caption.children,
        { y: 28, opacity: 0, filter: "blur(6px)" },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          ease: "expo.out",
          duration: 1.1,
          stagger: 0.07,
          scrollTrigger: {
            trigger: caption,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        },
      );
    }
  }
}
