import {
  site,
  categories,
  items,
  chapter,
  chapterBody,
  arrayFigure,
  viz,
} from "../../v2/shared/content.mjs";
import { vizMarkup } from "../../v2/shared/html.mjs";
import { chapters } from "../shared/roadmap.mjs";
import { page, esc } from "../shared/page.mjs";

const header = (current, toggle = false) => `<header class="bar">
  <a class="mark" href="index.html"><span class="mark-star" aria-hidden="true"></span>Learn Anything</a>
  <nav class="nav" aria-label="Main">
    <a href="index.html"${current === "home" ? ' aria-current="page"' : ""}>Home</a>
    <a href="chapter.html"${current === "chapter" ? ' aria-current="page"' : ""}>DSA series</a>
    ${toggle ? `<button class="theme" type="button" data-theme-toggle aria-label="Switch colour theme"><span aria-hidden="true"></span></button>` : ""}
  </nav>
</header>`;

const steps = [
  {
    n: "01",
    title: "Every idea leans on another.",
    body: "These are the sixteen chapters of the DSA series, wired by what you need to know first. Hover a star to read it. Drag to look around.",
  },
  {
    n: "02",
    title: "Start anywhere and watch what it unlocks.",
    body: "This is breadth-first search, running on the map itself. Scroll to step through it level by level, or click any star to search from there.",
  },
  {
    n: "03",
    title: "Then go deep, one chapter at a time.",
    body: "Arrays & Hashing is where everything starts: contiguous memory, constant-time lookups and the hash map.",
    cta: true,
  },
];

export function landing() {
  const latest = items
    .slice(0, 4)
    .map(
      (item) => `<a class="card" href="${item.href ?? "#"}">
      <span class="card-meta">${esc(item.format)} · ${esc(item.date)}</span>
      <span class="card-title">${esc(item.title)}</span>
      <span class="card-desc">${esc(item.description)}</span>
    </a>`,
    )
    .join("");
  const topics = categories
    .map(
      (c) =>
        `<li><span>${esc(c.label)}</span><span class="topic-count">${c.count}</span></li>`,
    )
    .join("");
  const labels = chapters
    .map(
      (c, i) =>
        `<div class="label" data-label="${c.id}"><span class="label-n">${String(i + 1).padStart(2, "0")}</span>${esc(c.title)}<span class="label-level" data-level></span></div>`,
    )
    .join("");

  return page({
    title: "Home",
    direction: "Filament",
    module: "landing.js",
    theme: "dark",
    body: `${header("home")}
<canvas class="sky" data-sky aria-hidden="true"></canvas>
<div class="labels" aria-hidden="true">${labels}</div>
<div class="hud" data-hud aria-live="polite">
  <p class="hud-title" data-hud-title>Breadth-first search</p>
  <p class="hud-line" data-hud-line>Click any star to search from it.</p>
  <div class="hud-bar"><span data-hud-bar></span></div>
</div>
<main>
  <section class="hero">
    <div class="container hero-inner">
      <p class="eyebrow"><span class="dot" aria-hidden="true"></span>Free lessons by Hannah</p>
      <h1 class="display">${esc(site.headline)}</h1>
      <p class="lede">${esc(site.intro)}</p>
      <div class="actions">
        <a class="btn btn-primary" href="chapter.html">Start with arrays</a>
        <a class="btn" href="#latest">See what is new</a>
      </div>
    </div>
  </section>
  <div class="story">
    ${steps
      .map(
        (s) => `<section class="step">
      <div class="container">
        <div class="caption">
          <p class="caption-n">${s.n}</p>
          <h2 class="caption-title">${esc(s.title)}</h2>
          <p class="caption-body">${esc(s.body)}</p>
          ${s.cta ? `<a class="btn btn-primary" href="chapter.html">Open chapter 1</a>` : ""}
        </div>
      </div>
    </section>`,
      )
      .join("")}
  </div>
  <section class="after" id="latest">
    <div class="container after-grid">
      <div>
        <p class="eyebrow">Topics</p>
        <h2 class="section-title">${esc(site.topicsBlurb)}</h2>
        <ul class="topics">${topics}</ul>
      </div>
      <div>
        <p class="eyebrow">Latest</p>
        <div class="cards">${latest}</div>
      </div>
    </div>
    <footer class="foot container"><span>Learn Anything</span><span>Filament direction · prototype</span></footer>
  </section>
</main>`,
  });
}

export function chapterPage() {
  const toc = chapter.toc
    .map(
      (t) =>
        `<li><a href="#${t.id}" data-toc="${t.id}"><span class="toc-node" aria-hidden="true"></span>${esc(t.label)}</a></li>`,
    )
    .join("");
  return page({
    title: chapter.title,
    direction: "Filament",
    module: "chapter.js",
    body: `${header("chapter", true)}
<main class="chapter">
  <section class="ch-hero">
    <canvas class="ch-sky" data-ch-sky aria-hidden="true"></canvas>
    <div class="container ch-hero-inner">
      <p class="eyebrow"><a href="index.html">DSA in TypeScript</a> · Chapter ${chapter.number} of 16 · ${esc(chapter.section)}</p>
      <h1 class="ch-title" style="view-transition-name: chapter-title">${esc(chapter.title)}</h1>
      <p class="lede">${esc(chapter.description)}</p>
      <p class="ch-meta">${chapter.minutes} min read · unlocks Two Pointers and Stacks</p>
    </div>
  </section>
  <div class="container ch-layout">
    <aside class="toc" aria-label="On this page">
      <p class="eyebrow">On this page</p>
      <ol class="toc-list">${toc}</ol>
    </aside>
    <article class="prose">
      ${chapterBody.intro}
      <figure class="panel ignite">${arrayFigure}<figcaption>${esc(chapterBody.figureCaption)}</figcaption></figure>
      <aside class="note"><p class="note-title">${esc(chapterBody.keyInsight.title)}</p><p>${chapterBody.keyInsight.body}</p></aside>
      ${chapterBody.dynamic}
      <pre class="code"><code>${chapterBody.code}</code></pre>
      <aside class="note note-warn"><p class="note-title">${esc(chapterBody.watchOut.title)}</p><p>${chapterBody.watchOut.body}</p></aside>
      ${chapterBody.operations}
      ${chapterBody.hashMaps}
      ${chapterBody.tryIt}
      <div class="panel panel-viz">${vizMarkup({ ...viz, log: true })}</div>
      <a class="next" href="#"><span class="eyebrow">Next · Chapter ${chapter.next.number}</span><span class="next-title">${esc(chapter.next.title)}</span><span class="next-desc">${esc(chapter.next.description)}</span></a>
    </article>
  </div>
</main>`,
  });
}
