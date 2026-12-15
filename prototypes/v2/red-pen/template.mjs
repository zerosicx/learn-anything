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

const D = "Red pen";

// A hand-drawn ring, used wherever the red pen marks something.
const ring = `<svg class="ring" viewBox="0 0 120 80" aria-hidden="true"><path d="M62 6C30 4 6 18 6 40c0 20 24 34 56 33 32-1 52-15 52-35C114 18 92 6 58 9"/></svg>`;

const header = (current) => `<header class="masthead">
  <div class="container masthead-row">
    <a class="wordmark" href="home.html">Learn Anything</a>
    <nav class="nav" aria-label="Main">
      <a href="browse.html"${current === "browse" ? ' aria-current="page"' : ""}>Browse</a>
      <a href="#">About</a>
      <button class="search" type="button">Search <kbd>⌘K</kbd></button>
      <button class="theme" type="button" data-theme-toggle>Theme</button>
    </nav>
  </div>
</header>`;

const footer = `<footer class="colophon">
  <div class="container colophon-row">
    <p>Written and built by Hannah. Set in Newsreader and Schibsted Grotesk.</p>
    <p><a href="browse.html">Browse</a> <a href="#">About</a> <a href="#">GitHub</a></p>
  </div>
</footer>`;

const entry = (item) => `<li class="entry">
  <a class="entry-link" href="${item.href ?? "#"}">
    <h3 class="entry-title">${esc(item.title)}</h3>
    <p class="entry-desc">${esc(item.description)}</p>
    <p class="entry-meta">${item.format}${item.chapters ? ` · ${item.chapters} chapters` : ""} · ${esc(item.category)} · <time datetime="${item.iso}">${item.date}</time></p>
  </a>
</li>`;

export function home() {
  const byCategory = categories.map((c) => ({
    ...c,
    items: items.filter((i) => i.category === c.label),
  }));
  return page({
    title: "Home",
    direction: D,
    body: `${header("home")}
<main>
  <section class="container page hero">
    <div class="hero-main">
      <h1 class="display">${esc(site.headline)}</h1>
      <p class="standfirst">${esc(site.intro)}</p>
      <p class="hero-links"><a class="pen-link" href="browse.html">Browse everything</a><a class="quiet-link" href="#">About the site</a></p>
    </div>
    <aside class="margin hero-margin">
      <p class="margin-label">Popular</p>
      <p>${popularTags.map((t) => `<a class="pen-link" href="browse.html">${t}</a>`).join(", ")}</p>
      <p class="margin-label">Last updated</p>
      <p>16 March 2026</p>
    </aside>
  </section>

  <section class="container fig-row" aria-labelledby="fig1">
    <figure class="fig-main">
      ${vizMarkup(viz)}
    </figure>
    <figcaption class="margin" id="fig1"><span class="fig-num">Fig. 1</span> How does an array grow? Push past the capacity and the whole block is copied somewhere bigger. <a class="pen-link" href="chapter.html">Read the full lesson</a></figcaption>
  </section>

  <section class="container contents" aria-labelledby="contents-heading">
    <div class="contents-head">
      <h2 id="contents-heading" class="section-title">Contents</h2>
      <p class="margin-text">${esc(site.topicsBlurb)}</p>
    </div>
    ${byCategory
      .map(
        (c) => `<section class="topic" aria-labelledby="t-${c.slug}">
      <h3 class="topic-title" id="t-${c.slug}">${esc(c.label)} <span class="count">${c.count}</span></h3>
      <ul class="entries">${c.items.map(entry).join("")}</ul>
    </section>`,
      )
      .join("")}
  </section>
</main>
${footer}`,
  });
}

export function browse() {
  return page({
    title: "Browse",
    direction: D,
    body: `${header("browse")}
<main class="container page">
  <h1 class="page-title">Browse</h1>
  <p class="standfirst">${esc(site.browseIntro)}</p>
  <div class="browse">
    <aside class="filters" aria-label="Filters">
      <details class="filters-toggle"><summary>Filters</summary></details>
      <div class="filter-groups">
        <section><h2 class="margin-label">Topic</h2><ul>${categories.map((c, i) => `<li><a class="filter${i === 0 ? " is-on" : ""}" href="#">${esc(c.label)} <span class="count">${c.count}</span></a></li>`).join("")}</ul></section>
        <section><h2 class="margin-label">Format</h2><ul>${formats.map((f) => `<li><a class="filter${f.count === 0 ? " is-empty" : ""}" href="#">${f.label} <span class="count">${f.count}</span></a></li>`).join("")}</ul></section>
        <section><h2 class="margin-label">Tags</h2><p class="tag-run">${tags.map((t) => `<a class="filter" href="#">${t}</a>`).join(", ")}</p></section>
      </div>
    </aside>
    <section class="results" aria-label="Results">
      <p class="results-meta">4 of 6 entries in <strong>Software Engineering</strong> <a class="pen-link" href="#">Clear</a></p>
      <ul class="entries">${items
        .filter((i) => i.category === "Software Engineering")
        .map(entry)
        .join("")}</ul>
    </section>
  </div>
</main>
${footer}`,
  });
}

export function chapterPage() {
  const note = (n, { title, body }) =>
    `<aside class="note"><span class="note-num">${n}</span><strong>${title}.</strong> ${body}</aside>`;
  const row = (main, margin = "") =>
    `<div class="row"><div class="row-main">${main}</div>${margin ? `<div class="row-margin">${margin}</div>` : ""}</div>`;
  return page({
    title: chapter.title,
    direction: D,
    body: `${header("chapter")}
<main class="container page">
  <header class="chapter-head">
    <div>
      <p class="kicker"><a href="#">${esc(series.title)}</a>, chapter ${chapter.number} of ${series.chapterCount}</p>
      <h1 class="page-title">${esc(chapter.title)}</h1>
      <p class="standfirst">${esc(chapter.description)}</p>
      <p class="chapter-meta">${chapter.minutes} min read · ${chapter.section}</p>
    </div>
    <nav class="toc margin" aria-label="On this page">
      <p class="margin-label">On this page</p>
      <ol>${chapter.toc.map((t, i) => `<li><a href="#${t.id}"${i === 0 ? ' aria-current="true"' : ""}>${esc(t.label)}</a></li>`).join("")}</ol>
    </nav>
  </header>
  <article class="article">
    ${row(b.intro, note(1, b.keyInsight))}
    ${row(`<figure class="diagram-fig"><div class="diagram-wrap">${arrayFigure}${ring}</div></figure>`, `<p class="margin caption"><span class="fig-num">Fig. 1</span> ${esc(b.figureCaption)}</p>`)}
    ${row(b.dynamic, note(2, b.watchOut))}
    ${row(`<pre class="code"><code>${b.code}</code></pre>`)}
    ${row(b.operations)}
    ${row(b.hashMaps)}
    ${row(`${b.tryIt}<figure class="viz-fig">${vizMarkup(viz)}</figure>`, `<p class="margin caption"><span class="fig-num">Fig. 2</span> Capacity doubles from 8 to 16 on the ninth push. Count how many cells had to be copied.</p>`)}
  </article>
  <nav class="next" aria-label="Next chapter">
    <a href="#"><span class="margin-label">Next, chapter ${chapter.next.number}</span><span class="next-title">${esc(chapter.next.title)}</span><span class="next-desc">${esc(chapter.next.description)}</span></a>
  </nav>
</main>
${footer}`,
  });
}
