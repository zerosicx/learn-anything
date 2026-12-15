export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

export function page({ title, direction, body }) {
  return `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · Learn Anything (${direction} prototype)</title>
<link rel="stylesheet" href="../shared/base.css">
<link rel="stylesheet" href="style.css">
<script src="../shared/site.js" defer></script>
</head>
<body>
${body}
</body>
</html>
`;
}

export function vizMarkup({
  title,
  description,
  log = false,
  pushLabel = "Push",
  popLabel = "Pop",
  resetLabel = "Reset",
}) {
  return `<div class="viz" data-viz>
  <div class="viz-head">
    <h3 class="viz-title">${esc(title)}</h3>
    <p class="viz-desc">${esc(description)}</p>
  </div>
  <div class="viz-controls">
    <label class="sr-only" for="viz-value">Value to push</label>
    <input id="viz-value" class="viz-input" data-viz-input type="number" inputmode="numeric" min="0" max="99" value="16">
    <button class="viz-btn viz-btn-primary" data-viz-push type="button">${pushLabel}</button>
    <button class="viz-btn" data-viz-pop type="button">${popLabel}</button>
    <button class="viz-btn viz-btn-quiet" data-viz-reset type="button">${resetLabel}</button>
  </div>
  <div class="viz-cells" data-viz-cells aria-live="polite"></div>
  ${log ? `<ol class="viz-log" data-viz-log aria-label="Operation log"></ol>` : ""}
  <p class="viz-status" data-viz-status></p>
</div>`;
}
