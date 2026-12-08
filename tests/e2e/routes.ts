const DSA_CHAPTERS = [
  ["01-arrays-and-hashing", "Arrays & Hashing"],
  ["02-two-pointers", "Two Pointers"],
  ["03-stacks", "Stacks"],
  ["04-binary-search", "Binary Search"],
  ["05-sliding-window", "Sliding Window"],
  ["06-linked-lists", "Linked Lists"],
  ["07-trees", "Trees"],
  ["08-tries", "Tries"],
  ["09-heap", "Heap / Priority Queue"],
  ["10-backtracking", "Backtracking"],
  ["11-graphs", "Graphs"],
  ["12-dynamic-programming", "Dynamic Programming"],
  ["13-greedy", "Greedy"],
  ["14-intervals", "Intervals"],
  ["15-math-and-geometry", "Math & Geometry"],
  ["16-bit-manipulation", "Bit Manipulation"],
] as const;

interface Route {
  /** Relative to the base URL, so it resolves under any base path. */
  path: string;
  title: string;
}

export const NOT_FOUND: Route = {
  path: "this-page-does-not-exist/",
  title: "This page wandered off",
};

/** Every page the static export emits, plus an unknown path for the 404 page. */
export const ROUTES: Route[] = [
  { path: "./", title: "Tricky ideas, explained until they click." },
  { path: "browse/", title: "Browse" },
  { path: "about/", title: "Hi, I’m Hannah." },
  { path: "food-and-nutrition/heal-my-gut/", title: "Heal my gut" },
  { path: "software-engineering/lazy-loading/", title: "Lazy loading" },
  {
    path: "software-engineering/state-machine-design/",
    title: "State machine design",
  },
  { path: "software-engineering/work-style/", title: "Work-style assessment" },
  {
    path: "travel-and-plans/easter-trip-2026/",
    title: "Easter road trip: Good Friday",
  },
  {
    path: "software-engineering/dsa/",
    title: "Data Structures & Algorithms in TypeScript",
  },
  ...DSA_CHAPTERS.map(([slug, title]) => ({
    path: `software-engineering/dsa/${slug}/`,
    title,
  })),
  NOT_FOUND,
];
