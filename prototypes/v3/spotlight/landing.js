import {
  forcedTheme,
  bindThemeToggle,
  reducedMotion,
} from "../shared/motion.js";
import { bindSheen } from "./sheen.js";

forcedTheme();
bindThemeToggle();
const reduced = reducedMotion.matches;
const lenis = reduced ? null : new window.Lenis({ autoRaf: true, lerp: 0.1 });

const VALUES = [3, 8, 12, 15, 19, 23, 27, 31, 42, 47, 53, 58, 64, 71, 79, 86];
const TARGET = 42;

// Binary search, recorded one look at a time.
function trace() {
  const out = [
    { lo: 0, hi: VALUES.length - 1, mid: null, looks: 0, dark: new Set() },
  ];
  let lo = 0;
  let hi = VALUES.length - 1;
  const dark = new Set();
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const v = VALUES[mid];
    if (v === TARGET) {
      out.push({
        lo,
        hi,
        mid,
        looks: out.length,
        dark: new Set(dark),
        found: true,
        note: `${v} = ${TARGET}`,
      });
      break;
    }
    if (v < TARGET) {
      for (let i = lo; i <= mid; i++) dark.add(i);
      lo = mid + 1;
    } else {
      for (let i = mid; i <= hi; i++) dark.add(i);
      hi = mid - 1;
    }
    out.push({
      lo,
      hi,
      mid,
      looks: out.length,
      dark: new Set(dark),
      note: `${v} ${v < TARGET ? "<" : ">"} ${TARGET}`,
    });
  }
  return out;
}

const steps = trace();
const theatre = document.querySelector("[data-theatre]");
const stage = document.querySelector("[data-stage]");
const table = document.querySelector("[data-table]");
const spot = document.querySelector(".spot");
const cards = [...document.querySelectorAll("[data-card]")];
const captions = [...document.querySelectorAll("[data-caption]")];
const vars = Object.fromEntries(
  [...document.querySelectorAll("[data-var]")].map((el) => [
    el.dataset.var,
    el,
  ]),
);

function setVar(name, value) {
  const b = vars[name].querySelector("b");
  if (b.textContent === String(value)) return;
  b.textContent = value;
  vars[name].classList.remove("is-changed");
  void vars[name].offsetWidth;
  vars[name].classList.add("is-changed");
}

// The spotlight covers the cards still in play, measured in the table's own
// (untransformed) layout so it works for one row or two.
function placeSpot(lo, hi) {
  const first = cards[lo];
  const last = cards[hi];
  const pad = 14;
  const left = Math.min(first.offsetLeft, last.offsetLeft) - pad;
  const right =
    Math.max(first.offsetLeft, last.offsetLeft) + last.offsetWidth + pad;
  const top = Math.min(first.offsetTop, last.offsetTop) - pad;
  const bottom =
    Math.max(first.offsetTop, last.offsetTop) + last.offsetHeight + pad;
  spot.style.transform = `translate(${left}px, ${top}px) scale(${(right - left) / 100}, ${(bottom - top) / 100})`;
}

let shown = -1;
function show(stepIndex) {
  if (stepIndex === shown) return;
  shown = stepIndex;
  stage.dataset.step = String(stepIndex);
  const finale = stepIndex >= steps.length;
  const s = steps[Math.min(stepIndex, steps.length - 1)];
  cards.forEach((card, i) => {
    const isMid = i === s.mid && !finale;
    card.classList.toggle("is-out", s.dark.has(i) && !isMid);
    card.classList.toggle("is-mid", isMid && !s.found);
    card.classList.toggle("is-found", Boolean(s.found) && i === s.mid);
    if (isMid) card.querySelector("[data-back]").textContent = s.note;
  });
  captions.forEach((c, i) =>
    c.classList.toggle(
      "is-active",
      i === Math.min(stepIndex, steps.length - 1),
    ),
  );
  setVar("lo", s.lo);
  setVar("hi", s.hi);
  setVar("mid", s.mid ?? "-");
  setVar("looks", s.looks);
  if (s.found) placeSpot(s.mid, s.mid);
  else if (s.lo <= s.hi) placeSpot(s.lo, s.hi);
}

function progress() {
  const y = lenis ? lenis.animatedScroll : window.scrollY;
  const rect = theatre.getBoundingClientRect();
  const top = rect.top + window.scrollY;
  const length = theatre.offsetHeight - innerHeight;
  return Math.min(1, Math.max(0, (y - top) / length));
}

const total = steps.length + 1;
function update() {
  const p = progress();
  show(Math.min(total - 1, Math.floor(p * total * 0.999)));
}

if (lenis) lenis.on("scroll", update);
addEventListener("scroll", update, { passive: true });
addEventListener("resize", () => {
  const current = shown;
  shown = -1;
  show(current);
});
document.fonts.ready.then(() => {
  shown = -1;
  update();
});
update();

// Stage leans gently toward the cursor.
if (!reduced) {
  let tx = 0;
  let ty = 0;
  let targetX = 0;
  let targetY = 0;
  addEventListener("pointermove", (e) => {
    targetX = (e.clientX / innerWidth) * 2 - 1;
    targetY = (e.clientY / innerHeight) * 2 - 1;
  });
  const lean = () => {
    tx += (targetX - tx) * 0.06;
    ty += (targetY - ty) * 0.06;
    stage.style.setProperty("--lean-x", tx.toFixed(4));
    stage.style.setProperty("--lean-y", ty.toFixed(4));
    requestAnimationFrame(lean);
  };
  requestAnimationFrame(lean);
}

bindSheen(document.querySelectorAll(".card, .lit"), reduced);
window.__spotlight = { show, steps };
