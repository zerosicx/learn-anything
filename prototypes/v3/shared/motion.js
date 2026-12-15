// One animation loop for the whole page: GSAP's ticker drives Lenis smooth
// scroll, ScrollTrigger and any WebGL render callbacks. Expects gsap,
// ScrollTrigger and Lenis to be loaded as classic scripts first.

const { gsap, ScrollTrigger, Lenis } = window;

export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

export function forcedTheme() {
  const forced = new URLSearchParams(location.search).get("theme");
  if (forced) document.documentElement.dataset.theme = forced;
  return forced;
}

export function isDark() {
  const theme = document.documentElement.dataset.theme;
  if (theme) return theme === "dark";
  return matchMedia("(prefers-color-scheme: dark)").matches;
}

export function bindThemeToggle(onChange) {
  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-theme-toggle]")) return;
    document.documentElement.dataset.theme = isDark() ? "light" : "dark";
    onChange?.(isDark());
  });
}

export function startMotion() {
  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (!reducedMotion.matches) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  return { gsap, ScrollTrigger, lenis, reduced: reducedMotion.matches };
}

// Rolling frame-time meter, read by quality tiers and by the test harness.
export function frameMeter() {
  const samples = [];
  let last = performance.now();
  const meter = {
    tick() {
      const now = performance.now();
      samples.push(now - last);
      last = now;
      if (samples.length > 120) samples.shift();
    },
    get averageMs() {
      if (!samples.length) return 0;
      return samples.reduce((a, b) => a + b, 0) / samples.length;
    },
    get p95Ms() {
      if (!samples.length) return 0;
      const sorted = [...samples].sort((a, b) => a - b);
      return sorted[Math.floor(sorted.length * 0.95)];
    },
  };
  window.__frames = meter;
  return meter;
}
