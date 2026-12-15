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
import { page, esc } from "../shared/page.mjs";

const header = (current) => `<header class="bar">
  <div class="bar-inner">
    <a class="mark" href="index.html"><span class="mark-cube" aria-hidden="true"></span>Learn Anything</a>
    <nav class="nav" aria-label="Main">
      <a href="index.html"${current === "home" ? ' aria-current="page"' : ""}>Home</a>
      <a href="chapter.html"${current === "chapter" ? ' aria-current="page"' : ""}>DSA series</a>
      <button class="theme" type="button" data-theme-toggle aria-label="Switch colour theme"><span aria-hidden="true"></span></button>
    </nav>
  </div>
</header>`;

const steps = [
  {
    n: "01",
    label: "Array",
    title: "A row of boxes, side by side.",
    body: "Every value sits at a fixed offset from the start, so jumping to index 9 is one sum, not a search.",
  },
  {
    n: "02",
    label: "Hash map",
    title: "Every key knows its bucket.",
    body: "Run the key through a hash function and you know exactly where to look. When two keys land together, they share the bucket.",
  },
  {
    n: "03",
    label: "Tree",
    title: "A choice at every level.",
    body: "Go left or right and half of what is left disappears. Sixteen values, four decisions.",
  },
  {
    n: "04",
    label: "The series",
    title: "Sixteen chapters, built one block at a time.",
    body: "Each chapter starts from first principles and ends with something you can poke. Hover a block to see where it goes.",
    cta: true,
  },
];

export function landing() {
  const latest = items
    .slice(0, 4)
    .map(
      (item) => `<a class="card" href="${item.href ?? "#"}">
      <span class="card-meta"><span>${esc(item.format)}</span><span>${esc(item.date)}</span></span>
      <span class="card-title">${esc(item.title)}</span>
      <span class="card-desc">${esc(item.description)}</span>
    </a>`,
    )
    .join("");
  const topics = categories
    .map(
      (c) =>
        `<li class="topic"><span class="topic-count">${String(c.count).padStart(2, "0")}</span><span class="topic-label">${esc(c.label)}</span></li>`,
    )
    .join("");

  return page({
    title: "Home",
    direction: "Studio",
    module: "landing.js",
    body: `${header("home")}
<canvas class="stage" data-stage aria-hidden="true"></canvas>
<div class="chip-tip" data-tip hidden></div>
<main>
  <section class="hero" data-step="0">
    <div class="container hero-inner">
      <p class="eyebrow">Free lessons by Hannah</p>
      <h1 class="display">${esc(site.headline)}</h1>
      <p class="lede">${esc(site.intro)}</p>
      <div class="actions">
        <a class="btn btn-primary" href="chapter.html">Start with arrays</a>
        <a class="btn" href="#latest">See what is new</a>
      </div>
      <p class="scroll-hint" aria-hidden="true"><span></span>Scroll to build</p>
    </div>
  </section>
  <div class="story" data-story>
    ${steps
      .map(
        (s, i) => `<section class="step" data-step="${i + 1}">
      <div class="container">
        <div class="caption">
          <p class="caption-n"><span>${s.n}</span>${esc(s.label)}</p>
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
    <div class="container">
      <div class="after-grid">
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
    </div>
    <footer class="foot container"><span>Learn Anything</span><span>Studio direction · prototype</span></footer>
  </section>
</main>`,
  });
}

export function chapterPage() {
  const toc = chapter.toc
    .map((t) => `<li><a href="#${t.id}">${esc(t.label)}</a></li>`)
    .join("");
  return page({
    title: chapter.title,
    direction: "Studio",
    module: "chapter.js",
    body: `${header("chapter")}
<main class="chapter">
  <section class="ch-hero">
    <canvas class="ch-stage" data-ch-stage aria-hidden="true"></canvas>
    <div class="container ch-hero-inner">
      <p class="eyebrow"><a href="index.html">DSA in TypeScript</a> · Chapter ${chapter.number} of 16 · ${esc(chapter.section)}</p>
      <h1 class="ch-title" style="view-transition-name: chapter-title">${esc(chapter.title)}</h1>
      <p class="lede">${esc(chapter.description)}</p>
      <p class="ch-meta">${chapter.minutes} min read</p>
    </div>
  </section>
  <div class="container ch-layout">
    <aside class="toc" aria-label="On this page">
      <p class="eyebrow">On this page</p>
      <ol>${toc}</ol>
    </aside>
    <article class="prose">
      ${chapterBody.intro}
      <figure class="plinth reveal">${arrayFigure}<figcaption>${esc(chapterBody.figureCaption)}</figcaption></figure>
      <aside class="note reveal"><p class="note-title">${esc(chapterBody.keyInsight.title)}</p><p>${chapterBody.keyInsight.body}</p></aside>
      ${chapterBody.dynamic}
      <pre class="code reveal"><code>${chapterBody.code}</code></pre>
      <aside class="note note-warn reveal"><p class="note-title">${esc(chapterBody.watchOut.title)}</p><p>${chapterBody.watchOut.body}</p></aside>
      ${chapterBody.operations}
      ${chapterBody.hashMaps}
      ${chapterBody.tryIt}
      <div class="plinth plinth-viz reveal">${vizMarkup({ ...viz, log: true })}</div>
      <a class="next" href="#"><span class="eyebrow">Next · Chapter ${chapter.next.number}</span><span class="next-title">${esc(chapter.next.title)}</span><span class="next-desc">${esc(chapter.next.description)}</span></a>
    </article>
  </div>
</main>`,
  });
}
