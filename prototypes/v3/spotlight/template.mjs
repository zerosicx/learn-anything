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

export const VALUES = [
  3, 8, 12, 15, 19, 23, 27, 31, 42, 47, 53, 58, 64, 71, 79, 86,
];
export const TARGET = 42;

const header = (current) => `<header class="bar">
  <div class="bar-inner">
    <a class="mark" href="index.html"><span class="mark-lamp" aria-hidden="true"></span>Learn Anything</a>
    <nav class="nav" aria-label="Main">
      <a href="index.html"${current === "home" ? ' aria-current="page"' : ""}>Home</a>
      <a href="chapter.html"${current === "chapter" ? ' aria-current="page"' : ""}>DSA series</a>
      <button class="theme" type="button" data-theme-toggle aria-label="Switch colour theme"><span aria-hidden="true"></span></button>
    </nav>
  </div>
</header>`;

const steps = [
  {
    title: "Find 42 in sixteen sorted cards.",
    body: "You could turn them over one by one. Or you could look in the middle.",
  },
  {
    title: "The middle card is 31.",
    body: "31 is smaller than 42, so 42 can only be on the right. Half the cards are out.",
  },
  {
    title: "Now the middle is 58.",
    body: "Too big. Everything from 58 onwards goes dark.",
  },
  {
    title: "47. Close, still too big.",
    body: "Only one card is left in the light.",
  },
  {
    title: "Found it in four looks.",
    body: "Sixteen cards, four looks. A million cards would take twenty. That is binary search, and you just ran it by scrolling.",
  },
];

export function landing() {
  const cards = VALUES.map(
    (v, i) => `<div class="card" data-card="${i}" style="--i:${i}">
      <div class="card-face card-front"><span class="card-value">${v}</span><span class="card-index">${i}</span></div>
      <div class="card-face card-back" data-back></div>
    </div>`,
  ).join("");
  const latest = items
    .slice(0, 4)
    .map(
      (item) => `<a class="tile lit" href="${item.href ?? "#"}">
      <span class="tile-meta">${esc(item.format)} · ${esc(item.date)}</span>
      <span class="tile-title">${esc(item.title)}</span>
      <span class="tile-desc">${esc(item.description)}</span>
    </a>`,
    )
    .join("");
  const topics = categories
    .map(
      (c) =>
        `<li class="lit"><span class="topic-count">${c.count}</span><span>${esc(c.label)}</span></li>`,
    )
    .join("");

  return page({
    title: "Home",
    direction: "Spotlight",
    module: "landing.js",
    gsap: false,
    body: `${header("home")}
<main>
  <section class="hero">
    <div class="container">
      <p class="eyebrow">Free lessons by Hannah</p>
      <h1 class="display">${esc(site.headline)}</h1>
      <div class="hero-row">
        <p class="lede">${esc(site.intro)}</p>
        <div class="actions">
          <a class="btn btn-primary" href="chapter.html">Start with arrays</a>
          <a class="btn" href="#latest">See what is new</a>
        </div>
      </div>
    </div>
  </section>
  <section class="theatre" data-theatre>
    <div class="stage" data-stage data-step="0">
      <div class="stage-copy container">
        <div class="trace" aria-hidden="true">
          <span class="chip">target <b>${TARGET}</b></span>
          <span class="chip" data-var="lo">lo <b>0</b></span>
          <span class="chip chip-mid" data-var="mid">mid <b>-</b></span>
          <span class="chip" data-var="hi">hi <b>15</b></span>
          <span class="chip chip-looks" data-var="looks">looks <b>0</b></span>
        </div>
        <div class="captions" aria-live="polite">
          ${steps
            .map(
              (s, i) => `<div class="caption" data-caption="${i}">
            <p class="caption-n">Step ${i} of ${steps.length - 1}</p>
            <h2 class="caption-title">${esc(s.title)}</h2>
            <p class="caption-body">${esc(s.body)}</p>
          </div>`,
            )
            .join("")}
        </div>
      </div>
      <div class="table-wrap" data-table-wrap>
        <div class="table" data-table><div class="spot" aria-hidden="true"></div>${cards}</div>
      </div>
      <div class="finale container" data-finale>
        <a class="series-card lit" href="chapter.html">
          <span class="eyebrow">Data Structures &amp; Algorithms · 16 chapters</span>
          <span class="series-title" style="view-transition-name: chapter-title">Arrays &amp; Hashing</span>
          <span class="series-desc">Chapter 1. Where binary search, and everything else, starts.</span>
        </a>
      </div>
      <p class="scroll-cue" aria-hidden="true">Scroll to search</p>
    </div>
  </section>
  <section class="after" id="latest">
    <div class="container after-grid">
      <div class="rise">
        <p class="eyebrow">Topics</p>
        <h2 class="section-title">${esc(site.topicsBlurb)}</h2>
        <ul class="topics">${topics}</ul>
      </div>
      <div class="rise">
        <p class="eyebrow">Latest</p>
        <div class="tiles">${latest}</div>
      </div>
    </div>
    <footer class="foot container"><span>Learn Anything</span><span>Spotlight direction · prototype</span></footer>
  </section>
</main>`,
  });
}

export function chapterPage() {
  const toc = chapter.toc
    .map(
      (t) =>
        `<li><a href="#${t.id}" data-toc="${t.id}">${esc(t.label)}</a></li>`,
    )
    .join("");
  return page({
    title: chapter.title,
    direction: "Spotlight",
    module: "chapter.js",
    gsap: false,
    body: `${header("chapter")}
<main class="chapter">
  <section class="ch-hero container lit">
    <p class="eyebrow"><a href="index.html">DSA in TypeScript</a> · Chapter ${chapter.number} of 16 · ${esc(chapter.section)}</p>
    <h1 class="ch-title" style="view-transition-name: chapter-title">${esc(chapter.title)}</h1>
    <p class="lede">${esc(chapter.description)}</p>
    <p class="ch-meta">${chapter.minutes} min read</p>
  </section>
  <div class="container ch-layout">
    <aside class="toc" aria-label="On this page">
      <p class="eyebrow">On this page</p>
      <ol class="toc-list"><span class="toc-pill" data-toc-pill aria-hidden="true"></span>${toc}</ol>
    </aside>
    <article class="prose">
      ${chapterBody.intro}
      <figure class="panel lit rise">${arrayFigure}<figcaption>${esc(chapterBody.figureCaption)}</figcaption></figure>
      <aside class="note lit rise"><p class="note-title">${esc(chapterBody.keyInsight.title)}</p><p>${chapterBody.keyInsight.body}</p></aside>
      ${chapterBody.dynamic}
      <pre class="code rise"><code>${chapterBody.code}</code></pre>
      <aside class="note note-warn lit rise"><p class="note-title">${esc(chapterBody.watchOut.title)}</p><p>${chapterBody.watchOut.body}</p></aside>
      ${chapterBody.operations}
      ${chapterBody.hashMaps}
      ${chapterBody.tryIt}
      <div class="panel panel-viz lit rise">${vizMarkup({ ...viz, log: true })}</div>
      <a class="next lit" href="#"><span class="eyebrow">Next · Chapter ${chapter.next.number}</span><span class="next-title">${esc(chapter.next.title)}</span><span class="next-desc">${esc(chapter.next.description)}</span></a>
    </article>
  </div>
</main>`,
  });
}
