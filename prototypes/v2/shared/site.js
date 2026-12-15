// Theme: ?theme=dark|light forces a scheme (used for screenshots); the toggle flips it.
(function theme() {
  const root = document.documentElement;
  const forced = new URLSearchParams(location.search).get("theme");
  if (forced) root.dataset.theme = forced;
  document.addEventListener("click", (event) => {
    const toggle = event.target.closest("[data-theme-toggle]");
    if (!toggle) return;
    const dark =
      root.dataset.theme === "dark" ||
      (!root.dataset.theme &&
        matchMedia("(prefers-color-scheme: dark)").matches);
    root.dataset.theme = dark ? "light" : "dark";
  });
})();

// Dynamic array visualiser: same model as src/widgets/dsa/dynamic-array-model.ts.
(function visualisers() {
  const INITIAL = [4, 8, 15, 16, 23];
  const capacityFor = (n) => {
    let c = 1;
    while (c < n) c *= 2;
    return c;
  };
  const initial = () => ({
    values: [...INITIAL],
    capacity: capacityFor(INITIAL.length),
    highlight: null,
    resized: false,
    log: [],
  });

  for (const root of document.querySelectorAll("[data-viz]")) {
    let model = initial();
    const input = root.querySelector("[data-viz-input]");
    const cells = root.querySelector("[data-viz-cells]");
    const status = root.querySelector("[data-viz-status]");
    const log = root.querySelector("[data-viz-log]");

    const render = () => {
      cells.innerHTML = "";
      for (let i = 0; i < model.capacity; i++) {
        const cell = document.createElement("div");
        const filled = i < model.values.length;
        cell.className =
          "viz-cell" +
          (filled ? "" : " is-empty") +
          (i === model.highlight ? " is-new" : "");
        cell.innerHTML = filled
          ? `<span class="viz-value">${model.values[i]}</span><span class="viz-index">${i}</span>`
          : `<span class="viz-value"></span><span class="viz-index">${i}</span>`;
        cells.append(cell);
      }
      status.textContent =
        `Length ${model.values.length} · capacity ${model.capacity}` +
        (model.resized ? " · array doubled to fit" : "");
      if (log) {
        log.innerHTML = model.log
          .slice(-3)
          .map((line) => `<li>${line}</li>`)
          .join("");
      }
    };

    const push = () => {
      const parsed = Number.parseInt(input.value, 10);
      const value = Math.max(
        0,
        Math.min(99, Number.isNaN(parsed) ? 0 : parsed),
      );
      const full = model.values.length >= model.capacity;
      const values = [...model.values, value];
      model = {
        values,
        capacity: full ? model.capacity * 2 : model.capacity,
        highlight: values.length - 1,
        resized: full,
        log: [
          ...model.log,
          `push(${value}) → length ${values.length}${full ? ", copied to a new block" : ""}`,
        ],
      };
      input.value = String(Math.min(value + 1, 99));
      render();
    };
    const pop = () => {
      if (model.values.length === 0) return;
      const removed = model.values.at(-1);
      model = {
        ...model,
        values: model.values.slice(0, -1),
        highlight: null,
        resized: false,
        log: [...model.log, `pop() → removed ${removed}`],
      };
      render();
    };
    const reset = () => {
      model = initial();
      input.value = "16";
      render();
    };

    root.querySelector("[data-viz-push]").addEventListener("click", push);
    root.querySelector("[data-viz-pop]").addEventListener("click", pop);
    root.querySelector("[data-viz-reset]").addEventListener("click", reset);
    render();
  }
})();
