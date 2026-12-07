import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import importX from "eslint-plugin-import-x";
import eslintComments from "@eslint-community/eslint-plugin-eslint-comments";
import globals from "globals";

const EFFECT_DOC = "src/lib/effects/use-sanctioned-effect.ts";

// Smells banned in every linted file. Kept here so the widget/canvas override
// can re-use the list minus the visual-only entries.
const RESTRICTED_SYNTAX_BASE = [
  {
    selector: "CallExpression[callee.name='useEffect']",
    message: `Effects are banned. Derive state during render or use an event handler. If you truly must sync with an external system, use the sanctioned hook in ${EFFECT_DOC}.`,
  },
  {
    selector: "CallExpression[callee.name='useLayoutEffect']",
    message: `useLayoutEffect is banned. Use the sanctioned hook in ${EFFECT_DOC} if an effect is genuinely required.`,
  },
  {
    selector: "CallExpression[callee.name=/^(reaction|autorun)$/]",
    message: "MobX reaction/autorun is banned; this project does not use MobX.",
  },
  {
    selector: "MemberExpression[object.name='mobx']",
    message: "MobX is banned; this project does not use MobX.",
  },
  {
    selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
    message:
      "dangerouslySetInnerHTML is banned. Use the sanctioned src/components/content/RawHtml.tsx with trusted, sanitised HTML.",
  },
];

// Visual-only smells: allowed inside SVG/widget canvases via the override below.
const RESTRICTED_SYNTAX_VISUAL = [
  {
    selector: "JSXAttribute[name.name='style']",
    message:
      "Inline style is banned. Use Tailwind utilities / design tokens instead.",
  },
  {
    selector: "Literal[value=/#[0-9a-fA-F]{3,6}/]",
    message:
      "Raw hex colours are banned in TSX. Use design tokens (see app/globals.css).",
  },
];

const RESTRICTED_SYNTAX = [
  ...RESTRICTED_SYNTAX_BASE,
  ...RESTRICTED_SYNTAX_VISUAL,
];

const NO_RESTRICTED_IMPORTS = [
  "error",
  {
    paths: [
      {
        name: "react",
        importNames: ["useEffect", "useLayoutEffect"],
        message: `Effects are banned. Use the sanctioned hook in ${EFFECT_DOC} if an effect is genuinely required.`,
      },
      {
        name: "mobx",
        message: "MobX is banned; this project does not use MobX.",
      },
    ],
    patterns: [
      {
        group: [
          "**/index",
          "**/index.js",
          "**/index.ts",
          "**/index.tsx",
          "**/index.mjs",
        ],
        message:
          "No barrel imports — import by explicit path. Only @/content and @/widgets/registry are sanctioned barrels; import them by their directory/file path (never a trailing /index).",
      },
    ],
  },
];

// ---- Local rules: house-style smells ESLint has no built-in for -----------
// Em dashes and arbitrary / off-scale Tailwind spacing are the two AI-writing
// tells Hannah flagged. They live as a tiny inline plugin so a violation can be
// disabled with a reason (unlike a standalone script) and runs under `pnpm lint`.

const EM_DASH = "\u2014";

const SPACING_SCALE = new Set([
  "0",
  "0.5",
  "1",
  "1.5",
  "2",
  "3",
  "4",
  "6",
  "8",
  "12",
  "16",
  "20",
  "24",
  "px",
  "auto",
]);
const SPACING_SCALE_LABEL = "0, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 12, 16, 20, 24, px";

// Padding / margin / gap / space utilities are restricted to the scale above.
const SPACING_UTILITY =
  /^-?(p[xytrbles]?|m[xytrbles]?|gap(?:-[xy])?|space-[xy])-(.+)$/;
// Sizing / inset utilities: only their arbitrary ([..]) values are banned.
const SIZING_UTILITY =
  /^-?(w|h|size|min-w|max-w|min-h|max-h|inset(?:-[xy])?|top|right|bottom|left|start|end|basis)-(.+)$/;
const CLASS_HELPERS = new Set([
  "cn",
  "clsx",
  "cva",
  "tv",
  "twMerge",
  "twJoin",
  "classNames",
  "cx",
]);

// Strip `!` and any variant prefixes (`sm:`, `hover:`, arbitrary `[&_svg]:`)
// to get the bare utility, ignoring colons inside `[...]`.
function utilityCore(token) {
  const t = token.startsWith("!") ? token.slice(1) : token;
  let depth = 0;
  let lastColon = -1;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === "[") depth++;
    else if (c === "]") depth = Math.max(0, depth - 1);
    else if (c === ":" && depth === 0) lastColon = i;
  }
  return lastColon >= 0 ? t.slice(lastColon + 1) : t;
}

// A string literal / template chunk is only treated as a class list when it is
// a className/class attribute value or an argument to a class-combining helper.
function isClassContext(node) {
  let cur = node.parent;
  let depth = 0;
  while (cur && depth < 15) {
    if (
      cur.type === "JSXAttribute" &&
      cur.name &&
      (cur.name.name === "className" || cur.name.name === "class")
    ) {
      return true;
    }
    if (cur.type === "CallExpression") {
      const callee = cur.callee;
      const name =
        callee.type === "Identifier"
          ? callee.name
          : callee.type === "MemberExpression" &&
              callee.property.type === "Identifier"
            ? callee.property.name
            : null;
      if (name && CLASS_HELPERS.has(name)) return true;
    }
    cur = cur.parent;
    depth++;
  }
  return false;
}

const localPlugin = {
  rules: {
    "no-em-dash": {
      meta: {
        type: "problem",
        docs: {
          description:
            "Ban the em dash character (U+2014) and the &mdash; HTML entity.",
        },
        schema: [],
        messages: {
          emDash:
            "Em dash (U+2014) is banned as an AI-writing tell. Use a hyphen, comma, colon, parentheses, or rewrite the sentence. If it is genuinely required, add an eslint-disable with a reason.",
          mdashEntity:
            'The "&mdash;" HTML entity renders an em dash and is banned. Use a hyphen, comma, colon, or rewrite the sentence.',
        },
      },
      create(context) {
        function scan(text, node) {
          if (typeof text !== "string") return;
          if (text.includes(EM_DASH)) {
            context.report({ node, messageId: "emDash" });
          }
          if (text.includes("&mdash;")) {
            context.report({ node, messageId: "mdashEntity" });
          }
        }
        return {
          Literal(node) {
            if (typeof node.value === "string") scan(node.value, node);
          },
          JSXText(node) {
            scan(node.value, node);
          },
          TemplateElement(node) {
            scan(node.value.raw, node);
          },
        };
      },
    },
    "spacing-scale": {
      meta: {
        type: "problem",
        docs: {
          description:
            "Restrict padding/margin/gap/space to a fixed scale and ban arbitrary spacing/sizing values.",
        },
        schema: [],
        messages: {
          arbitrarySpacing:
            'Arbitrary spacing value "{{token}}" is banned outside widgets. Use the fixed spacing scale ({{scale}}).',
          arbitrarySizing:
            'Arbitrary sizing value "{{token}}" is banned outside widgets. Use a Tailwind preset size, not a bracketed value.',
          offScale:
            'Spacing utility "{{token}}" is off the allowed scale. Use one of: {{scale}}.',
        },
      },
      create(context) {
        function checkClassString(value, node) {
          for (const raw of value.split(/\s+/)) {
            if (!raw) continue;
            const core = utilityCore(raw);
            const spacing = SPACING_UTILITY.exec(core);
            if (spacing) {
              const val = spacing[2];
              if (val.startsWith("[")) {
                context.report({
                  node,
                  messageId: "arbitrarySpacing",
                  data: { token: raw, scale: SPACING_SCALE_LABEL },
                });
              } else if (!SPACING_SCALE.has(val)) {
                context.report({
                  node,
                  messageId: "offScale",
                  data: { token: raw, scale: SPACING_SCALE_LABEL },
                });
              }
              continue;
            }
            const sizing = SIZING_UTILITY.exec(core);
            if (sizing && sizing[2].startsWith("[")) {
              context.report({
                node,
                messageId: "arbitrarySizing",
                data: { token: raw, scale: SPACING_SCALE_LABEL },
              });
            }
          }
        }
        return {
          Literal(node) {
            if (typeof node.value === "string" && isClassContext(node)) {
              checkClassString(node.value, node);
            }
          },
          TemplateElement(node) {
            if (isClassContext(node.parent)) {
              checkClassString(node.value.raw, node);
            }
          },
        };
      },
    },
  },
};

export default tseslint.config(
  {
    ignores: [
      ".next/**",
      "out/**",
      "node_modules/**",
      "next-env.d.ts",
      "coverage/**",
      "playwright-report/**",
      "test-results/**",
    ],
  },

  // ---- Typed source: app/, src/, and test code -----------------------------
  {
    files: ["app/**/*.{ts,tsx}", "src/**/*.{ts,tsx}", "tests/**/*.{ts,tsx}"],
    extends: [js.configs.recommended, ...tseslint.configs.strictTypeChecked],
    plugins: {
      "react-hooks": reactHooks,
      "import-x": importX,
      "@eslint-community/eslint-comments": eslintComments,
      local: localPlugin,
    },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
      globals: { ...globals.browser, ...globals.node },
    },
    linterOptions: {
      reportUnusedDisableDirectives: "error",
    },
    settings: {
      "import-x/resolver": {
        typescript: { alwaysTryTypes: true, project: "tsconfig.json" },
      },
    },
    rules: {
      // Anti-patterns (§10.1)
      "no-restricted-syntax": ["error", ...RESTRICTED_SYNTAX],
      "no-restricted-imports": NO_RESTRICTED_IMPORTS,
      "no-console": "error",

      // House-style smells (local plugin): em dashes and off-scale spacing.
      "local/no-em-dash": "error",
      "local/spacing-scale": "error",

      // `any` / unsafe surface
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "never" },
      ],

      // eslint-disable hygiene
      "@eslint-community/eslint-comments/require-description": [
        "error",
        { ignore: [] },
      ],
      "@eslint-community/eslint-comments/no-unlimited-disable": "error",

      // Size / complexity
      "max-lines": [
        "error",
        { max: 300, skipBlankLines: true, skipComments: true },
      ],
      "max-lines-per-function": [
        "error",
        { max: 80, skipBlankLines: true, skipComments: true },
      ],
      complexity: ["error", 12],
      "max-depth": ["error", 4],
      "max-params": ["error", 4],

      // Import hygiene
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { fixStyle: "separate-type-imports" },
      ],
      "import-x/no-cycle": "error",
      "import-x/order": [
        "error",
        {
          groups: [
            "builtin",
            "external",
            "internal",
            "parent",
            "sibling",
            "index",
          ],
          "newlines-between": "always",
          alphabetize: { order: "asc", caseInsensitive: true },
        },
      ],

      // React hooks
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",

      // Ergonomics that keep the strict set practical
      "@typescript-eslint/no-confusing-void-expression": [
        "error",
        { ignoreArrowShorthand: true },
      ],
    },
  },

  // ---- Sanctioned escape hatches (narrow, reviewable overrides) -------------
  {
    // The only place console output is allowed.
    files: ["src/lib/logger.ts"],
    rules: { "no-console": "off" },
  },
  {
    // The only place React effects are allowed.
    files: ["src/lib/effects/use-sanctioned-effect.ts"],
    rules: {
      "no-restricted-syntax": "off",
      "no-restricted-imports": "off",
      "react-hooks/exhaustive-deps": "off",
    },
  },
  {
    // The only place dangerouslySetInnerHTML is allowed.
    files: ["src/components/content/RawHtml.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...RESTRICTED_SYNTAX_BASE.filter(
          (r) => !r.selector.includes("dangerouslySetInnerHTML"),
        ),
      ],
    },
  },
  {
    // SVG / widget canvases may use inline style + raw colours; behavioural
    // smells (effects, mobx, danger) stay banned.
    files: ["src/widgets/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": ["error", ...RESTRICTED_SYNTAX_BASE],
      // SVG / canvas layouts need exact pixel sizing; em dashes stay banned.
      "local/spacing-scale": "off",
    },
  },

  // ---- Node tooling: scripts + config files (untyped, console allowed) ------
  {
    files: [
      "scripts/**/*.{mjs,js}",
      "*.config.{ts,mts,cts,mjs,cjs,js}",
      "*.mjs",
    ],
    languageOptions: {
      globals: { ...globals.node },
    },
    rules: {
      "no-console": "off",
      "no-restricted-syntax": "off",
    },
  },
);
