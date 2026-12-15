import { reducedMotion } from "../shared/motion.js";
import { bindSheen } from "./sheen.js";
import "../../v2/shared/site.js";

const reduced = reducedMotion.matches;
if (!reduced) new window.Lenis({ autoRaf: true, lerp: 0.1 });

// Contents pill: slides to the section being read.
const list = document.querySelector(".toc-list");
const pill = document.querySelector("[data-toc-pill]");
const links = [...document.querySelectorAll("[data-toc]")];
const sections = links.map((a) => document.getElementById(a.dataset.toc));
let active = -1;
function track() {
  const line = innerHeight * 0.35;
  let next = 0;
  sections.forEach((s, i) => {
    if (s.getBoundingClientRect().top < line) next = i;
  });
  if (next === active) return;
  active = next;
  const link = links[active];
  links.forEach((a, i) => a.classList.toggle("is-active", i === active));
  const listTop = list.getBoundingClientRect().top;
  const r = link.getBoundingClientRect();
  pill.style.transform = `translateY(${r.top - listTop}px)`;
  pill.style.height = `${r.height}px`;
}
addEventListener("scroll", track, { passive: true });
addEventListener("resize", () => {
  active = -1;
  track();
});
document.fonts.ready.then(() => {
  active = -1;
  track();
});

bindSheen(document.querySelectorAll(".lit"), reduced);
