import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createStudio } from "./scene.js";
import { chapters } from "../shared/roadmap.mjs";
import {
  startMotion,
  forcedTheme,
  isDark,
  bindThemeToggle,
  frameMeter,
} from "../shared/motion.js";

forcedTheme();
const { gsap, lenis, reduced } = startMotion();
const canvas = document.querySelector("[data-stage]");
const tip = document.querySelector("[data-tip]");

let studio;
try {
  studio = createStudio(canvas);
} catch {
  document.documentElement.classList.add("no-webgl");
}

const VALUES = [3, 8, 12, 15, 19, 23, 27, 31, 36, 42, 47, 53, 58, 64, 71, 79];
const ACCENT_INDEX = VALUES.indexOf(42);
const COUNT = VALUES.length;
const BUCKETS = 5;

// Seeded random so the cloud is the same on every load.
function random(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Heap-shaped tree labelled in order, so it is a valid binary search tree.
function treeOrder() {
  const order = [];
  const visit = (i) => {
    if (i >= COUNT) return;
    visit(2 * i + 1);
    order.push(i);
    visit(2 * i + 2);
  };
  visit(0);
  const slotOfValue = new Array(COUNT);
  order.forEach((slot, valueIndex) => (slotOfValue[valueIndex] = slot));
  return slotOfValue;
}

function layouts(narrow) {
  const rand = random(7);
  const cloud = VALUES.map(() => {
    const r = 2.2 + rand() * 2.2;
    const a = rand() * Math.PI * 2;
    const b = (rand() - 0.5) * 1.6;
    return {
      p: [Math.cos(a) * r, 3.6 + Math.sin(b) * 2.4, Math.sin(a) * r * 0.7],
      r: [rand() * 3, rand() * 3, rand() * 3],
    };
  });

  const gap = 1.22;
  const array = VALUES.map((_, i) => {
    if (!narrow) return { p: [(i - 7.5) * gap, 0.5, 0], r: [0, 0, 0] };
    const row = Math.floor(i / 8);
    return { p: [((i % 8) - 3.5) * gap, 0.5, row * 2.4 - 1.2], r: [0, 0, 0] };
  });

  const heights = new Array(BUCKETS).fill(0);
  const hash = VALUES.map((v) => {
    const b = v % BUCKETS;
    const k = heights[b]++;
    return {
      p: [bucketX(b, narrow), 0.6 + k * 1.04, 0],
      r: [0, 0, 0],
    };
  });

  const slots = treeOrder();
  const width = narrow ? 11 : 16;
  const slotX = [0];
  for (let slot = 1; slot < COUNT; slot++) {
    const level = Math.floor(Math.log2(slot + 1));
    const side = slot % 2 ? -1 : 1;
    slotX[slot] =
      slotX[Math.floor((slot - 1) / 2)] + (side * width) / 2 ** (level + 1);
  }
  const tree = VALUES.map((_, i) => {
    const slot = slots[i];
    const level = Math.floor(Math.log2(slot + 1));
    return {
      p: [slotX[slot], (4 - level) * 1.65 + 0.5, 0],
      r: [0, 0, 0],
      slot,
    };
  });

  const order = [ACCENT_INDEX, ...VALUES.keys()].filter(
    (v, i, list) => list.indexOf(v) === i,
  );
  const grid = new Array(COUNT);
  order.forEach((blockIndex, chapterIndex) => {
    const col = chapterIndex % 4;
    const row = Math.floor(chapterIndex / 4);
    grid[blockIndex] = {
      p: [(col - 1.5) * 1.6, 0.5, (row - 1.5) * 1.6],
      r: [-Math.PI / 2, 0, 0],
      chapter: chapterIndex,
    };
  });

  return [cloud, array, hash, tree, grid];
}

function bucketX(bucket, narrow) {
  return (bucket - (BUCKETS - 1) / 2) * (narrow ? 1.7 : 2.1);
}

// Camera views per state: direction from the target and the part of the
// viewport the scene should fill (leaving room for the captions).
function views(narrow) {
  const frame = narrow
    ? { x0: 0.02, x1: 0.98, y0: 0.1, y1: 0.56 }
    : { x0: 0.44, x1: 0.98, y0: 0.12, y1: 0.92 };
  const hero = narrow
    ? { x0: 0, x1: 1, y0: 0.08, y1: 0.5 }
    : { x0: 0.5, x1: 1, y0: 0.08, y1: 0.98 };
  return [
    { dir: [0.55, 0.35, 1], frame: hero, fill: 0.95 },
    { dir: [0.18, narrow ? 0.9 : 0.55, 1], frame, fill: 0.92 },
    { dir: [0.35, 0.3, 1], frame, fill: 0.92 },
    { dir: [0.28, 0.16, 1], frame, fill: 0.92 },
    { dir: [0.5, 1.5, 1], frame, fill: 0.9 },
  ];
}

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (a, b, t) => {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};

if (studio) run();

function run() {
  const { THREE, camera, scene } = studio;
  const blocks = VALUES.map((_, i) =>
    studio.makeBlock({ isAccent: i === ACCENT_INDEX }),
  );

  const rodGeometry = new THREE.CylinderGeometry(0.035, 0.035, 1, 8);
  const rodMaterial = new THREE.MeshStandardMaterial({
    color: 0xb9bcc2,
    roughness: 0.4,
    transparent: true,
  });
  const pathMaterial = new THREE.MeshStandardMaterial({
    color: 0xff5a1f,
    roughness: 0.4,
    transparent: true,
  });
  let rods = [];

  const trayGeometry = new RoundedBoxGeometry(1.5, 0.1, 1.5, 2, 0.04);
  const trayMaterial = studio.porcelain.clone();
  trayMaterial.color.set(0xd9dad6);
  trayMaterial.transparent = true;
  const trayLabelGeometry = new THREE.PlaneGeometry(0.9, 0.9);
  const indexLabels = VALUES.map((_, i) => {
    const label = studio.makeLabel("#7a8089", trayLabelGeometry);
    label.set(String(i));
    label.mesh.rotation.x = -Math.PI / 2;
    scene.add(label.mesh);
    return label.mesh;
  });
  const trays = Array.from({ length: BUCKETS }, (_, b) => {
    const mesh = new THREE.Mesh(trayGeometry, trayMaterial);
    mesh.receiveShadow = true;
    const label = studio.makeLabel("#6b7179", trayLabelGeometry);
    label.set(String(b));
    label.mesh.rotation.x = -Math.PI / 2;
    scene.add(mesh, label.mesh);
    return { mesh, label: label.mesh, bucket: b };
  });

  let narrow = false;
  let states = [];
  let cams = [];
  let anchors = [0];
  let afterTop = Infinity;
  let viewport = { w: 1, h: 1 };

  function buildRods() {
    rods.forEach((r) => scene.remove(r.mesh));
    const tree = states[3];
    const blockAtSlot = [];
    tree.forEach((t, i) => (blockAtSlot[t.slot] = i));
    const pathSlots = new Set();
    for (let s = tree[ACCENT_INDEX].slot; s > 0; s = Math.floor((s - 1) / 2)) {
      pathSlots.add(s);
    }
    rods = [];
    for (let slot = 1; slot < COUNT; slot++) {
      const parent = Math.floor((slot - 1) / 2);
      const onPath = pathSlots.has(slot);
      const mesh = new THREE.Mesh(
        rodGeometry,
        onPath ? pathMaterial : rodMaterial,
      );
      scene.add(mesh);
      rods.push({ mesh, a: blockAtSlot[parent], b: blockAtSlot[slot] });
    }
  }

  function measure() {
    viewport = studio.resize();
    narrow = viewport.w / viewport.h < 0.9;
    states = layouts(narrow);
    cams = views(narrow).map((view, i) => fitView(view, states[i]));
    buildRods();
    const y = window.scrollY;
    anchors = [0];
    for (const step of document.querySelectorAll(".step")) {
      const rect = step.getBoundingClientRect();
      anchors.push(rect.top + y + rect.height / 2 - innerHeight / 2);
    }
    const after = document.querySelector(".after").getBoundingClientRect();
    afterTop = after.top + y;
  }

  // Smallest camera distance at which every block corner fits the frame.
  const probe = camera.clone();
  function fitView(view, layout) {
    const min = new THREE.Vector3(Infinity, Infinity, Infinity);
    const max = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
    const corners = [];
    for (const { p } of layout) {
      for (const dx of [-0.6, 0.6])
        for (const dy of [-0.6, 0.6])
          for (const dz of [-0.6, 0.6]) {
            const v = new THREE.Vector3(p[0] + dx, p[1] + dy, p[2] + dz);
            corners.push(v);
            min.min(v);
            max.max(v);
          }
    }
    const target = min.clone().add(max).multiplyScalar(0.5);
    const dir = new THREE.Vector3(...view.dir).normalize();
    const { x0, x1, y0, y1 } = view.frame;
    const limitX = (x1 - x0) * view.fill;
    const limitY = (y1 - y0) * view.fill;
    probe.aspect = viewport.w / viewport.h;
    probe.clearViewOffset();
    probe.updateProjectionMatrix();
    const v = new THREE.Vector3();
    const fits = (d) => {
      probe.position.copy(target).addScaledVector(dir, d);
      probe.lookAt(target);
      probe.updateMatrixWorld();
      return corners.every((c) => {
        v.copy(c).project(probe);
        return v.z < 1 && Math.abs(v.x) <= limitX && Math.abs(v.y) <= limitY;
      });
    };
    let lo = 2;
    let hi = 300;
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) hi = mid;
      else lo = mid;
    }
    const distance = hi;
    return {
      target,
      dir,
      distance,
      cx: (x0 + x1) / 2,
      cy: (y0 + y1) / 2,
    };
  }

  // Scroll position to story progress: 0 is the hero, 4 is the series grid.
  // Each state holds still while its caption is centred.
  function progressAt(y) {
    for (let k = 1; k < anchors.length; k++) {
      if (y <= anchors[k]) {
        const f = (y - anchors[k - 1]) / (anchors[k] - anchors[k - 1]);
        return k - 1 + smooth(0.12, 0.88, f);
      }
    }
    return anchors.length - 1;
  }

  const pointer = { x: 0, y: 0, sx: 0, sy: 0, inside: false };
  const raycaster = new THREE.Raycaster();
  let hovered = -1;
  const lift = new Array(COUNT).fill(0);
  let shown = reduced ? Math.round(progressAt(window.scrollY)) : 0;
  let needsRender = true;

  addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / innerHeight) * 2 + 1;
    pointer.clientX = e.clientX;
    pointer.clientY = e.clientY;
    pointer.inside = true;
    pointer.overContent = Boolean(
      e.target.closest(".after, .caption, header, h1, .lede, a, button"),
    );
    needsRender = true;
  });
  addEventListener("pointerleave", () => (pointer.inside = false));
  addEventListener("click", (e) => {
    if (hovered < 0 || e.target.closest("a, button")) return;
    if (states[4][hovered].chapter === 0 && shown > 3.5) {
      location.href = "chapter.html";
    }
  });

  const tmpQ = new THREE.Quaternion();
  const qa = new THREE.Quaternion();
  const qb = new THREE.Quaternion();
  const ea = new THREE.Euler();
  const camPos = new THREE.Vector3();
  const camTarget = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  function placeBlocks(p, time) {
    const k = Math.min(Math.floor(p), states.length - 2);
    const f = p - k;
    const from = states[k];
    const to = states[k + 1];
    const floatAmount = reduced ? 0 : clamp(1 - p);
    for (let i = 0; i < COUNT; i++) {
      // Staggered wave so blocks peel off one after another.
      const delay = (i / COUNT) * 0.4;
      const t = ease(clamp((f - delay) / 0.6));
      const a = from[i];
      const b = to[i];
      const mesh = blocks[i].mesh;
      // Each block flies in its own altitude lane so paths rarely cross.
      const lane = 1.1 + (i % 4) * 1.15;
      const hop = Math.sin(Math.PI * t) * (k === 0 ? 0.4 : lane);
      mesh.position.set(
        lerp(a.p[0], b.p[0], t),
        lerp(a.p[1], b.p[1], t) + hop + lift[i],
        lerp(a.p[2], b.p[2], t),
      );
      if (floatAmount > 0) {
        mesh.position.y +=
          Math.sin(time * 0.0009 + i * 1.7) * 0.18 * floatAmount;
        mesh.position.x += Math.cos(time * 0.0007 + i) * 0.08 * floatAmount;
      }
      qa.setFromEuler(ea.set(a.r[0], a.r[1], a.r[2]));
      qb.setFromEuler(ea.set(b.r[0], b.r[1], b.r[2]));
      mesh.quaternion.slerpQuaternions(qa, qb, t);
      if (hop > 0) {
        tmpQ.setFromEuler(
          ea.set(0, 0, Math.sin(Math.PI * t) * 0.5 * (i % 2 ? 1 : -1)),
        );
        mesh.quaternion.multiply(tmpQ);
      }
      if (floatAmount > 0) {
        tmpQ.setFromEuler(
          ea.set(time * 0.0002 * floatAmount, time * 0.00015 * floatAmount, 0),
        );
        mesh.quaternion.multiply(tmpQ);
      }
      const label =
        p > 3.5
          ? String(states[4][i].chapter + 1).padStart(2, "0")
          : String(VALUES[i]);
      blocks[i].label.set(label);
    }

    const arrayWeight = clamp(1 - Math.abs(p - 1) * 2.2);
    indexLabels.forEach((mesh, i) => {
      mesh.visible = arrayWeight > 0.01;
      const [x, , z] = states[1][i].p;
      mesh.position.set(x, 0.02, z + 0.95);
      mesh.material.opacity = arrayWeight;
    });

    const hashWeight = clamp(1 - Math.abs(p - 2) * 2.2);
    trayMaterial.opacity = hashWeight;
    for (const tray of trays) {
      tray.mesh.visible = tray.label.visible = hashWeight > 0.01;
      const x = bucketX(tray.bucket, narrow);
      tray.mesh.position.set(x, 0.05 - (1 - hashWeight) * 0.2, 0);
      tray.label.position.set(x, 0.02, 1.35);
      tray.label.material.opacity = hashWeight;
    }

    const treeWeight = clamp(1 - Math.abs(p - 3) * 2.2);
    rodMaterial.opacity = treeWeight * 0.9;
    pathMaterial.opacity = treeWeight;
    const va = new THREE.Vector3();
    const vb = new THREE.Vector3();
    for (const rod of rods) {
      rod.mesh.visible = treeWeight > 0.01;
      if (!rod.mesh.visible) continue;
      va.copy(blocks[rod.a].mesh.position);
      vb.copy(blocks[rod.b].mesh.position);
      va.y -= 0.5;
      vb.y += 0.5;
      const length = va.distanceTo(vb);
      rod.mesh.position.copy(va).add(vb).multiplyScalar(0.5);
      rod.mesh.scale.set(1, length, 1);
      rod.mesh.quaternion.setFromUnitVectors(
        up,
        vb.clone().sub(va).normalize(),
      );
    }
  }

  function placeCamera(p) {
    const k = Math.min(Math.floor(p), cams.length - 2);
    const t = ease(clamp(p - k));
    const a = cams[k];
    const b = cams[k + 1];
    camTarget.lerpVectors(a.target, b.target, t);
    const dir = a.dir.clone().lerp(b.dir, t).normalize();
    // Cursor parallax: orbit a few degrees around the target.
    dir.applyAxisAngle(up, pointer.sx * 0.08);
    dir.y += pointer.sy * 0.05;
    dir.normalize();
    camPos
      .copy(camTarget)
      .addScaledVector(dir, lerp(a.distance, b.distance, t));
    camera.position.copy(camPos);
    camera.lookAt(camTarget);
    const cx = lerp(a.cx, b.cx, t);
    const cy = lerp(a.cy, b.cy, t);
    camera.setViewOffset(
      viewport.w,
      viewport.h,
      -(cx - 0.5) * viewport.w,
      -(cy - 0.5) * viewport.h,
      viewport.w,
      viewport.h,
    );
  }

  function updateHover(p) {
    if (!pointer.inside) return;
    raycaster.setFromCamera(new THREE.Vector2(pointer.x, pointer.y), camera);
    const hits = raycaster.intersectObjects(
      blocks.map((b) => b.mesh),
      false,
    );
    const next =
      hits.length && !pointer.overContent
        ? blocks.findIndex((b) => b.mesh === hits[0].object)
        : -1;
    if (next !== hovered) {
      hovered = next;
      needsRender = true;
    }
    const onGrid = p > 3.6 && hovered >= 0;
    document.body.style.cursor = hovered >= 0 && onGrid ? "pointer" : "";
    if (onGrid) {
      const chapter = chapters[states[4][hovered].chapter];
      tip.hidden = false;
      tip.textContent = `${String(states[4][hovered].chapter + 1).padStart(2, "0")} · ${chapter.title}`;
      tip.style.translate = `${pointer.clientX + 16}px ${pointer.clientY + 16}px`;
    } else {
      tip.hidden = true;
    }
  }

  const meter = frameMeter();
  let current = 0;
  let quality = 2;
  let frames = 0;
  window.__quality = () => ({ quality, dpr: studio.renderer.getPixelRatio() });

  const lockedQuality =
    new URLSearchParams(location.search).get("quality") === "high";
  function adaptQuality() {
    frames++;
    if (lockedQuality || frames % 90 !== 0 || quality === 0) return;
    if (meter.averageMs > 24) {
      quality--;
      studio.renderer.setPixelRatio(quality === 1 ? 1 : 0.75);
      measure();
    }
  }

  function frame(time) {
    const y = lenis ? lenis.animatedScroll : window.scrollY;
    if (y > afterTop + 8) {
      tip.hidden = true;
      return;
    }
    meter.tick();
    const target = progressAt(y);
    if (reduced) {
      const step = Math.round(target);
      if (step !== shown) {
        shown = step;
        needsRender = true;
      }
    } else {
      current = lerp(current, target, 0.14);
      if (Math.abs(current - target) < 0.0005) current = target;
      shown = current;
      pointer.sx = lerp(pointer.sx, pointer.inside ? pointer.x : 0, 0.06);
      pointer.sy = lerp(pointer.sy, pointer.inside ? pointer.y : 0, 0.06);
      for (let i = 0; i < COUNT; i++) {
        lift[i] = lerp(lift[i], i === hovered ? 0.35 : 0, 0.18);
      }
      needsRender = true;
    }
    if (!needsRender) return;
    placeBlocks(shown, time);
    placeCamera(shown);
    updateHover(shown);
    studio.render();
    needsRender = false;
    if (!reduced) adaptQuality();
  }

  studio.setDark(isDark());
  bindThemeToggle((dark) => {
    studio.setDark(dark);
    needsRender = true;
  });
  measure();
  addEventListener("resize", () => {
    measure();
    needsRender = true;
  });
  document.fonts.ready.then(() => {
    measure();
    needsRender = true;
  });
  gsap.ticker.add((t) => frame(t * 1000));
  window.__studio = {
    progressAt,
    get shown() {
      return shown;
    },
  };
  document.documentElement.classList.add("is-ready");

  if (!reduced) {
    gsap.from(".hero-inner > *", {
      y: 24,
      opacity: 0,
      duration: 1.1,
      ease: "expo.out",
      stagger: 0.08,
      delay: 0.15,
    });
    gsap.to(".hero-inner", {
      y: -80,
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
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          ease: "expo.out",
          duration: 1,
          stagger: 0.07,
          scrollTrigger: {
            trigger: caption,
            start: "top 78%",
            toggleActions: "play none none reverse",
          },
        },
      );
    }
  }
}
