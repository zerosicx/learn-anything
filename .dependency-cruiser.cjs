/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      comment: "Circular dependencies make modules impossible to reason about.",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    {
      name: "no-orphans",
      comment:
        "Orphans are usually dead code. Infra files wired up by later packages are allowed to be orphans for now (severity warn).",
      severity: "warn",
      from: {
        orphan: true,
        pathNot: [
          "\\.d\\.ts$",
          "(^|/)tsconfig\\.json$",
          "\\.(config|setup)\\.(js|ts|mjs|cjs)$",
          // Sanctioned escape-hatch infra, wired up by later packages.
          "^src/lib/logger\\.ts$",
          "^src/lib/effects/use-sanctioned-effect\\.ts$",
          "^src/components/content/RawHtml\\.tsx$",
        ],
      },
      to: {},
    },
    {
      name: "src-not-to-app",
      comment:
        "src/ is the reusable layer; app/ composes it. src/ must never import from app/.",
      severity: "error",
      from: { path: "^src/" },
      to: { path: "^app/" },
    },
    {
      name: "widgets-not-content-internals",
      comment:
        "Widgets must go through the content public seam (src/content/index), never its internals.",
      severity: "error",
      from: { path: "^src/widgets/" },
      to: { path: "^src/content/(?!index)" },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    exclude: { path: "node_modules|\\.next|^out/|tests/fixtures" },
    tsConfig: { fileName: "tsconfig.json" },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default"],
      extensions: [".js", ".jsx", ".ts", ".tsx"],
    },
  },
};
