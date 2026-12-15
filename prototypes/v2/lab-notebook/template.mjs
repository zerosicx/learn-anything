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

const D = "Lab notebook";

const dsaChapters = [
  "Arrays & Hashing",
  "Two Pointers",
  "Stacks",
  "Binary Search",
  "Sliding Window",
  "Linked Lists",
  "Trees",
  "Tries",
  "Heap / Priority Queue",
  "Backtracking",
  "Graphs",
  "Dynamic Programming",
  "Greedy",
  "Intervals",
  "Math & Geometry",
  "Bit Manipulation",
];
const pad = (n) => String(n).padStart(2, "0");

const header = (current) => `<header class="bar">
  <div class="container bar-row">
    <a class="wordmark" href="home.html"><span class="mark">la</span>Learn Anything</a>
    <nav class="nav" aria-label="Main">
      <a href="browse.html"${current === "browse" ? ' aria-current="page"' : ""}>Browse</a>
      <a class="hide-sm" href="#">About</a>
      <button class="search" type="button"><span class="hide-sm">Search</span><kbd>/</kbd></button>
      <button class="theme" type="button" data-theme-toggle aria-label="Toggle theme"><span class="theme-dot"></span></button>
    </nav>
  </div>
</header>`;

const footer = `<footer class="foot">
  <div class="container foot-row">
    <p>Learn Anything. Notes kept by Hannah, published as they are finished.</p>
    <p class="foot-links"><a href="browse.html">Browse</a><a href="#">About</a><a href="#">GitHub</a></p>
  </div>
</footer>`;

const row = (item) => `<tr>
  <td class="mono cell-date"><time datetime="${item.iso}">${item.iso}</time></td>
  <td><a class="row-title" href="${item.href ?? "#"}">${esc(item.title)}</a><p class="row-desc">${esc(item.description)}</p></td>
  <td class="mono">${item.format.toLowerCase()}${item.chapters ? ` ×${item.chapters}` : ""}</td>
  <td class="mono">${item.categoryShort.toLowerCase()}</td>
</tr>`;

const register = (list) => `<table class="register">
  <thead><tr><th>Date</th><th>Entry</th><th>Format</th><th>Topic</th></tr></thead>
  <tbody>${list.map(row).join("")}</tbody>
</table>`;

export function home() {
  return page({
    title: "Home",
    direction: D,
    body: `${header("home")}
<main>
  <section class="container page hero">
    <div class="hero-text">
      <h1 class="display">${esc(site.headline)}</h1>
      <p class="lede">${esc(site.intro)}</p>
      <div class="actions"><a class="btn btn-ink" href="browse.html">Browse everything</a><a class="btn" href="#">About the site</a></div>
    </div>
    <aside class="hero-side">
      <p class="label mono">popular</p>
      <ul class="chips">${popularTags.map((t) => `<li><a class="chip" href="browse.html">${t}</a></li>`).join("")}</ul>
      <p class="label mono">topics</p>
      <ul class="topics">${categories.map((c) => `<li><a href="browse.html"><span>${esc(c.label)}</span><span class="mono">${pad(c.count)}</span></a></li>`).join("")}</ul>
    </aside>
  </section>

  <section class="container bench" aria-labelledby="bench-title">
    <div class="bench-head">
      <h2 id="bench-title" class="mono">bench / how does an array grow?</h2>
      <a class="mono" href="chapter.html">open chapter ${pad(1)}</a>
    </div>
    ${vizMarkup({ ...viz, log: true })}
  </section>

  <section class="container section" aria-labelledby="latest">
    <div class="section-head"><h2 id="latest" class="section-title">Latest entries</h2><a class="btn" href="browse.html">See everything</a></div>
    ${register(items)}
  </section>
</main>
${footer}`,
  });
}

export function browse() {
  const chip = (label, count, on = false) =>
    `<li><a class="chip${on ? " is-on" : ""}${count === 0 ? " is-empty" : ""}" href="#">${esc(label)}${count === undefined ? "" : ` <span class="mono">${count}</span>`}</a></li>`;
  return page({
    title: "Browse",
    direction: D,
    body: `${header("browse")}
<main class="container page">
  <h1 class="page-title">Browse</h1>
  <p class="lede">${esc(site.browseIntro)}</p>
  <div class="filters" role="group" aria-label="Filters">
    <div class="filter-row"><p class="label mono">topic</p><ul class="chips">${categories.map((c, i) => chip(c.label, c.count, i === 0)).join("")}</ul></div>
    <div class="filter-row"><p class="label mono">format</p><ul class="chips">${formats.map((f) => chip(f.label, f.count)).join("")}</ul></div>
    <div class="filter-row"><p class="label mono">tag</p><ul class="chips">${tags.map((t) => chip(t)).join("")}</ul></div>
  </div>
  <p class="results-meta mono">4 / 6 entries · topic = software engineering <a href="#">clear</a></p>
  ${register(items.filter((i) => i.category === "Software Engineering"))}
</main>
${footer}`,
  });
}

export function chapterPage() {
  const callout = ({ title, body }, tone = "") =>
    `<aside class="callout ${tone}"><p class="mono callout-title">${title}</p><p class="casual">${body}</p></aside>`;
  return page({
    title: chapter.title,
    direction: D,
    body: `${header("chapter")}
<main class="container page chapter">
  <nav class="rail" aria-label="${esc(series.title)}">
    <p class="label mono">${esc(series.short)}</p>
    <ol>${dsaChapters
      .slice(0, 8)
      .map(
        (t, i) =>
          `<li><a href="#"${i === 0 ? ' aria-current="page"' : ""}><span class="mono">${pad(i + 1)}</span>${esc(t)}</a></li>`,
      )
      .join("")}<li class="more mono">+ 8 more</li></ol>
    <p class="label mono">on this page</p>
    <ol class="toc">${chapter.toc.map((t) => `<li><a href="#${t.id}">${esc(t.label)}</a></li>`).join("")}</ol>
  </nav>
  <article class="prose">
    <header class="chapter-head">
      <p class="mono chapter-num">chapter ${pad(chapter.number)} / ${series.chapterCount} · ${chapter.section.toLowerCase()} · ${chapter.minutes} min</p>
      <h1 class="page-title">${esc(chapter.title)}</h1>
      <p class="lede">${esc(chapter.description)}</p>
    </header>
    ${b.intro}
    <figure class="figure"><div class="figure-body">${arrayFigure}</div><figcaption class="mono">fig 1 · ${esc(b.figureCaption)}</figcaption></figure>
    ${callout(b.keyInsight)}
    ${b.dynamic}
    <pre class="code"><code>${b.code}</code></pre>
    ${callout(b.watchOut, "warn")}
    ${b.operations}
    ${b.hashMaps}
    ${b.tryIt}
    ${vizMarkup({ ...viz, log: true })}
    <nav class="next" aria-label="Next chapter"><a href="#"><span class="mono">next · chapter ${pad(chapter.next.number)}</span><span class="next-title">${esc(chapter.next.title)}</span><span class="next-desc">${esc(chapter.next.description)}</span></a></nav>
  </article>
</main>
${footer}`,
  });
}
