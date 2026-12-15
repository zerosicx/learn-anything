import { createFilament } from "./scene.js";
import { forcedTheme, reducedMotion } from "../shared/motion.js";
import "../../v2/shared/site.js";

forcedTheme();
const reduced = reducedMotion.matches;

// Contents filament: every section up to the one being read is lit.
const links = [...document.querySelectorAll("[data-toc]")];
const sections = links.map((a) => document.getElementById(a.dataset.toc));
function lightToc() {
  const line = innerHeight * 0.35;
  let active = -1;
  sections.forEach((s, i) => {
    if (s.getBoundingClientRect().top < line) active = i;
  });
  links.forEach((a, i) => {
    a.classList.toggle("is-lit", i <= active);
    a.classList.toggle("is-current", i === active);
  });
  document
    .querySelector(".toc-list")
    .style.setProperty("--lit", active < 0 ? 0 : (active + 0.5) / links.length);
}
addEventListener("scroll", lightToc, { passive: true });
lightToc();

const canvas = document.querySelector("[data-ch-sky]");
let sky;
try {
  sky = createFilament(canvas, { dust: 220, maxDpr: 1.5 });
} catch {
  canvas.remove();
}

if (sky) {
  const { THREE, camera, nodes } = sky;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const focus = ["arrays", "two-pointers", "stacks"]
    .reduce(
      (sum, id) => sum.add(byId.get(id).group.position),
      new THREE.Vector3(),
    )
    .divideScalar(3);
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let visible = true;
  let clock = 0;
  let next = 0.4;
  let viewport = { w: 1, h: 1 };
  addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / innerHeight) * 2 + 1;
  });
  new IntersectionObserver(
    ([entry]) => (visible = entry.isIntersecting),
  ).observe(canvas);
  const resize = () => (viewport = sky.resize());

  let last = performance.now();
  function frame() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible) return;
    if (reduced) {
      sky.runBfs("arrays", 0, { instant: true });
    } else {
      clock += dt;
      if (clock > next) {
        sky.runBfs("arrays", clock, { stagger: 0.7 });
        next = clock + 7;
      }
      pointer.sx += (pointer.x - pointer.sx) * 0.04;
      pointer.sy += (pointer.y - pointer.sy) * 0.04;
    }
    sky.time.value = clock;
    const narrow = viewport.w < 700;
    const yaw = 0.35 + pointer.sx * 0.2;
    const pitch = 0.2 + pointer.sy * 0.1;
    const dist = narrow ? 11 : 8.5;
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
      narrow ? 0 : -viewport.w * 0.2,
      narrow ? viewport.h * 0.3 : 0,
      viewport.w,
      viewport.h,
    );
    sky.updateNodes(sky.time.value, "arrays", reduced ? 1 : dt);
    sky.render();
  }

  resize();
  addEventListener("resize", () => {
    resize();
    if (reduced) frame();
  });
  if (reduced) {
    frame();
  } else {
    window.gsap.ticker.add(frame);
  }
}
