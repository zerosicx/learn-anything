import { esc } from "../../v2/shared/html.mjs";

export { esc };

const importMap = JSON.stringify({
  imports: {
    three: "../vendor/three/three.module.js",
    "three/addons/": "../vendor/three/addons/",
  },
});

// Classic scripts for GSAP and Lenis so they share one global instance;
// page modules import three through the import map.
export function page({
  title,
  direction,
  body,
  module,
  theme = "",
  gsap = true,
}) {
  return `<!doctype html>
<html lang="en-AU"${theme ? ` data-theme="${theme}"` : ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,">
<title>${esc(title)} · Learn Anything (${direction} prototype)</title>
<link rel="stylesheet" href="../shared/base.css">
<link rel="stylesheet" href="../vendor/lenis.css">
<link rel="stylesheet" href="style.css">
<script type="importmap">${importMap}</script>
${gsap ? `<script src="../vendor/gsap.min.js"></script>\n<script src="../vendor/ScrollTrigger.min.js"></script>\n` : ""}<script src="../vendor/lenis.min.js"></script>
${module ? `<script type="module" src="${module}"></script>` : ""}
</head>
<body>
${body}
</body>
</html>
`;
}
