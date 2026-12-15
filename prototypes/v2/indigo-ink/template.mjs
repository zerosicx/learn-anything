import {
  arrayFigure,
  categories,
  chapter,
  chapterBody as b,
  formats,
  items,
  popularTags,
  series,
  site,
  tags,
  viz,
} from "../shared/content.mjs";
import { esc, page, vizMarkup } from "../shared/html.mjs";

const D = "Indigo ink";

// Topic glyphs drawn from the same parts as the diagrams: cells, strokes and one marigold fill.
const glyphs = {
  "software-engineering": `<svg viewBox="0 0 48 48" aria-hidden="true"><rect class="g-line" x="4" y="16" width="12" height="16"/><rect class="g-fill" x="18" y="16" width="12" height="16"/><rect class="g-line" x="32" y="16" width="12" height="16"/></svg>`,
  "food-and-nutrition": `<svg viewBox="0 0 48 48" aria-hidden="true"><path class="g-fill" d="M8 24h32a16 16 0 0 1-32 0z"/><path class="g-line" d="M8 24h32a16 16 0 0 1-32 0z"/><path class="g-line" d="M20 18c0-4 4-4 4-8M28 18c0-4 4-4 4-8"/></svg>`,
  "travel-and-plans": `<svg viewBox="0 0 48 48" aria-hidden="true"><path class="g-line" d="M8 38c8-2 4-14 16-14s8-12 16-14"/><circle class="g-fill" cx="8" cy="38" r="4"/><circle class="g-fill" cx="40" cy="10" r="4"/></svg>`,
};

const header = (current) => `<header class="top">
  <div class="container top-row">
    <a class="wordmark" href="home.html"><span class="mono-mark">la</span>Learn Anything</a>
    <nav class="nav" aria-label="Main">
      <a class="pill" href="browse.html"${current === "browse" ? ' aria-current="page"' : ""}>Browse</a>
      <a class="pill hide-sm" href="#">About</a>
      <button class="pill pill-line" type="button">Search <kbd class="hide-sm">⌘K</kbd></button>
      <button class="pill pill-line" type="button" data-theme-toggle aria-label="Toggle theme">◐</button>
    </nav>
  </div>
</header>`;

const footer = `<footer class="foot">
  <div class="container foot-row">
    <p>Made by Hannah, one explanation at a time.</p>
    <p class="foot-links"><a href="browse.html">Browse</a><a href="#">About</a><a href="#">GitHub</a></p>
  </div>
</footer>`;

const card = (
  item,
  wide = false,
) => `<li class="card${wide ? " card-wide" : ""}">
  <a href="${item.href ?? "#"}">
    <p class="stamp">${item.format}${item.chapters ? ` · ${item.chapters} chapters` : ""}</p>
    <h3 class="card-title">${esc(item.title)}</h3>
    <p class="card-desc">${esc(item.description)}</p>
    ${wide ? `<ol class="mini-chapters" aria-label="First chapters">${["Arrays & Hashing", "Two Pointers", "Stacks", "Binary Search", "Sliding Window", "Linked Lists"].map((t, i) => `<li><span>${i + 1}</span>${esc(t)}</li>`).join("")}<li class="more">and 10 more chapters</li></ol>` : ""}
    <p class="card-meta">${esc(item.category)} · <time datetime="${item.iso}">${item.date}</time></p>
  </a>
</li>`;

export function home() {
  const dsa = items.find((i) => i.chapters);
  const rest = items.filter((i) => !i.chapters);
  return page({
    title: "Home",
    direction: D,
    body: `${header("home")}
<main>
  <section class="container page hero">
    <h1 class="display">${esc(site.headline)}</h1>
    <div class="hero-grid">
      <div class="demo-card">
        <div class="demo-head"><h2>How does an array grow?</h2><a href="chapter.html">Full lesson</a></div>
        ${vizMarkup(viz)}
      </div>
      <div class="hero-copy">
        <p class="lede">${esc(site.intro)}</p>
        <div class="actions"><a class="btn btn-primary" href="browse.html">Browse everything</a><a class="btn" href="#">About the site</a></div>
        <div class="popular"><p class="label">Popular right now</p>
        <ul class="tags">${popularTags.map((t) => `<li><a class="tag" href="browse.html">${t}</a></li>`).join("")}</ul></div>
      </div>
    </div>
  </section>

  <section class="band" aria-labelledby="topics">
    <div class="container band-row">
      <div><h2 id="topics" class="section-title">Topics</h2><p class="muted">${esc(site.topicsBlurb)}</p></div>
      <ul class="topic-list">${categories.map((c) => `<li><a href="browse.html">${glyphs[c.slug]}<span>${esc(c.label)}</span><span class="topic-count">${c.count}</span></a></li>`).join("")}</ul>
    </div>
  </section>

  <section class="container section" aria-labelledby="latest">
    <div class="section-head"><h2 id="latest" class="section-title">Latest</h2><a class="btn" href="browse.html">See everything</a></div>
    <ul class="cards">${card(dsa, true)}${rest.map((i) => card(i)).join("")}</ul>
  </section>
</main>
${footer}`,
  });
}

export function browse() {
  const toggle = (label, count, on = false) =>
    `<li><a class="tag${on ? " is-on" : ""}${count === 0 ? " is-empty" : ""}" href="#">${esc(label)}${count === undefined ? "" : ` <span class="tag-count">${count}</span>`}</a></li>`;
  return page({
    title: "Browse",
    direction: D,
    body: `${header("browse")}
<main class="container page">
  <h1 class="page-title">Browse</h1>
  <p class="lede">${esc(site.browseIntro)}</p>
  <div class="browse">
    <aside class="filter-panel" aria-label="Filters">
      <section><h2 class="label">Topic</h2><ul class="tags">${categories.map((c, i) => toggle(c.label, c.count, i === 0)).join("")}</ul></section>
      <section><h2 class="label">Format</h2><ul class="tags">${formats.map((f) => toggle(f.label, f.count)).join("")}</ul></section>
      <section class="hide-mobile"><h2 class="label">Tags</h2><ul class="tags">${tags.map((t) => toggle(t)).join("")}</ul></section>
    </aside>
    <section aria-label="Results">
      <p class="results-meta">Showing 4 of 6 in <strong>Software Engineering</strong> <a href="#">Clear filters</a></p>
      <ul class="cards cards-browse">${items
        .filter((i) => i.category === "Software Engineering")
        .map((i) => card(i))
        .join("")}</ul>
    </section>
  </div>
</main>
${footer}`,
  });
}

export function chapterPage() {
  const callout = ({ title, body }, tone = "") =>
    `<aside class="callout ${tone}"><p class="callout-tab">${title}</p><p>${body}</p></aside>`;
  return page({
    title: chapter.title,
    direction: D,
    body: `${header("chapter")}
<main class="container page">
  <header class="chapter-head">
    <p class="crumb"><a href="#">${esc(series.title)}</a></p>
    <ol class="progress" aria-label="Chapter ${chapter.number} of ${series.chapterCount}">${Array.from({ length: series.chapterCount }, (_, i) => `<li class="${i === 0 ? "is-here" : ""}">${i + 1}</li>`).join("")}</ol>
    <h1 class="page-title">${esc(chapter.title)}</h1>
    <p class="lede">${esc(chapter.description)}</p>
    <p class="muted meta">Chapter ${chapter.number} of ${series.chapterCount} · ${chapter.section} · ${chapter.minutes} min read</p>
  </header>
  <div class="chapter">
    <article class="prose">
      ${b.intro}
      <figure class="figure">${arrayFigure}<figcaption>${esc(b.figureCaption)}</figcaption></figure>
      ${callout(b.keyInsight)}
      ${b.dynamic}
      <pre class="code"><code>${b.code}</code></pre>
      ${callout(b.watchOut, "warn")}
      ${b.operations}
      ${b.hashMaps}
      ${b.tryIt}
      <div class="demo-card">${vizMarkup(viz)}</div>
      <nav class="next" aria-label="Next chapter"><a href="#"><span class="label">Next up, chapter ${chapter.next.number}</span><span class="next-title">${esc(chapter.next.title)}</span><span class="muted">${esc(chapter.next.description)}</span></a></nav>
    </article>
    <nav class="toc" aria-label="On this page">
      <p class="label">On this page</p>
      <ol>${chapter.toc.map((t, i) => `<li><a href="#${t.id}"${i === 0 ? ' aria-current="true"' : ""}>${esc(t.label)}</a></li>`).join("")}</ol>
    </nav>
  </div>
</main>
${footer}`,
  });
}
