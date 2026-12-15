import { createStudio } from "./scene.js";
import { forcedTheme, isDark, reducedMotion } from "../shared/motion.js";
import "../../v2/shared/site.js";

forcedTheme();
const canvas = document.querySelector("[data-ch-stage]");
let studio;
try {
  studio = createStudio(canvas, { maxDpr: 1.5 });
} catch {
  canvas.remove();
}

if (studio) {
  const { THREE, camera } = studio;
  const values = [10, 20, 30, 40, 50, 60];
  const blocks = values.map((v, i) => {
    const block = studio.makeBlock({ isAccent: i === 3 });
    block.label.set(String(v));
    return block;
  });
  const target = new THREE.Vector3();
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const reduced = reducedMotion.matches;
  let visible = true;
  let narrow = false;

  function layout() {
    const { w, h } = studio.resize();
    narrow = w < 700;
    const gap = 1.25;
    blocks.forEach((b, i) => b.mesh.position.set((i - 2.5) * gap, 0.5, 0));
    target.set(0, 0.6, 0);
    camera.setViewOffset(
      w,
      h,
      narrow ? 0 : -w * 0.22,
      narrow ? h * 0.3 : h * 0.06,
      w,
      h,
    );
  }

  addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / innerHeight) * 2 + 1;
  });
  new IntersectionObserver(
    ([entry]) => (visible = entry.isIntersecting),
  ).observe(canvas);

  const up = new THREE.Vector3(0, 1, 0);
  function frame(time) {
    if (!visible) return;
    if (!reduced) {
      pointer.sx += (pointer.x - pointer.sx) * 0.05;
      pointer.sy += (pointer.y - pointer.sy) * 0.05;
      blocks.forEach((b, i) => {
        b.mesh.position.y =
          0.5 + (i === 3 ? 0.35 + Math.sin(time * 0.002) * 0.06 : 0);
      });
    }
    const dir = new THREE.Vector3(0.3, 0.45, 1).normalize();
    dir.applyAxisAngle(up, pointer.sx * 0.12);
    dir.y += pointer.sy * 0.06;
    camera.position
      .copy(target)
      .addScaledVector(dir.normalize(), narrow ? 24 : 15);
    camera.lookAt(target);
    studio.render();
  }

  studio.setDark(isDark());
  // site.js flips the theme on the same click; this listener runs after it.
  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-theme-toggle]")) return;
    studio.setDark(isDark());
    if (reduced) frame(0);
  });
  layout();
  addEventListener("resize", () => {
    layout();
    if (reduced) frame(0);
  });
  if (reduced) {
    document.fonts.ready.then(() => frame(0));
  } else {
    window.gsap.ticker.add((t) => frame(t * 1000));
  }
}
