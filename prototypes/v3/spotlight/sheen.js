// Cursor-driven specular sheen: each surface gets the pointer position in
// its own box as --sx/--sy, read by a radial gradient in CSS. One rAF per
// pointer move, and only for surfaces on screen.
export function bindSheen(elements, reduced) {
  if (reduced || !matchMedia("(hover: hover)").matches) return;
  const onScreen = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) onScreen.add(e.target);
      else onScreen.delete(e.target);
    }
  });
  elements.forEach((el) => observer.observe(el));
  let pending = false;
  let x = 0;
  let y = 0;
  addEventListener("pointermove", (e) => {
    x = e.clientX;
    y = e.clientY;
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      for (const el of onScreen) {
        const r = el.getBoundingClientRect();
        el.style.setProperty(
          "--sx",
          `${(((x - r.left) / r.width) * 100).toFixed(1)}%`,
        );
        el.style.setProperty(
          "--sy",
          `${(((y - r.top) / r.height) * 100).toFixed(1)}%`,
        );
      }
    });
  });
}
